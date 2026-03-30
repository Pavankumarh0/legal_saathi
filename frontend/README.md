# Legal Saathi - Frontend

This is the user-facing web application for **Legal Saathi**, a powerful AI tool connecting non-legal professionals to document translation, risk analysis, and voice-assisted counseling. Built on [Next.js](https://nextjs.org/) using the App Router.

## ✨ Key Features

- **Dual-Mode Dashboard**: Seamlessly branch between two main workflows: 
  - *Translate & Explain:* Instant static document processing.
  - *Talk with Bot:* Hands-free, real-time voice consultations.
- **Advanced Voice Interaction**: Native Sarvam AI Indian-accent integration. Features Web Audio API integration for intelligent human **Silence Detection**, meaning the bot stops listening and automatically replies when users finish speaking.
- **Client-Side Media Processing**: Direct in-browser parsing for `.webm` microphone fragments to `.wav` ensuring broad external API capability while maintaining local efficiency.
- **ChatGPT-Style Persisted History**: All queries and multi-language exchanges are gracefully saved locally using browser `localStorage`.
- **Dark-Mode UI**: A highly responsive, glassmorphic layout created fully with Tailwind CSS components designed for deep contrast and high readability.

## 🛠 Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- `npm`

## 📦 Installation

```bash
# Move to the frontend directory
cd frontend

# Install dependencies
npm install
```

## 🏃 Running the Application

```bash
# Start the Next.js development server
npm run dev
```

*By default, the frontend will spin up over `http://localhost:3000` (or `3001`/`3004` if ports are occupied).*

## 🏗 Project Structure

- `src/app/`: The Next.js App Router core containing routes (`/start`, `/chat`).
- `src/components/`: Reusable react UI segments (`ChatInterface`, `AnalysisResult`, `GetStartedModal`). 
- `src/lib/`: Essential utility functions mapping AI routing (e.g., API networking logic `api.ts`, WebM-to-WAV ArrayBuffer converters `audio.ts`).

## 🎨 Tech Stack

- **Framework**: Next.js 14
- **Language**: TypeScript / React
- **Styling**: Tailwind CSS
- **Local Database**: Native JS `localStorage` (Session tracking)
- **Audio Routing**: HTML5 Web Audio API & MediaRecorder
