<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# EPUB Novel Translator

A powerful web application for translating EPUB novels using AI. Supports OpenRouter API for high-quality translation with rate limiting and retry logic.

View your app in AI Studio: https://ai.studio/apps/drive/1z0HVVMaRP-w67VW6lGTTntUznU9Gb4j2

## Features

- 📚 Upload and translate EPUB novels
- 🤖 AI-powered translation using OpenRouter API
- 🔐 Firebase authentication and cloud storage
- 💾 Save and resume translation progress
- 📱 Responsive design with modern UI
- ⚡ Built with React + Vite + TypeScript

## Run Locally

### Prerequisites

- Node.js (v16 or higher)
- Firebase account (for authentication and storage)
- OpenRouter API key (for translation)

### Setup Instructions

1. **Clone the repository** (if not already done)

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   
   Copy the `.env.example` file to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

   Then edit `.env.local` and fill in your actual values:

   **Firebase Configuration:**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project or select existing project
   - Go to Project Settings > General > Your apps
   - Click "Add app" and select Web (</>) if you haven't already
   - Copy the Firebase configuration values and paste them in `.env.local`:
     - `VITE_FIREBASE_API_KEY`
     - `VITE_FIREBASE_AUTH_DOMAIN`
     - `VITE_FIREBASE_PROJECT_ID`
     - `VITE_FIREBASE_STORAGE_BUCKET`
     - `VITE_FIREBASE_MESSAGING_SENDER_ID`
     - `VITE_FIREBASE_APP_ID`
     - `VITE_FIREBASE_MEASUREMENT_ID`

   **OpenRouter API Configuration:**
   - Go to [OpenRouter](https://openrouter.ai/keys)
   - Sign up/Login and create an API key
   - Copy the API key and set it as `VITE_OPENROUTER_API_KEY` in `.env.local`
   - (Optional) Set your preferred model with `VITE_OPENROUTER_MODEL`

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser** and navigate to:
   ```
   http://localhost:5173
   ```

## Build for Production

```bash
npm run build
npm run preview
```

## Environment Variables Reference

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_FIREBASE_API_KEY` | Firebase API key | Yes |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain | Yes |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID | Yes |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket | Yes |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID | Yes |
| `VITE_FIREBASE_APP_ID` | Firebase app ID | Yes |
| `VITE_FIREBASE_MEASUREMENT_ID` | Firebase measurement ID | No |
| `VITE_OPENROUTER_API_KEY` | OpenRouter API key for translation | Yes |
| `VITE_OPENROUTER_MODEL` | OpenRouter model to use | No (defaults to free model) |

## Technologies Used

- **Frontend:** React 18, TypeScript
- **Build Tool:** Vite
- **Styling:** TailwindCSS
- **Authentication:** Firebase Auth
- **Database:** Firebase Firestore
- **Translation API:** OpenRouter
- **File Processing:** JSZip (for EPUB files)
