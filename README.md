# Voice Virtual Assistant

A modern, interactive voice virtual assistant powered by ElevenLabs AI for high-quality text-to-speech.

## Features

- 🎙️ **Voice Input**: Speak naturally using your microphone
- 🤖 **AI Responses**: Intelligent conversational responses
- 🔊 **High-Quality Voice**: Premium text-to-speech using ElevenLabs
- 📊 **Audio Visualization**: Real-time waveform display
- 💬 **Conversation History**: Track your entire conversation
- 🎨 **Premium UI**: Modern design with glassmorphism and smooth animations
- 📱 **Responsive**: Works on desktop and mobile devices

## Setup

### Prerequisites

- Node.js installed on your system
- An ElevenLabs API key (get one at [elevenlabs.io](https://elevenlabs.io/))
- A modern web browser (Chrome or Edge recommended for best speech recognition)

### Installation

1. Navigate to the project directory:
   ```bash
   cd C:\Users\Cihan\.gemini\antigravity\scratch\voice-assistant
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. The application will open in your browser at `http://localhost:8080`

## Configuration

### Adding Your API Key

Your API key has been pre-configured in the application. If you need to change it:

1. Click the settings icon (⚙️) in the top right corner
2. Enter your ElevenLabs API key
3. Select your preferred voice
4. Click "Save Settings"

Your settings will be saved in your browser's local storage.

## Usage

1. **Start a Conversation**: Click the microphone button in the center of the screen
2. **Speak**: When the button pulses and shows "Listening...", speak your question or command
3. **Listen**: The assistant will respond with both text and voice
4. **Continue**: Click the microphone again to continue the conversation

### Example Commands

- "Hello" - Greet the assistant
- "What time is it?" - Get the current time
- "What's the date today?" - Get today's date
- "Tell me a joke" - Hear a random joke
- "What can you do?" - Learn about the assistant's capabilities

## Browser Compatibility

- ✅ **Chrome/Edge**: Full support (recommended)
- ⚠️ **Safari**: Limited speech recognition support
- ⚠️ **Firefox**: Limited speech recognition support

For the best experience, use Google Chrome or Microsoft Edge.

## Troubleshooting

### Microphone Not Working

- Ensure you've granted microphone permissions to your browser
- Check that your microphone is properly connected
- Try refreshing the page

### No Voice Output

- Verify your ElevenLabs API key is correct
- Check your internet connection
- Ensure your speakers/headphones are working
- Check the browser console for error messages

### Speech Recognition Not Working

- Make sure you're using Chrome or Edge browser
- Speak clearly and at a normal pace
- Check microphone permissions

## Technology Stack

- **HTML5**: Semantic markup
- **CSS3**: Modern styling with CSS variables, gradients, and animations
- **JavaScript**: Vanilla JS for maximum performance
- **Web Speech API**: Browser-based speech recognition
- **ElevenLabs API**: High-quality text-to-speech
- **Web Audio API**: Real-time audio visualization

## License

MIT
