# Legal Saathi - Backend

This is the backend service for **Legal Saathi**, built using [NestJS](https://nestjs.com/). It provides powerful API endpoints integrating various AI capabilities to simplify, analyze, and communicate legal insights to users.

## 🚀 Features

- **OpenAI Integration**: Handles automated legal document summarization, risk identification, and the core chat assistant logic.
- **Sarvam AI Integration**: Dedicated Indian-language models for advanced multi-language translation, Speech-to-Text (STT) transcription, and Text-to-Speech (TTS) natural voice readouts natively tailored to Indian accents and slangs (e.g., Hindi, Kannada).
- **Document Processing**: Securely parses and extracts text from legal documents or images.
- **Modular Architecture**: Built with scalable NestJS modules (`chat`, `document`, `openai`, `parser`, `sarvam`, `voice`).

## 🛠 Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- `npm` (Node Package Manager)

## ⚙️ Environment Variables

Create a `.env` file in the root of the `backend` directory with the following keys:

```bash
PORT=3001
OPENAI_API_KEY=your_openai_api_key_here
SARVAM_API_KEY=your_sarvam_api_key_here
```

## 📦 Installation

```bash
# Install all root dependencies
npm install
```

## 🏃 Running the Application

```bash
# Run in development mode (with hot-reload)
npm run start:dev

# Run in production mode
npm run start:prod
```

## 🌐 Endpoints Structure

- `/chat` - Conversational endpoints.
- `/document` - File upload and analysis triggers.
- `/voice` - Direct channels to manage STT, TTS, and conversational audio interactions.

## 📚 Tech Stack

- **Framework**: NestJS
- **Language**: TypeScript
- **AI Tooling**: OpenAI SDK, Sarvam AI Custom REST API
