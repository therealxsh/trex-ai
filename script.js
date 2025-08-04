const GROQ_API_KEY = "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";
const ELEVENLABS_API_KEY = "sk_5348e3bbe8da83cfc89cb834b1489ff939acb27f6210e052";
const elevenlabsVoiceId = "NYkjXRso4QIcgWakN1Cr";

const chatBox = document.getElementById("chat-box");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const micBtn = document.getElementById("mic-btn");
const imageInput = document.getElementById("image-upload");
const uploadBtn = document.getElementById("upload-btn");

function addMessage(sender, text) {
  const msg = document.createElement("div");
  msg.className = "message " + sender;
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function addImage(imageSrc) {
  const img = document.createElement("img");
  img.src = imageSrc;
  img.className = "uploaded-image";
  chatBox.appendChild(img);
  chatBox.scrollTop = chatBox.scrollHeight;
}

async function speakText(text) {
  try {
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${elevenlabsVoiceId}`, {
      method: "POST",
      headers: {
        "xi-api-key": ELEVENLABS_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        text: text,
        model_id: "eleven_monolingual_v1"
      })
    });

    if (!response.ok) throw new Error("Failed to fetch voice");

    const audioBlob = await response.blob();
    const audioUrl = URL.createObjectURL(audioBlob);
    const audio = new Audio(audioUrl);
    audio.play();
  } catch (error) {
    addMessage("bot", "🎧 Voice error: " + error.message);
  }
}

async function getAIReply(text) {
  addMessage("user", text);
  userInput.value = "";

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: "llama3-70b-8192",
        messages: [
          {
            role: "system",
            content: `You are TREX AI, created by Sharjeel Rizwan. Reply like ChatGPT. Be brief, friendly, and helpful.
Start with phrases like "Sure!" or "Thanks for asking".`
          },
          { role: "user", content: text }
        ]
      })
    });

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) throw new Error("Invalid Groq API response");

    addMessage("bot", reply);
    speakText(reply);
  } catch (err) {
    addMessage("bot", "❌ Error: " + err.message);
  }
}

sendBtn.addEventListener("click", () => {
  const text = userInput.value.trim();
  if (text) getAIReply(text);
});

userInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") sendBtn.click();
});

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";

  micBtn.addEventListener("click", () => {
    recognition.start();
  });

  recognition.onresult = (event) => {
    const speechText = event.results[0][0].transcript;
    userInput.value = speechText;
    getAIReply(speechText);
  };

  recognition.onerror = (e) => {
    addMessage("bot", "🎤 Speech error: " + e.error);
  };
} else {
  micBtn.disabled = true;
  micBtn.title = "Speech recognition not supported";
}

uploadBtn.addEventListener("click", () => {
  imageInput.click();
});

imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = () => {
      addImage(reader.result);
      addMessage("user", "[Image uploaded]");
    };
    reader.readAsDataURL(file);
  }
});
