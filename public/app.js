/**
 * Voicebot Frontend
 * -----------------
 * Uses the browser's built-in Web Speech API for:
 *   - Speech-to-Text (SpeechRecognition)
 *   - Text-to-Speech (SpeechSynthesis)
 * No external STT/TTS API keys needed for this demo — swap in a cloud
 * provider (e.g. Deepgram, Google STT, ElevenLabs TTS) for production quality.
 */

const transcriptEl = document.getElementById("transcript");
const micBtn = document.getElementById("micBtn");
const textInput = document.getElementById("textInput");
const sendBtn = document.getElementById("sendBtn");

const sessionId = "demo-" + Math.random().toString(36).slice(2, 8);

function addMessage(text, sender) {
  const div = document.createElement("div");
  div.className = `msg ${sender}`;
  div.textContent = text;
  transcriptEl.appendChild(div);
  transcriptEl.scrollTop = transcriptEl.scrollHeight;
}

function addStatus(text) {
  const div = document.createElement("div");
  div.className = "status";
  div.textContent = text;
  div.id = "status-line";
  transcriptEl.appendChild(div);
  transcriptEl.scrollTop = transcriptEl.scrollHeight;
  return div;
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1.02;
  window.speechSynthesis.speak(utterance);
}

async function sendToBot(message) {
  addMessage(message, "user");
  const statusLine = addStatus("Ava is thinking...");

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, sessionId }),
    });
    const data = await res.json();
    statusLine.remove();

    if (!res.ok) {
      addMessage(data.error || "Something went wrong.", "bot");
      console.error("Debug info:", data.debug);
      return;
    }

    addMessage(data.reply, "bot");
    speak(data.reply);
  } catch (err) {
    statusLine.remove();
    addMessage("Network error — is the server running?", "bot");
    console.error(err);
  }
}

// ---- Text input path ----
sendBtn.addEventListener("click", () => {
  const val = textInput.value.trim();
  if (!val) return;
  textInput.value = "";
  sendToBot(val);
});
textInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendBtn.click();
});

// ---- Voice input path (Web Speech API) ----
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognizing = false;
let recognizer;

if (SpeechRecognition) {
  recognizer = new SpeechRecognition();
  recognizer.lang = "en-US";
  recognizer.interimResults = false;
  recognizer.maxAlternatives = 1;

  recognizer.onstart = () => {
    recognizing = true;
    micBtn.classList.add("recording");
  };
  recognizer.onend = () => {
    recognizing = false;
    micBtn.classList.remove("recording");
  };
  recognizer.onerror = (e) => {
    console.error("Speech recognition error:", e.error);
    recognizing = false;
    micBtn.classList.remove("recording");
  };
  recognizer.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    sendToBot(transcript);
  };

  micBtn.addEventListener("click", () => {
    if (recognizing) {
      recognizer.stop();
    } else {
      recognizer.start();
    }
  });
} else {
  micBtn.disabled = true;
  micBtn.title = "Speech recognition not supported in this browser (try Chrome)";
}

// Greet on load
addMessage("Hi! I'm Ava, your voice support assistant. Tap the mic or type a message to get started.", "bot");
