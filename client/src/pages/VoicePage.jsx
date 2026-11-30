import React, { useState, useRef, useEffect } from 'react';
import { 
  Mic, 
  MicOff, 
  Volume2, 
  CheckCircle, 
  AlertCircle, 
  Sparkles, 
  ArrowRight, 
  User, 
  ShoppingBag, 
  Calendar, 
  CreditCard, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  ReceiptIndianRupee 
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';
import { 
  isSpeechRecognitionSupported, 
  requestMicrophoneStream, 
  createAudioVisualizer, 
  createSpeechRecognizer 
} from '../services/speech';

export default function VoicePage() {
  const { language, setLanguage, t, speakText } = useLanguage();
  const { storeSettings, dashboardData, triggerRefresh, showToast } = useStore();

  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [audioVolume, setAudioVolume] = useState(0);
  const [speechText, setSpeechText] = useState('');
  const [interimText, setInterimText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [permissionGranted, setPermissionGranted] = useState(true);

  // Parsed draft state
  const [draft, setDraft] = useState(null);
  const [aiSource, setAiSource] = useState('');

  const recognizerRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const visualizerRef = useRef(null);

  const sampleCommands = [
    { text: "Today's sales were 500 rupees.", label: '₹500 Sale' },
    { text: 'Ramesh took 200 rupees on credit.', label: 'Ramesh ₹200 Credit' },
    { text: 'Bought milk for 150 rupees.', label: 'Milk ₹150 Expense' },
    { text: 'Suresh repaid his 300 rupees credit.', label: 'Suresh ₹300 Repaid' },
    { text: 'Sold 2 packets sugar for 90 rupees.', label: 'Sugar Sale' },
    { text: 'Electricity bill 450 rupees paid via UPI.', label: 'Electricity Bill' }
  ];

  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, []);

  const stopAllAudio = () => {
    if (recognizerRef.current) {
      try { recognizerRef.current.stop(); } catch (e) {}
      recognizerRef.current = null;
    }
    if (visualizerRef.current) {
      try { visualizerRef.current.stop(); } catch (e) {}
      visualizerRef.current = null;
    }
    if (mediaStreamRef.current) {
      try {
        mediaStreamRef.current.getTracks().forEach(t => t.stop());
      } catch (e) {}
      mediaStreamRef.current = null;
    }
    setIsListening(false);
    setAudioVolume(0);
  };

  const handleStartListening = async () => {
    setErrorMsg('');
    setDraft(null);
    setInterimText('');

    let stream;
    try {
      stream = await requestMicrophoneStream();
      mediaStreamRef.current = stream;
      setPermissionGranted(true);
    } catch (permErr) {
      console.warn('Microphone permission error:', permErr);
      setPermissionGranted(false);
      setErrorMsg('Microphone access is blocked. Please click the lock or camera icon in the browser address bar and choose "Allow".');
      return;
    }

    const visualizer = createAudioVisualizer(stream, (vol) => {
      setAudioVolume(vol);
    });
    visualizerRef.current = visualizer;

    if (!isSpeechRecognitionSupported()) {
      setErrorMsg('Speech recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge, or type in the box below.');
      return;
    }

    try {
      let accumulatedFinal = '';

      const recognizer = createSpeechRecognizer({
        language,
        onStart: () => {
          setIsListening(true);
        },
        onInterimResult: (text) => {
          setInterimText(text);
          setSpeechText(text);
        },
        onFinalResult: (finalText) => {
          accumulatedFinal = finalText;
          setSpeechText(finalText);
          setInterimText('');
        },
        onError: (err) => {
          console.warn('Speech error:', err);
          if (err.error === 'not-allowed') {
            setErrorMsg('Microphone permission denied. Please allow microphone in browser settings.');
            setPermissionGranted(false);
          } else if (err.error === 'network') {
            setErrorMsg('Speech recognition service network issue. You can type or use the quick buttons below.');
          }
        },
        onEnd: () => {
          const textToParse = accumulatedFinal || recognizer?.getFinalText();
          if (textToParse && textToParse.trim()) {
            handleParse(textToParse.trim());
          }
        }
      });

      if (recognizer) {
        recognizerRef.current = recognizer;
        recognizer.start();
        setIsListening(true);
      }
    } catch (err) {
      console.error('Failed to initialize speech recognition:', err);
      setErrorMsg('Failed to start voice input: ' + err.message);
      stopAllAudio();
    }
  };

  const handleStopListening = () => {
    const finalTxt = speechText || interimText || (recognizerRef.current ? recognizerRef.current.getFinalText() : '');
    stopAllAudio();

    if (finalTxt && finalTxt.trim()) {
      handleParse(finalTxt.trim());
    }
  };

  const handleParse = async (textToParse) => {
    const query = textToParse || speechText;
    if (!query || !query.trim()) {
      setErrorMsg('Please speak or type a transaction command.');
      return;
    }

    setIsProcessing(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/ai/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: query, language })
      });
      const data = await res.json();

      if (data.success && data.data) {
        setDraft(data.data);
        setAiSource(data.source === 'gemini_ai' ? 'Gemini AI' : 'DukaanVoice NLP');

        if (data.data.audio_feedback) {
          speakText(data.data.audio_feedback);
        }
      } else {
        setErrorMsg(data.error || 'Could not understand transaction. Please try again.');
      }
    } catch (e) {
      setErrorMsg('Network error while understanding speech.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSaveTransaction = async () => {
    if (!draft || !draft.amount || Number(draft.amount) <= 0) {
      setErrorMsg('Please enter a valid amount.');
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...draft,
          voice_text: speechText || draft.description
        })
      });
      const data = await res.json();

      if (data.success) {
        try {
          confetti({
            particleCount: 90,
            spread: 60,
            origin: { y: 0.6 }
          });
        } catch (e) {}

        showToast('Transaction saved successfully!', 'success');
        speakText('Transaction saved!');
        triggerRefresh();

        setDraft(null);
        setSpeechText('');
        setInterimText('');
      } else {
        setErrorMsg(data.error || 'Failed to save transaction.');
      }
    } catch (e) {
      setErrorMsg('Error saving transaction.');
    } finally {
      setIsSaving(false);
    }
  };

  const today = dashboardData?.today || { sales: 0, expenses: 0, estimatedProfit: 0, transactionCount: 0 };
  const udhaar = dashboardData?.udhaar || { totalOutstanding: 0, debtorsCount: 0 };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-dukaan-green-dark via-dukaan-green to-dukaan-green-light rounded-3xl p-5 sm:p-7 text-white shadow-dukaan relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold uppercase tracking-wider text-dukaan-saffron bg-black/20 px-2.5 py-0.5 rounded-full">
                {storeSettings.store_name}
              </span>
              <span className="text-xs text-emerald-200">
                {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-sans">
              Voice Bookkeeping
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 mt-1">
              Tap the mic and speak naturally — sales, credit (udhaar), expenses, and repayments are recorded instantly.
            </p>
          </div>

          {/* Quick Metrics Pills in English */}
          <div className="grid grid-cols-3 gap-2 bg-black/20 p-2.5 rounded-2xl border border-white/10 text-center">
            <div className="px-2">
              <span className="text-[10px] text-emerald-200 block uppercase font-bold">Today's Sales</span>
              <span className="text-base font-extrabold text-white">₹{today.sales}</span>
            </div>
            <div className="px-2 border-x border-white/10">
              <span className="text-[10px] text-amber-200 block uppercase font-bold">Today's Expense</span>
              <span className="text-base font-extrabold text-amber-300">₹{today.expenses}</span>
            </div>
            <div className="px-2">
              <span className="text-[10px] text-rose-200 block uppercase font-bold">Pending Credit</span>
              <span className="text-base font-extrabold text-rose-300">₹{udhaar.totalOutstanding}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Voice Mode Selector Tabs */}
      <div className="flex items-center justify-center">
        <div className="inline-flex items-center bg-cream-200/70 p-1.5 rounded-2xl border border-cream-300 gap-1.5">
          <button
            type="button"
            className="bg-dukaan-green text-white text-xs sm:text-sm font-bold px-4 py-2 rounded-xl shadow-xs flex items-center gap-2"
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Single Transaction</span>
          </button>
          <Link
            to="/list"
            className="text-gray-700 hover:text-dukaan-green hover:bg-cream-100 text-xs sm:text-sm font-bold px-4 py-2 rounded-xl transition-all flex items-center gap-2"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-dukaan-saffron" />
            <span>Multi-Item Smart List</span>
            <span className="bg-dukaan-saffron text-white text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full">New</span>
          </Link>
        </div>
      </div>

      {/* Main Mic Pod */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-cream-300 shadow-dukaan-lg text-center flex flex-col items-center justify-center relative overflow-hidden">
        
        {isListening && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-56 h-56 rounded-full bg-amber-500/15 animate-ping" />
            <div className="w-72 h-72 rounded-full border-2 border-dukaan-saffron/30 animate-pulse" />
          </div>
        )}

        {/* Central Tactile Mic Button */}
        <div className="relative z-10 flex flex-col items-center">
          <button
            type="button"
            onClick={isListening ? handleStopListening : handleStartListening}
            disabled={isProcessing}
            aria-label={isListening ? 'Stop listening' : 'Start speaking'}
            className={`w-32 h-32 sm:w-40 sm:h-40 rounded-full flex flex-col items-center justify-center text-white transition-all transform active:scale-95 shadow-xl ${
              isListening
                ? 'bg-gradient-to-tr from-amber-500 to-dukaan-saffron shadow-mic-active scale-105'
                : 'bg-gradient-to-tr from-dukaan-green-dark to-dukaan-green hover:scale-105 shadow-mic'
            }`}
          >
            {isProcessing ? (
              <div className="w-10 h-10 border-4 border-white border-t-transparent rounded-full animate-spin" />
            ) : isListening ? (
              <>
                <Mic className="w-14 h-14 sm:w-16 sm:h-16 animate-pulse" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-white mt-1">
                  Stop
                </span>
              </>
            ) : (
              <>
                <Mic className="w-14 h-14 sm:w-16 sm:h-16 text-dukaan-saffron hover:scale-110 transition-transform" />
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-100 mt-1">
                  Tap To Speak
                </span>
              </>
            )}
          </button>

          {/* Real-time audio volume visualizer */}
          {isListening && (
            <div className="mt-4 flex items-center gap-1.5 px-4 py-1.5 bg-amber-50 border border-amber-200 rounded-full text-xs font-bold text-amber-900">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping" />
              <span>Mic Active ({audioVolume}%)</span>
              <div className="w-16 h-2 bg-amber-200 rounded-full overflow-hidden ml-1">
                <div 
                  className="h-full bg-dukaan-saffron transition-all duration-75"
                  style={{ width: `${Math.max(10, audioVolume)}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <p className="font-extrabold text-base sm:text-lg text-dukaan-green mt-4">
          {isProcessing
            ? 'Understanding transaction...'
            : isListening
            ? 'Listening to your voice... Speak now!'
            : 'Tap the microphone to speak'}
        </p>

        {/* Quick Demo Example Chips in English */}
        <div className="mt-5 w-full max-w-2xl">
          <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">
            Or click any sample phrase below to test immediately:
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {sampleCommands.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setSpeechText(item.text);
                  handleParse(item.text);
                }}
                className="text-xs bg-cream-50 hover:bg-dukaan-saffron-light text-gray-700 hover:text-dukaan-saffron-hover border border-cream-300 hover:border-dukaan-saffron/30 font-medium px-3 py-1.5 rounded-full transition-all"
              >
                "{item.text}"
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Permission or Error Banner */}
      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs sm:text-sm text-red-700 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div className="flex-1 space-y-1">
            <p className="font-bold">{errorMsg}</p>
            <p className="text-xs text-red-600">
              Tip: If you cannot use a microphone, you can also type your command in the box below and click "Parse".
            </p>
          </div>
        </div>
      )}

      {/* Live Speech Recognition Text Editor */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-cream-300 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-gray-700 uppercase flex items-center gap-1.5">
            <span>Recognized Speech Text (Editable):</span>
          </label>
          {aiSource && (
            <span className="text-[10px] font-bold bg-dukaan-green-surface text-dukaan-green px-2.5 py-0.5 rounded-full flex items-center gap-1 border border-dukaan-green/20">
              <Sparkles className="w-3 h-3 text-dukaan-saffron" />
              {aiSource}
            </span>
          )}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={speechText}
            onChange={(e) => setSpeechText(e.target.value)}
            placeholder="e.g. Ramesh took 200 rupees on credit..."
            className="flex-1 text-sm bg-cream-50 border border-cream-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-dukaan-green/30 font-medium text-gray-900"
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleParse();
            }}
          />
          <button
            onClick={() => handleParse()}
            disabled={isProcessing || !speechText.trim()}
            className="bg-dukaan-green hover:bg-dukaan-green-dark disabled:opacity-50 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl transition-all shadow-sm flex items-center gap-1.5"
          >
            <span>Parse</span>
            <ArrowRight className="w-4 h-4 text-dukaan-saffron" />
          </button>
        </div>
      </div>

      {/* Editable Parsed Transaction Card */}
      {draft && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-dukaan-green/30 shadow-dukaan-lg space-y-5 animate-in fade-in zoom-in-95">
          <div className="flex items-center justify-between border-b border-cream-200 pb-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-dukaan-green">
                Detected Transaction
              </span>
              <h3 className="text-xl font-extrabold text-dukaan-green font-sans mt-0.5">
                Review & Confirm Details
              </h3>
            </div>
            {draft.audio_feedback && (
              <button
                type="button"
                onClick={() => speakText(draft.audio_feedback)}
                className="text-xs font-bold text-dukaan-green bg-dukaan-green-surface border border-dukaan-green/20 px-3 py-1.5 rounded-xl hover:bg-emerald-100 transition-colors flex items-center gap-1.5"
              >
                <Volume2 className="w-4 h-4 text-dukaan-saffron" />
                <span>Listen Audio</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            
            {/* Type */}
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Transaction Type
              </label>
              <select
                value={draft.type}
                onChange={(e) => setDraft({ ...draft, type: e.target.value })}
                className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              >
                <option value="sale">Sale</option>
                <option value="udhaar">Credit Given (Udhaar)</option>
                <option value="repayment">Credit Repayment</option>
                <option value="expense">Store Expense</option>
                <option value="purchase">Inventory Purchase</option>
              </select>
            </div>

            {/* Amount */}
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Amount (₹) *
              </label>
              <input
                type="number"
                step="any"
                value={draft.amount || ''}
                onChange={(e) => setDraft({ ...draft, amount: parseFloat(e.target.value) || 0 })}
                className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-sm font-extrabold text-dukaan-green focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              />
            </div>

            {/* Customer */}
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Customer Name
              </label>
              <input
                type="text"
                value={draft.customer_name || ''}
                onChange={(e) => setDraft({ ...draft, customer_name: e.target.value })}
                placeholder="e.g. Ramesh Kumar"
                className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              />
            </div>

            {/* Product */}
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Product / Item
              </label>
              <input
                type="text"
                value={draft.product_name || ''}
                onChange={(e) => setDraft({ ...draft, product_name: e.target.value })}
                placeholder="e.g. Milk, Rice"
                className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              />
            </div>

            {/* Payment Mode */}
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Payment Mode
              </label>
              <select
                value={draft.payment_mode}
                onChange={(e) => setDraft({ ...draft, payment_mode: e.target.value })}
                className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              >
                <option value="cash">Cash</option>
                <option value="upi">UPI / Online</option>
                <option value="credit">Credit (Udhaar)</option>
                <option value="bank">Bank Transfer</option>
              </select>
            </div>

            {/* Date */}
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Date
              </label>
              <input
                type="date"
                value={draft.date}
                onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              />
            </div>

          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">
              Description / Note
            </label>
            <input
              type="text"
              value={draft.description || ''}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-cream-200">
            <button
              type="button"
              onClick={() => {
                setDraft(null);
                setSpeechText('');
              }}
              className="px-5 py-2.5 rounded-xl border border-cream-300 text-gray-600 font-semibold text-sm hover:bg-cream-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveTransaction}
              disabled={isSaving}
              className="px-8 py-3 rounded-xl bg-dukaan-green hover:bg-dukaan-green-dark disabled:opacity-50 text-white font-extrabold text-sm shadow-md hover:shadow-lg transition-all flex items-center gap-2"
            >
              {isSaving ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <CheckCircle className="w-5 h-5 text-dukaan-saffron" />
              )}
              <span>Confirm & Save</span>
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
