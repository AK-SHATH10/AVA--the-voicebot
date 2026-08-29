# 🎙️ Kapture AI Voicebot

> An AI-powered conversational voicebot built to demonstrate **LLM integration, prompt engineering, REST APIs, Speech-to-Text (STT), Text-to-Speech (TTS), and conversational memory**.

## 🚀 Overview

Kapture AI Voicebot is a full-stack conversational AI demo that allows users to interact with an AI support assistant using **voice or text**.

The application captures spoken input through the browser, converts speech into text, sends the conversation to an LLM through a REST API, and converts the AI response back into speech.

The project was designed as a focused demonstration of technologies commonly used in **Conversational AI and Customer Experience (CX) platforms**.

---

## ✨ Features

* 🎤 **Speech-to-Text** using the browser Web Speech API
* 🤖 **LLM-powered responses** using OpenAI
* 🧠 **Prompt-engineered support persona**
* 💬 **Conversation memory** maintained per session
* 🔊 **Text-to-Speech** using browser SpeechSynthesis
* 🌐 **REST API** for chatbot communication
* ❤️ **Health-check endpoint** for monitoring
* 🛡️ **Error handling and debugging information**
* ⌨️ **Text input fallback** when voice input is unavailable
* 🔐 **Environment-variable based API key management**

---

## 🏗️ Architecture

```text
                    ┌──────────────────┐
                    │      User        │
                    │  Voice / Text    │
                    └────────┬─────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │  Web Interface   │
                    │   HTML + JS      │
                    └────────┬─────────┘
                             │
                    Speech-to-Text
                             │
                             ▼
                    ┌──────────────────┐
                    │  REST API        │
                    │ POST /api/chat   │
                    └────────┬─────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │ Prompt Engine    │
                    │ + Conversation   │
                    │     Memory      │
                    └────────┬─────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │    OpenAI LLM    │
                    └────────┬─────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │ AI Response      │
                    └────────┬─────────┘
                             │
                       Text-to-Speech
                             │
                             ▼
                    ┌──────────────────┐
                    │ Voice Response   │
                    └──────────────────┘
```

---

## 🧠 Prompt Engineering

The application uses a dedicated system prompt to define the assistant's behavior.

The prompt controls:

* Assistant persona
* Tone of communication
* Customer-support behavior
* Response style
* Safety boundaries
* Handling of unknown information
* Conversation context

This separates **application logic from AI behavior**, making the assistant easier to modify and improve.

---

## 🛠️ Tech Stack

| Technology              | Purpose                   |
| ----------------------- | ------------------------- |
| **JavaScript**          | Application logic         |
| **Node.js**             | Backend runtime           |
| **Express.js**          | REST API server           |
| **OpenAI API**          | LLM-powered conversation  |
| **Web Speech API**      | Speech-to-Text            |
| **SpeechSynthesis API** | Text-to-Speech            |
| **HTML/CSS**            | Frontend interface        |
| **dotenv**              | Environment configuration |

---

## 📁 Project Structure

```text
kapture-ai-voicebot/
│
├── public/
│   ├── index.html       # Voicebot UI
│   └── app.js           # Frontend interaction + STT/TTS
│
├── server.js            # Express server + LLM integration
├── package.json         # Dependencies and scripts
├── package-lock.json    # Dependency lock file
├── .env.example         # Environment variable template
├── .gitignore           # Files excluded from Git
└── README.md            # Project documentation
```

---

## ⚙️ Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/AK-SHATH10/kapture-ai-voicebot.git
cd kapture-ai-voicebot
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file:

```env
LLM_PROVIDER=openai
OPENAI_API_KEY=your_openai_api_key_here
PORT=3000
```

Replace `your_openai_api_key_here` with your own OpenAI API key.

**Never commit your `.env` file or API key to GitHub.**

### 4. Start the server

```bash
npm start
```

### 5. Open the application

Open:

```text
http://localhost:3000
```

For the best Speech-to-Text experience, use **Google Chrome**.

---

## 🔌 API

### POST `/api/chat`

Sends a user message to the conversational AI.

Example request:

```json
{
  "message": "I need help with my order."
}
```

Example response:

```json
{
  "reply": "I'd be happy to help with your order. Could you provide your order number?"
}
```

---

### GET `/api/health`

Checks whether the backend service is running.

Example:

```text
GET /api/health
```

This can be used for basic service monitoring and debugging.

---

## 🔄 Conversation Flow

```text
User speaks
     ↓
Speech-to-Text
     ↓
User message
     ↓
POST /api/chat
     ↓
Conversation history
     +
System prompt
     ↓
OpenAI LLM
     ↓
AI response
     ↓
Text displayed
     ↓
Text-to-Speech
     ↓
User hears response
```

---

## 🔐 Security

API credentials are loaded through environment variables.

The project intentionally does **not** expose the OpenAI API key in frontend JavaScript.

Before publishing the repository, ensure:

```text
.env
```

is listed in `.gitignore`.

---

## 🎯 Why I Built This

This project was developed as a practical demonstration of **Conversational AI engineering**, combining:

* Large Language Models
* Prompt Engineering
* REST API development
* Speech interfaces
* Conversation state
* Error handling
* AI-powered customer support

The project focuses on building a small but complete voice interaction pipeline rather than implementing isolated AI components.

---

## 🔮 Future Improvements

* Integrate dedicated cloud STT providers
* Integrate dedicated cloud TTS providers
* Add streaming LLM responses
* Add persistent conversation storage
* Add authentication
* Add analytics dashboard
* Add multilingual voice support
* Add automated API testing
* Deploy using Docker and a cloud platform

---

## 👨‍💻 Author

**Akshath S Karanth**

GitHub: [AK-SHATH10](https://github.com/AK-SHATH10)

---

## 📄 License

This project is intended for educational and portfolio purposes.

