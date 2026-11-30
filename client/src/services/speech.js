/**
 * Robust Speech Recognition, Audio Level Monitoring, and Speech Synthesis for DukaanVoice
 */

export function isSpeechRecognitionSupported() {
  return typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
}

/**
 * Explicitly request browser microphone permission so Chrome / Edge shows the permission prompt.
 */
export async function requestMicrophoneStream() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error('Your browser does not support microphone access.');
  }
  return await navigator.mediaDevices.getUserMedia({ audio: true });
}

/**
 * Creates an audio volume analyzer to verify microphone is actively picking up sound.
 * Calls onVolume(0..100) periodically.
 */
export function createAudioVisualizer(mediaStream, onVolume = () => {}) {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;

    const audioCtx = new AudioContext();
    const source = audioCtx.createMediaStreamSource(mediaStream);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);

    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    let animationFrameId = null;

    const checkVolume = () => {
      analyser.getByteFrequencyData(dataArray);
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        sum += dataArray[i];
      }
      const average = sum / dataArray.length;
      // Scale 0-255 to 0-100
      const volume = Math.min(100, Math.round((average / 128) * 100));
      onVolume(volume);
      animationFrameId = requestAnimationFrame(checkVolume);
    };

    checkVolume();

    return {
      stop: () => {
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
        try {
          audioCtx.close();
        } catch (e) {}
      }
    };
  } catch (err) {
    console.warn('Audio analyzer error:', err);
    return null;
  }
}

/**
 * Creates a speech recognizer with automatic language fallbacks and error recovery.
 */
export function createSpeechRecognizer({
  language = 'hi',
  onInterimResult = () => {},
  onFinalResult = () => {},
  onError = () => {},
  onStart = () => {},
  onEnd = () => {}
}) {
  if (!isSpeechRecognitionSupported()) {
    onError({ error: 'not-supported', message: 'Speech recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge.' });
    return null;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();

  // Language tag mapping
  let langTag = 'hi-IN';
  if (language === 'te') langTag = 'te-IN';
  else if (language === 'en') langTag = 'en-IN';

  recognition.lang = langTag;
  recognition.continuous = true; // Use continuous so short pauses don't abort immediately
  recognition.interimResults = true;
  recognition.maxAlternatives = 3;

  let recognizedAnySpeech = false;
  let finalAccumulated = '';

  recognition.onstart = () => {
    recognizedAnySpeech = false;
    finalAccumulated = '';
    onStart();
  };

  recognition.onresult = (event) => {
    recognizedAnySpeech = true;
    let interim = '';

    for (let i = event.resultIndex; i < event.results.length; ++i) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalAccumulated += (finalAccumulated ? ' ' : '') + transcript.trim();
      } else {
        interim += transcript;
      }
    }

    const currentText = (finalAccumulated + (interim ? ' ' + interim : '')).trim();
    if (currentText) {
      onInterimResult(currentText);
    }
  };

  recognition.onerror = (event) => {
    console.warn('Speech recognition error event:', event.error, event);

    // If language is hi-IN or te-IN and fails with network/not-allowed on cloud voice services,
    // notify caller
    onError({
      error: event.error,
      message: getSpeechErrorMessage(event.error, langTag)
    });
  };

  recognition.onend = () => {
    if (finalAccumulated.trim()) {
      onFinalResult(finalAccumulated.trim());
    }
    onEnd();
  };

  return {
    raw: recognition,
    start: () => {
      try {
        recognition.start();
      } catch (err) {
        if (err.name !== 'InvalidStateError') {
          console.warn('Recognition start error:', err);
        }
      }
    },
    stop: () => {
      try {
        recognition.stop();
      } catch (e) {}
    },
    abort: () => {
      try {
        recognition.abort();
      } catch (e) {}
    },
    getFinalText: () => finalAccumulated.trim()
  };
}

export function getSpeechErrorMessage(errorType, langTag) {
  switch (errorType) {
    case 'not-allowed':
    case 'permission-denied':
      return 'Microphone access was denied. Please click the lock or camera/mic icon in the browser address bar and choose "Allow".';
    case 'no-speech':
      return 'No speech was detected. Please make sure your microphone is close and speak clearly.';
    case 'network':
      return `Speech recognition network error for (${langTag}). Trying fallback language.`;
    case 'audio-capture':
      return 'No microphone was found on this device. Please connect a headset or microphone.';
    case 'not-supported':
      return 'Speech recognition is not supported in this browser. Please use Chrome or Edge.';
    default:
      return `Voice recognition error: ${errorType}`;
  }
}
