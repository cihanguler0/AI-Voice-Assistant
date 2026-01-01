// ===== Configuration =====
const ELEVENLABS_API_KEY_STORAGE = 'elevenlabs_api_key';
const VOICE_ID_STORAGE = 'elevenlabs_voice_id';
const DEFAULT_VOICE_ID = '21m00Tcm4TlvDq8ikWAM'; // Rachel

// ===== State Management =====
let apiKey = localStorage.getItem(ELEVENLABS_API_KEY_STORAGE) || '';
let selectedVoiceId = localStorage.getItem(VOICE_ID_STORAGE) || DEFAULT_VOICE_ID;
let isListening = false;
let isProcessing = false;
let recognition = null;
let audioContext = null;
let analyser = null;
let animationId = null;
let conversationHistory = [];

// ===== DOM Elements =====
const settingsBtn = document.getElementById('settingsBtn');
const settingsPanel = document.getElementById('settingsPanel');
const apiKeyInput = document.getElementById('apiKeyInput');
const voiceSelect = document.getElementById('voiceSelect');
const saveSettingsBtn = document.getElementById('saveSettingsBtn');
const micButton = document.getElementById('micButton');
const micStatus = document.getElementById('micStatus');
const conversationContainer = document.getElementById('conversationContainer');
const statusMessage = document.getElementById('statusMessage');
const waveformCanvas = document.getElementById('waveform');

// ===== Initialize =====
function init() {
    // Set initial values
    apiKeyInput.value = apiKey;
    voiceSelect.value = selectedVoiceId;

    // Initialize Speech Recognition
    initSpeechRecognition();

    // Initialize Audio Context for visualization
    initAudioContext();

    // Event Listeners
    settingsBtn.addEventListener('click', toggleSettings);
    saveSettingsBtn.addEventListener('click', saveSettings);
    micButton.addEventListener('click', toggleVoiceInteraction);

    // Close settings when clicking outside
    document.addEventListener('click', (e) => {
        if (!settingsPanel.contains(e.target) && !settingsBtn.contains(e.target)) {
            settingsPanel.classList.remove('active');
        }
    });

    showStatus('Ready to assist! Click the microphone to start.', 'info');
}

// ===== Settings Management =====
function toggleSettings() {
    settingsPanel.classList.toggle('active');
}

function saveSettings() {
    const newApiKey = apiKeyInput.value.trim();
    const newVoiceId = voiceSelect.value;

    if (!newApiKey) {
        showStatus('Please enter a valid API key', 'error');
        return;
    }

    apiKey = newApiKey;
    selectedVoiceId = newVoiceId;

    localStorage.setItem(ELEVENLABS_API_KEY_STORAGE, apiKey);
    localStorage.setItem(VOICE_ID_STORAGE, selectedVoiceId);

    settingsPanel.classList.remove('active');
    showStatus('Settings saved successfully!', 'success');
}

// ===== Speech Recognition =====
function initSpeechRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
            isListening = true;
            micButton.classList.add('active');
            micStatus.textContent = 'Listening...';
            showStatus('Listening... Speak now!', 'info');
        };

        recognition.onresult = async (event) => {
            const transcript = event.results[0][0].transcript;
            addMessage('user', transcript);
            await processUserInput(transcript);
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            showStatus(`Error: ${event.error}. Please try again.`, 'error');
            resetMicButton();
        };

        recognition.onend = () => {
            if (!isProcessing) {
                resetMicButton();
            }
        };
    } else {
        showStatus('Speech recognition not supported in this browser. Please use Chrome or Edge.', 'error');
    }
}

// ===== Audio Context & Visualization =====
function initAudioContext() {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;
}

function visualizeAudio(audioElement) {
    const source = audioContext.createMediaElementSource(audioElement);
    source.connect(analyser);
    analyser.connect(audioContext.destination);

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    const canvas = waveformCanvas;
    const ctx = canvas.getContext('2d');

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    function draw() {
        animationId = requestAnimationFrame(draw);

        analyser.getByteFrequencyData(dataArray);

        ctx.fillStyle = 'rgba(10, 14, 39, 0.3)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const barWidth = (canvas.width / bufferLength) * 2.5;
        let barHeight;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
            barHeight = (dataArray[i] / 255) * canvas.height * 0.8;

            const gradient = ctx.createLinearGradient(0, canvas.height - barHeight, 0, canvas.height);
            gradient.addColorStop(0, '#667eea');
            gradient.addColorStop(1, '#764ba2');

            ctx.fillStyle = gradient;
            ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

            x += barWidth + 1;
        }
    }

    draw();

    audioElement.onended = () => {
        cancelAnimationFrame(animationId);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
}

// ===== Voice Interaction =====
function toggleVoiceInteraction() {
    if (isListening || isProcessing) {
        return;
    }

    if (!apiKey) {
        showStatus('Please configure your ElevenLabs API key in settings', 'error');
        toggleSettings();
        return;
    }

    if (recognition) {
        recognition.start();
    }
}

function resetMicButton() {
    isListening = false;
    isProcessing = false;
    micButton.classList.remove('active');
    micStatus.textContent = 'Click to speak';
}

