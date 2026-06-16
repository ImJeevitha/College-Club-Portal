import React, { useState, useEffect } from 'react';
import './App.css';
import myLogo from './assets/logo.png';

const App = () => {

  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState(null);
  const [glossWords, setGlossWords] = useState([]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isGif, setIsGif] = useState(false);

  useEffect(() => {

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Use Chrome browser");
      return;
    }

    const instance = new SpeechRecognition();
    instance.continuous = true;
    instance.interimResults = true;

    instance.onstart = () => setIsListening(true);

    instance.onresult = (event) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }

      // 🔥 FIX: always store lowercase
      setTranscript(prev => (prev + finalTranscript).toLowerCase());
    };

    instance.onend = () => setIsListening(false);

    setRecognition(instance);

  }, []);

  const startListening = () => {
    if (recognition) recognition.start();
  };

  const stopListening = () => {
    if (recognition) recognition.stop();
  };

  const clearText = () => {
    setTranscript('');
    setGlossWords([]);
    setCurrentIndex(0);
  };

  const speakText = () => {
    const utterance = new SpeechSynthesisUtterance(transcript);
    window.speechSynthesis.speak(utterance);
  };

  // 🔥 MAIN FIXED FUNCTION
  const translateToSignLanguage = async () => {
    try {

      const response = await fetch('http://localhost:5000/api/speech-to-sign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          text: transcript.toLowerCase()   // 🔥 IMPORTANT FIX
        })
      });

      const data = await response.json();

      console.log("Backend:", data);

      setTranscript(data.text);
      setGlossWords(data.sequence);

      if (data.sequence.length === 1 && data.sequence[0].endsWith(".gif")) {
        setIsGif(true);
      } else {
        setIsGif(false);
      }

      setCurrentIndex(0);

    } catch (error) {
      console.error("Error:", error);
    }
  };

  // 🔥 letter animation
  useEffect(() => {
    if (!isGif && glossWords.length > 1) {

      const interval = setInterval(() => {
        setCurrentIndex(prev => {
          if (prev < glossWords.length - 1) {
            return prev + 1;
          } else {
            clearInterval(interval);
            return prev;
          }
        });
      }, 800);

      return () => clearInterval(interval);
    }
  }, [glossWords, isGif]);

  return (

    <div className="App">

      <div className="logo-container">
        <img src={myLogo} alt="Logo" className="app-logo" />
      </div>

      <h1>Speech to Sign Language Translator</h1>

      <div style={{ margin: '20px' }}>

        <button onClick={startListening}>
          {isListening ? '🎙️ Listening...' : '🎤 Start Speech'}
        </button>

        <button onClick={stopListening} style={{ marginLeft: '10px' }}>
          Stop
        </button>

        <button onClick={clearText} style={{ marginLeft: '10px' }}>
          Clear
        </button>

      </div>

      <textarea
        value={transcript}
        onChange={(e) => setTranscript(e.target.value.toLowerCase())} // 🔥 FIX
        rows="5"
        placeholder="Speech text..."
      />

      {glossWords.length > 0 && (
        <div className="video-display-area">

          <h3>Sign Output</h3>

          <div style={{ textAlign: "center" }}>

            {isGif ? (
              <img
                src={`http://localhost:5000/${glossWords[0]}`}
                alt="gif"
                width="300"
              />
            ) : (
              <img
                src={`http://localhost:5000/${glossWords[currentIndex]}`}
                alt="letter"
                width="200"
              />
            )}

          </div>

        </div>
      )}

      <div style={{ marginTop: '20px' }}>

        <button onClick={speakText}>Speak</button>

        <button
          onClick={translateToSignLanguage}
          style={{ marginLeft: '10px' }}
        >
          Translate to Sign
        </button>

      </div>

    </div>
  );
};

export default App;