# Environment Setup Guide

This guide will help you set up all the necessary environment variables for the EPUB Novel Translator app.

## Quick Start

1. Copy the example file:
   ```bash
   cp .env.example .env.local
   ```

2. Follow the sections below to get your API keys and configuration values
3. Paste them into your `.env.local` file
4. Restart the dev server if it's running

---

## 🔥 Firebase Setup

Firebase is used for user authentication and cloud storage of your translation progress.

### Step-by-Step Instructions:

1. **Go to Firebase Console**
   - Visit: https://console.firebase.google.com/
   - Sign in with your Google account

2. **Create or Select a Project**
   - Click "Add project" or select an existing project
   - Follow the setup wizard (you can disable Google Analytics if you don't need it)

3. **Register Your Web App**
   - In the project overview, click the **Web** icon (`</>`)
   - Register your app with a nickname (e.g., "EPUB Translator Web")
   - You don't need to set up Firebase Hosting for now

4. **Copy Configuration Values**
   - After registering, you'll see a `firebaseConfig` object
   - Copy each value to your `.env.local` file:

   ```javascript
   const firebaseConfig = {
     apiKey: "AIza...",              // → VITE_FIREBASE_API_KEY
     authDomain: "xxx.firebaseapp.com",  // → VITE_FIREBASE_AUTH_DOMAIN
     projectId: "your-project-id",       // → VITE_FIREBASE_PROJECT_ID
     storageBucket: "xxx.appspot.com",   // → VITE_FIREBASE_STORAGE_BUCKET
     messagingSenderId: "123456789",     // → VITE_FIREBASE_MESSAGING_SENDER_ID
     appId: "1:123:web:abc",            // → VITE_FIREBASE_APP_ID
     measurementId: "G-XXXXXXXX"        // → VITE_FIREBASE_MEASUREMENT_ID
   };
   ```

5. **Enable Authentication**
   - In Firebase Console, go to **Build** → **Authentication**
   - Click "Get started"
   - Enable **Email/Password** sign-in method
   - Click "Save"

6. **Set Up Firestore Database**
   - In Firebase Console, go to **Build** → **Firestore Database**
   - Click "Create database"
   - Choose **Start in test mode** (for development)
   - Select a Cloud Firestore location close to you
   - Click "Enable"

   > **Note:** For production, you'll want to set up proper security rules!

---

## 🤖 OpenRouter API Setup

OpenRouter provides access to various AI models for translation.

### Step-by-Step Instructions:

1. **Create an OpenRouter Account**
   - Visit: https://openrouter.ai/
   - Click "Sign In" and create an account

2. **Get Your API Key**
   - Go to: https://openrouter.ai/keys
   - Click "Create Key"
   - Give it a name (e.g., "EPUB Translator")
   - Copy the generated API key

3. **Add to Environment File**
   - Paste the API key as `VITE_OPENROUTER_API_KEY` in your `.env.local`

4. **Choose a Model (Optional)**
   - Browse available models at: https://openrouter.ai/models
   - The default model is `google/gemini-2.0-flash-lite-preview-02-05:free` (free tier)
   - If you want a different model, set `VITE_OPENROUTER_MODEL` to your chosen model ID

### Popular Models:

| Model | ID | Cost | Best For |
|-------|-----|------|----------|
| Gemini Flash (Free) | `google/gemini-2.0-flash-lite-preview-02-05:free` | Free | Testing, light use |
| Gemini Flash | `google/gemini-flash-1.5` | $0.075/1M tokens | Fast, quality translations |
| Claude Sonnet | `anthropic/claude-3-sonnet` | $3/1M tokens | High-quality literary translation |
| GPT-4 Turbo | `openai/gpt-4-turbo` | $10/1M tokens | Maximum quality |

---

## 📝 Example .env.local File

Here's what your complete `.env.local` file should look like after setup:

```bash
# Firebase Configuration
VITE_FIREBASE_API_KEY=AIzaSyD_example_key_abc123xyz
VITE_FIREBASE_AUTH_DOMAIN=my-epub-translator.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=my-epub-translator
VITE_FIREBASE_STORAGE_BUCKET=my-epub-translator.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:123456789012:web:abc123def456
VITE_FIREBASE_MEASUREMENT_ID=G-ABCD1234EF

# OpenRouter API Configuration
VITE_OPENROUTER_API_KEY=sk-or-v1-abc123def456...
VITE_OPENROUTER_MODEL=google/gemini-2.0-flash-lite-preview-02-05:free

# Legacy (leave empty)
API_KEY=
```

---

## ✅ Verification

After setting up your environment variables:

1. **Restart the development server:**
   ```bash
   # Press Ctrl+C to stop the current server
   npm run dev
   ```

2. **Check the browser console** (F12) for any configuration errors

3. **Test authentication:**
   - Try creating a new account
   - Try logging in

4. **Test translation:**
   - Upload a small EPUB file
   - Try translating a chapter

---

## 🔒 Security Best Practices

1. **Never commit `.env.local` to Git**
   - It's already in `.gitignore` - keep it that way!
   - Use `.env.example` for sharing the template

2. **Use Firebase Security Rules**
   - Set up proper Firestore security rules before going to production
   - Enable only necessary authentication methods

3. **Rotate API Keys Regularly**
   - Change your OpenRouter API key periodically
   - Use different keys for development and production

4. **Set Spending Limits**
   - Configure spending limits in OpenRouter dashboard
   - Monitor your API usage regularly

---

## 🐛 Troubleshooting

### "Firebase not configured" error
- Double-check all `VITE_FIREBASE_*` variables are set correctly
- Make sure there are no typos or extra spaces
- Restart the dev server after adding variables

### "OpenRouter API error"
- Verify your API key is correct
- Check if you have sufficient credits in OpenRouter
- Make sure the model ID is valid

### Environment variables not loading
- In Vite, all client-side env vars must start with `VITE_`
- Restart the dev server after changing `.env.local`
- Clear browser cache if needed

---

## 📚 Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [OpenRouter Documentation](https://openrouter.ai/docs)
- [Vite Environment Variables](https://vitejs.dev/guide/env-and-mode.html)

---

Need help? Check the issues on GitHub or reach out to the community!
