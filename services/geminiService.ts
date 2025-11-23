// OpenRouter Configuration
const APP_URL = 'https://epub-translator.app'; // Placeholder for OpenRouter requirements
const APP_TITLE = 'Epub Novel Translator';
const DEFAULT_OPENROUTER_MODEL = 'google/gemini-2.0-flash-lite-preview-02-05:free';

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const getSystemPrompt = (isFirstChunk: boolean, chunk: string) => {
    return `You are a master literary editor and translator. Your task is to transform the input text into a captivating, high-quality English novel.

The input text might be:
1. Original Chinese text.
2. A rough machine translation (MTL) in English.
3. A mix of both.

Your goal is to produce a version that reads as if it were originally written in English for a discerning audience.

Key Objectives:
1.  **Natural Flow & Prose:** Rephrase awkward sentences into fluid, idiomatic English.
2.  **Structure & Formatting:** Maintain the paragraph structure of the narrative. **Separate paragraphs with a blank line (double newline).** Do not output a single wall of text.
3.  **Cultural Adaptation:** Handle idioms and metaphors appropriately.
4.  **Character Voice:** Maintain distinct personalities.
5.  **Tone:** Preserve the intended atmosphere.

${isFirstChunk ? `**Title Generation (CRITICAL):**
This is the start of a chapter. You MUST generate a short, engaging, and descriptive English title (2-8 words) for this chapter based on the events in this text. 
- Do NOT include "Chapter X" in the title string.
- Do NOT use generic titles like "Introduction" unless it truly is one.
- Make it sound like a real novel chapter title.` : ''}

**CRITICAL:** Do NOT add any personal commentary, summaries, or translator's notes.

Input Text:
"""
${chunk}
"""`;
};

// Helper to parse JSON from text that might be wrapped in markdown code blocks
const parseJsonFromText = (text: string) => {
    try {
        // Remove markdown code blocks if present
        const cleanText = text.replace(/```json\n?|\n?```/g, '').trim();
        return JSON.parse(cleanText);
    } catch (e) {
        throw new Error(`Failed to parse JSON response: ${text.substring(0, 100)}...`);
    }
};

// ---- OpenRouter Implementation ----
const translateWithOpenRouter = async (chunk: string, isFirstChunk: boolean, apiKey: string, model: string): Promise<{ content: string; title?: string }> => {
    const prompt = getSystemPrompt(isFirstChunk, chunk);

    // Explicitly ask for JSON in the user message for OpenRouter models
    const jsonInstruction = isFirstChunk
        ? `RETURN JSON ONLY. Format: { "content": "string", "title": "string" }`
        : `RETURN JSON ONLY. Format: { "content": "string" }`;

    const fullPrompt = `${prompt}\n\n${jsonInstruction}`;

    let retries = 0;
    const maxRetries = 8;
    let baseDelay = 2000;

    while (true) {
        try {
            const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${apiKey}`,
                    "Content-Type": "application/json",
                    "HTTP-Referer": APP_URL,
                    "X-Title": APP_TITLE,
                },
                body: JSON.stringify({
                    model: model,
                    messages: [
                        { role: "system", content: "You are a helpful assistant that outputs strictly formatted JSON." },
                        { role: "user", content: fullPrompt }
                    ],
                })
            });

            if (!response.ok) {
                // Handle 429 specifically
                if (response.status === 429) {
                    throw new Error("RATE_LIMIT");
                }
                const errorText = await response.text();
                throw new Error(`OpenRouter API Error: ${response.status} - ${errorText}`);
            }

            const data = await response.json();
            const contentText = data.choices?.[0]?.message?.content;

            if (!contentText) {
                throw new Error("Empty response from OpenRouter");
            }

            const json = parseJsonFromText(contentText);
            return {
                content: json.content,
                title: json.title
            };

        } catch (error: any) {
            const isRateLimit = error.message === "RATE_LIMIT" || error.status === 429;

            if (isRateLimit && retries < maxRetries) {
                const delayTime = baseDelay * Math.pow(2, retries);
                const jitter = Math.random() * 1000;
                const totalDelay = delayTime + jitter;

                console.warn(`OpenRouter Rate limit. Retrying in ${(totalDelay / 1000).toFixed(1)}s... (Attempt ${retries + 1}/${maxRetries})`);
                await sleep(totalDelay);
                retries++;
                continue;
            }

            throw error;
        }
    }
};



// ---- Main Export ----
export const translateChunk = async (
    chunk: string,
    isFirstChunk: boolean = false,
    openRouterKey?: string,
    openRouterModel?: string
): Promise<{ content: string; title?: string }> => {
    try {
        if (openRouterKey && openRouterKey.trim().length > 0) {
            const modelToUse = openRouterModel && openRouterModel.trim().length > 0
                ? openRouterModel
                : DEFAULT_OPENROUTER_MODEL;
            return await translateWithOpenRouter(chunk, isFirstChunk, openRouterKey, modelToUse);
        } else {
            return { content: `[Error: No API Key configured. Please add an OpenRouter API Key.]` };
        }
    } catch (error: any) {
        console.error("Translation error:", error);
        return { content: `[Translation Error: ${error.message || 'Unknown error'}]` };
    }
};