# FlagFinder AI

FlagFinder AI is an intelligent CTF flag discovery and binary analysis platform. It leverages state-of-the-art AI models (OpenAI, Claude, Gemini, and OpenRouter) to hunt for flags, secrets, and suspicious code patterns in files and text.

## Features

- **Multi-AI Provider Support**: Integration with OpenAI, Anthropic, Google Gemini, and OpenRouter.
- **Intelligent Pre-Scan**: Built-in regex and entropy analysis to find flag candidates instantly before AI analysis.
- **Binary Analysis**: Upload ELF/PE binaries or hex dumps. The system automatically extracts printable strings and generates hex representations for the AI.
- **Encrypted Local Storage**: Your API keys are stored in a local SQLite database, encrypted using **AES-256-GCM**.
- **Real-time Streaming**: Watch the AI analyze your code token-by-token.
- **History Tracking**: Keep track of your past analyses and discovered flags.

## Tech Stack

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, Framer Motion, Zustand.
- **Backend**: Node.js, Express, TypeScript, Better-SQLite3, Multer.
- **Security**: AES-256-GCM encryption for API keys.

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/)

### 1. Clone and Install

```bash
git clone https://github.com/YOUR_USERNAME/flagfinder-ai.git
cd flagfinder-ai

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configuration

Create a `.env` file in the `backend/` directory:

```env
PORT=3001
ENCRYPTION_SECRET=your_32_character_secret_here
DB_PATH=./flagfinder.db
UPLOAD_DIR=./uploads
CORS_ORIGIN=http://localhost:5173
```

> **Note**: `ENCRYPTION_SECRET` should be a random string. It is used to encrypt your API keys in the database.

### 3. Run the Application

Open two terminals:

**Terminal 1: Backend**
```bash
cd backend
npm run dev
```

**Terminal 2: Frontend**
```bash
cd frontend
npm run dev
```

The app will be available at [http://localhost:5173](http://localhost:5173).

---

## Usage Guide

1. **Add API Keys**: Go to the **API Keys** page. Add your keys for OpenAI, Anthropic, Gemini, or OpenRouter.
2. **Analyze**:
   - Go to the **Analyze** page.
   - Upload a binary file or paste a hex dump/source code.
   - Select the Analysis Type (e.g., Binary, Decompiled Code).
   - Select your API Key and Model.
   - Click **Run AI Analysis**.
3. **Review**: Check the **History** page to see your previous results and exported data.

## Security Warning

- This tool is designed for **local use**. It does not have built-in user authentication.
- Never share your `flagfinder.db` or `ENCRYPTION_SECRET` as they contain your encrypted API keys.
- Always ensure `.env` and `*.db` are in your `.gitignore` before pushing to public repositories.

---

## License

MIT License. See `LICENSE` for details.
