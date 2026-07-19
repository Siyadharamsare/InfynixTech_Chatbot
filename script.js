const chatBox = document.getElementById("chat-box");
const suggestionsBox = document.getElementById("suggestions");

/* 🎤 Voice */
function startVoice() {
    let recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.onresult = (e) => {
        document.getElementById("user-input").value = e.results[0][0].transcript;
        sendMessage();
    };
    recognition.start();
}

/* 🔊 Speak */
function speak(text) {
    let speech = new SpeechSynthesisUtterance(text);
    speech.lang = "en-US";
    window.speechSynthesis.speak(speech);
}

/* Send button */
document.getElementById("send-btn").addEventListener("click", sendMessage);

/* 💬 Send Message */
async function sendMessage() {
    let input = document.getElementById("user-input");
    let message = input.value.trim();

    if (!message) return;

    addMessage(message, "user");
    showTyping();
    input.value = "";

    let reply = await getResponse(message);

    removeTyping();
    addMessage(reply, "bot");
    speak(reply);
}

/* 🤖 API USING PROXY (FIXED) */
async function getResponse(message) {

    try {
        let response = await fetch(
            "https://api.allorigins.win/raw?url=" +
            encodeURIComponent("https://api-inference.huggingface.co/models/google/flan-t5-small"),
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    inputs: message
                })
            }
        );

        let data = await response.json();
        console.log("API:", data);

        if (data && data[0]?.generated_text) {
            return data[0].generated_text;
        }

        return "🤖 Thinking... try again";

    } catch (error) {
        console.error("ERROR:", error);

        // fallback so it NEVER breaks
        return smartFallback(message);
    }
}

/* 🧠 Smart fallback (VERY IMPORTANT) */
function smartFallback(msg) {
    msg = msg.toLowerCase();

    if (msg.includes("hi") || msg.includes("hello"))
        return "Hello 👋 How can I help you today?";

    if (msg.includes("ai"))
        return "AI 🤖 means machines that can think and learn.";

    if (msg.includes("python"))
        return "Python 🐍 is simple and powerful.";

    if (msg.includes("joke"))
        return "😂 Why do programmers hate bugs? Because they can't debug life!";

    return "🤖 I'm learning... try asking something else!";
}

/* 💬 UI */
function addMessage(text, sender) {
    let msg = document.createElement("div");
    msg.className = "message " + sender;
    msg.innerHTML = `<span>${text}</span>`;
    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
}

/* ⏳ Typing */
function showTyping() {
    let t = document.createElement("div");
    t.id = "typing";
    t.className = "typing";
    t.innerHTML = `<div class="dot"></div><div class="dot"></div><div class="dot"></div>`;
    chatBox.appendChild(t);
}

function removeTyping() {
    let t = document.getElementById("typing");
    if (t) t.remove();
}

/* 🎯 Suggestions */
window.onload = () => {
    addMessage("Hi 👋 I'm your AI assistant!", "bot");

    ["What is AI?", "Explain Python", "Tell a joke"].forEach(q => {
        let b = document.createElement("button");
        b.innerText = q;
        b.onclick = () => {
            document.getElementById("user-input").value = q;
            sendMessage();
        };
        suggestionsBox.appendChild(b);
    });
};
