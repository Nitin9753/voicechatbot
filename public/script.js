const messagesEl = document.getElementById('messages');
const textInput = document.getElementById('textInput');
const sendBtn = document.getElementById('sendBtn');
const micBtn = document.getElementById('micBtn');
const ttsToggle = document.getElementById('ttsToggle');
const statusEl = document.getElementById('status');
const newChatBtn = document.getElementById('newChat');

let messages = [];
let mediaRecorder = null;
let chunks = [];
let isRecording = false;

function stopSpeaking() {
  try { speechSynthesis.cancel(); } catch (_) {}
}

function appendMessage(role, content) {
  const row = document.createElement('div');
  row.className = `message ${role}`;
  const avatar = document.createElement('div');
  avatar.className = 'avatar';
  avatar.textContent = role === 'user' ? '🧑' : '🤖';
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.textContent = content;
  row.appendChild(avatar);
  row.appendChild(bubble);
  messagesEl.appendChild(row);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

async function speak(text) {
  if (!ttsToggle.checked) return;
  try {
    stopSpeaking();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = 1.02;
    speechSynthesis.speak(utter);
  } catch (e) {
    console.warn('TTS error', e);
  }
}

async function sendMessage(text) {
  if (!text.trim()) return;
  stopSpeaking();
  statusEl.textContent = 'Thinking…';
  appendMessage('user', text);
  messages.push({ role: 'user', content: text });
  textInput.value = '';
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages })
    });
    const data = await res.json();
    const content = data.content || 'Sorry, I could not generate a response.';
    appendMessage('assistant', content);
    messages.push({ role: 'assistant', content });
    speak(content);
  } catch (e) {
    console.error(e);
    appendMessage('assistant', 'There was an error reaching the server.');
  } finally {
    statusEl.textContent = 'Ready';
  }
}

sendBtn.addEventListener('click', () => { stopSpeaking(); sendMessage(textInput.value); });
textInput.addEventListener('keydown', (e) => {
  stopSpeaking();
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage(textInput.value);
  }
});
textInput.addEventListener('input', () => { stopSpeaking(); });

newChatBtn.addEventListener('click', () => {
  stopSpeaking();
  messages = [];
  messagesEl.innerHTML = '';
  appendMessage('assistant', 'Hi! I’m your AI voice assistant. Ask me about my story, strengths, growth areas, misconceptions, or how I push my limits.');
});

// Initial assistant message
appendMessage('assistant', 'Hi! I’m your AI voice assistant. Ask me about my story, strengths, growth areas, misconceptions, or how I push my limits.');

// Simple in-browser speech-to-text using Web Speech API
let recognition = null;
if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SR();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.continuous = false;
  recognition.onstart = () => { statusEl.textContent = 'Listening…'; stopSpeaking(); };
  recognition.onerror = () => { statusEl.textContent = 'Ready'; };
  recognition.onend = () => { statusEl.textContent = 'Ready'; isRecording = false; micBtn.textContent = '🎤'; };
  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    textInput.value = transcript;
    sendMessage(transcript);
  };
}

micBtn.addEventListener('click', async () => {
  if (!recognition) {
    alert('Speech recognition not supported in this browser. Try Chrome.');
    return;
  }
  stopSpeaking();
  if (isRecording) {
    recognition.stop();
    isRecording = false;
    micBtn.textContent = '🎤';
    return;
  }
  isRecording = true;
  micBtn.textContent = '■';
  recognition.start();
});