// ===== Message Management =====
function addMessage(sender, content) {
    // Remove welcome message if it exists
    const welcomeMessage = conversationContainer.querySelector('.welcome-message');
    if (welcomeMessage) {
        welcomeMessage.remove();
    }

    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;

    const avatar = sender === 'user' ? '👤' : '🤖';
    const senderName = sender === 'user' ? 'You' : 'Assistant';

    messageDiv.innerHTML = `
        <div class="message-header">
            <span class="message-avatar">${avatar}</span>
            <span class="message-sender">${senderName}</span>
        </div>
        <div class="message-content">${content}</div>
    `;

    conversationContainer.appendChild(messageDiv);
    conversationContainer.scrollTop = conversationContainer.scrollHeight;

    // Add to conversation history
    conversationHistory.push({ role: sender, content });
}

// ===== AI Processing =====
async function processUserInput(userInput) {
    isProcessing = true;
    micStatus.textContent = 'Processing...';
    showStatus('Thinking...', 'info');

    try {
        // Generate AI response (simple rule-based for now)
        const aiResponse = generateAIResponse(userInput);

        // Add AI message to conversation
        addMessage('assistant', aiResponse);

        // Convert to speech using ElevenLabs
        await speakText(aiResponse);

        showStatus('Response complete!', 'success');
    } catch (error) {
        console.error('Processing error:', error);
        showStatus('Sorry, I encountered an error. Please try again.', 'error');
    } finally {
        resetMicButton();
    }
}

function generateAIResponse(input) {
    const lowerInput = input.toLowerCase();

    // Greetings
    if (lowerInput.match(/\b(hello|hi|hey|greetings)\b/)) {
        return "Hello! I'm your AI voice assistant. How can I help you today?";
    }

    // How are you
    if (lowerInput.match(/\bhow are you\b/)) {
        return "I'm doing great, thank you for asking! I'm here and ready to assist you with anything you need.";
    }

    // Time
    if (lowerInput.match(/\b(time|what time)\b/)) {
        const now = new Date();
        return `The current time is ${now.toLocaleTimeString()}.`;
    }

    // Date
    if (lowerInput.match(/\b(date|what day|today)\b/)) {
        const now = new Date();
        return `Today is ${now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}.`;
    }

    // Weather (mock response)
    if (lowerInput.match(/\bweather\b/)) {
        return "I don't have access to real-time weather data yet, but I can tell you it's always sunny when we're chatting together!";
    }

    // Name
    if (lowerInput.match(/\b(your name|who are you|what are you)\b/)) {
        return "I'm your AI voice assistant, powered by ElevenLabs. I'm here to help answer questions and have conversations with you!";
    }

    // Capabilities
    if (lowerInput.match(/\b(what can you do|help|capabilities)\b/)) {
        return "I can help you with various tasks like telling you the time and date, having conversations, answering questions, and more. Just speak naturally and I'll do my best to assist you!";
    }

    // Thank you
    if (lowerInput.match(/\b(thank you|thanks)\b/)) {
        return "You're very welcome! I'm always happy to help. Is there anything else you'd like to know?";
    }

    // Goodbye
    if (lowerInput.match(/\b(bye|goodbye|see you)\b/)) {
        return "Goodbye! It was great talking with you. Feel free to come back anytime you need assistance!";
    }

    // Joke
    if (lowerInput.match(/\b(joke|funny)\b/)) {
        const jokes = [
            "Why don't scientists trust atoms? Because they make up everything!",
            "Why did the scarecrow win an award? He was outstanding in his field!",
            "What do you call a bear with no teeth? A gummy bear!",
            "Why don't eggs tell jokes? They'd crack each other up!"
        ];
        return jokes[Math.floor(Math.random() * jokes.length)];
    }

    // Default response
    const responses = [
        "That's interesting! Tell me more about that.",
        "I understand. Is there anything specific you'd like to know?",
        "That's a great question! While I don't have all the answers, I'm here to help however I can.",
        "I appreciate you sharing that with me. How else can I assist you today?",
        "Interesting perspective! What else would you like to discuss?"
    ];

    return responses[Math.floor(Math.random() * responses.length)];
}

// ===== Text-to-Speech with ElevenLabs =====
async function speakText(text) {
    showStatus('Speaking...', 'info');

    try {
        const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${selectedVoiceId}`, {
            method: 'POST',
            headers: {
                'Accept': 'audio/mpeg',
                'Content-Type': 'application/json',
                'xi-api-key': apiKey
            },
            body: JSON.stringify({
                text: text,
                model_id: 'eleven_monolingual_v1',
                voice_settings: {
                    stability: 0.5,
                    similarity_boost: 0.75
                }
            })
        });

        if (!response.ok) {
            throw new Error(`ElevenLabs API error: ${response.status} ${response.statusText}`);
        }

        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);

        // Visualize audio
        visualizeAudio(audio);

        // Play audio
        await audio.play();

        // Wait for audio to finish
        await new Promise((resolve) => {
            audio.onended = resolve;
        });

        // Cleanup
        URL.revokeObjectURL(audioUrl);

    } catch (error) {
        console.error('Text-to-speech error:', error);
        showStatus('Error generating speech. Please check your API key.', 'error');
        throw error;
    }
}

// ===== Status Messages =====
function showStatus(message, type = 'info') {
    statusMessage.textContent = message;
    statusMessage.className = `status-message ${type} show`;

    setTimeout(() => {
        statusMessage.classList.remove('show');
    }, 3000);
}

// ===== Initialize App =====
document.addEventListener('DOMContentLoaded', init);
