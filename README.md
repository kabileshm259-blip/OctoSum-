# 🐙 OctoSum - AI Multi-Format Summarizer

OctoSum is a premium, AI-powered summarization tool that helps you digest long texts and PDF documents in seconds. Powered by Google's Gemini 2.5 Flash model, it provides concise, high-quality summaries tailored to your preferred format and length.

## ✨ Features

- **Multi-Format Input**: Summarize plain text or upload PDF documents directly.
- **Customizable Styles**: Choose between **Paragraph** or **Bullet Point** summaries.
- **Adjustable Length**: Generate **Short**, **Medium**, or **Long** summaries based on your needs.
- **Premium UI**: Movie-quality, cinematic interface with smooth animations and an interactive "Octo" mascot.
- **Fast & Reliable**: Leverages the speed and intelligence of Gemini 2.5 Flash.

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- A Google Gemini API Key. You can get one at [Google AI Studio](https://aistudio.google.com/).

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/kabileshm259-blip/OctoSum.git
   cd OctoSum
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   - Create a `.env` file in the root directory.
   - You can use `.env.example` as a template:
     ```bash
     cp .env.example .env
     ```
   - Add your API key to the `.env` file:
     ```env
     GEMINI_API_KEY=your_actual_api_key_here
     PORT=3000
     ```

### Running the App

Start the server:
```bash
npm start
```
The application will be available at `http://localhost:3000`.

## 🛠️ Tech Stack

- **Backend**: Node.js, Express
- **AI**: Google Generative AI (Gemini 2.5 Flash)
- **Frontend**: Vanilla HTML5, CSS3, JavaScript
- **Styling**: Premium Custom CSS with Glassmorphism and Micro-animations

## 🛡️ Security

Sensitive information like API keys are managed using environment variables (`.env`). The `.env` file is excluded from the repository via `.gitignore` to ensure your credentials remain private.

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
