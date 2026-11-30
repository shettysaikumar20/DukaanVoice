import React, { useState, useRef } from 'react';
import { 
  Mic, 
  Sparkles, 
  CheckCircle, 
  Volume2, 
  RotateCcw, 
  User, 
  ShoppingBag, 
  CreditCard, 
  Calendar, 
  AlertCircle, 
  ReceiptIndianRupee, 
  ArrowRight 
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';
import { isSpeechRecognitionSupported, createSpeechRecognizer } from '../services/speech';

export default function VoiceStudio() {
  const { language, t, speakText } = useLanguage();
  const { triggerRefresh, showToast } = useStore();

  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [speechText, setSpeechText] = useState('');
  const [draft, setDraft] = useState(null);
  const [aiSource, setAiSource] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const recognitionRef = useRef(null);

  const sampleCommands = [
    { text: 'Aaj 500 rupaye ki sales hui.', title: '₹500 Daily Sales' },
    { text: 'Ramesh ne 200 rupaye udhaar liya.', title: 'Ramesh Udhaar ₹200' },
    { text: 'Aaj 150 rupaye ka milk kharida.', title: 'Milk Purchase ₹150' },
    { text: 'Suresh ne apna 300 rupaye ka udhaar wapas diya.', title: 'Suresh Udhaar Wapsi' },
    { text: 'Lakshmi ne 350 rupaye ka rashan udhaar liya.', title: 'Lakshmi Ration Udhaar' },
    { text: 'Bijli ka bill 450 rupaye UPI se bhara.', title: 'Electricity Bill UPI' },
  ];

  const startListening = () => {
    setErrorMsg('');
    setDraft(null);

    if (!isSpeechRecognitionSupported()) {
      setErrorMsg('Microphone recognition is not supported in this browser. Please use Google Chrome or type below.');
      return;
    }

    try {
      const recognizer = createSpeechRecognizer({
        language,
        onInterimResult: (interim) => {
          setSpeechText(interim);
        },
        onFinalResult: (final) => {
          setSpeechText(final);
          stopListening();
          handleParse(final);
        },
        onError: (err) => {
          console.warn('Speech error:', err);
          if (err.error === 'not-allowed') {
            setErrorMsg('Microphone access was denied. Please allow microphone permissions or type below.');
          } else if (err.error !== 'no-speech') {
            setErrorMsg(`Mic Error: ${err.error || 'Please check mic'}`);
          }
          setIsListening(false);
        },
        onEnd: () => {
          setIsListening(false);
        }
      });

      if (recognizer) {
        recognitionRef.current = recognizer;
        recognizer.start();
        setIsListening(true);
      }
    } catch (e) {
      console.error(e);
      setErrorMsg('Could not initialize microphone. Please type below.');
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
      recognitionRef.current = null;
    }
    setIsListening(false);
  };

  const handleParse = async (textToParse) => {
    const text = textToParse || speechText;
    if (!text.trim()) {
      setErrorMsg('Please speak or type a transaction first.');
      return;
    }

    setIsProcessing(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/ai/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language })
      });
      const data = await res.json();

      if (data.success && data.data) {
        setDraft(data.data);
        setAiSource(data.source === 'gemini_ai' ? 'Gemini AI' : 'DukaanVoice Kirana Engine');

        if (data.data.audio_feedback) {
          speakText(data.data.audio_feedback);
        }
      } else {
        setErrorMsg(data.error || 'Failed to understand command.');
      }
    } catch (e) {
      setErrorMsg('Network error while understanding speech.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmSave = async () => {
    if (!draft || !draft.amount || Number(draft.amount) <= 0) {
      setErrorMsg('Please specify a valid amount.');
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
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
          });
        } catch (e) {}

        showToast(t('save_success'), 'success');
        speakText(t('save_success'));
        triggerRefresh();

        // Clear after saving
        setDraft(null);
        setSpeechText('');
      } else {
        setErrorMsg(data.error || 'Failed to save transaction.');
      }
    } catch (e) {
      setErrorMsg('Error saving transaction.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8 pb-16">
      
      {/* Studio Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 bg-dukaan-green-surface text-dukaan-green border border-dukaan-green/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-dukaan-saffron" />
          <span>Voice Bookkeeping Studio</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-dukaan-green font-sans">
          बोलकर हिसाब लिखें (Speak & Record)
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 max-w-lg mx-auto">
          हिंदी, तेलुगु या अंग्रेजी में बस एक वाक्य बोलें। AI तुरंत रकम, ग्राहक का नाम, और खाता अलग-अलग पहचान लेगा।
        </p>
      </div>

      {/* Main Microphone Interaction Pod */}
      <div className="bg-white rounded-3xl p-8 sm:p-10 border border-cream-300 shadow-dukaan-lg text-center flex flex-col items-center justify-center relative overflow-hidden">
        
        {/* Animated background rings when recording */}
        {isListening && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-72 h-72 rounded-full bg-amber-500/10 animate-ping" />
            <div className="w-96 h-96 rounded-full border-2 border-dukaan-saffron/20 animate-pulse" />
          </div>
        )}

        <div className="relative z-10">
          <button
            type="button"
            onClick={isListening ? stopListening : startListening}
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
                <div className="flex items-center gap-1 mt-2">
                  <span className="w-1.5 h-3 bg-white rounded-full voice-bar" />
                  <span className="w-1.5 h-6 bg-white rounded-full voice-bar" />
                  <span className="w-1.5 h-4 bg-white rounded-full voice-bar" />
                  <span className="w-1.5 h-7 bg-white rounded-full voice-bar" />
                  <span className="w-1.5 h-3 bg-white rounded-full voice-bar" />
                </div>
              </>
            ) : (
              <>
                <Mic className="w-14 h-14 sm:w-16 sm:h-16 text-dukaan-saffron hover:scale-110 transition-transform" />
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-100 mt-1">
                  {t('mic_idle')}
                </span>
              </>
            )}
          </button>
        </div>

        <p className="font-extrabold text-base sm:text-lg text-dukaan-green mt-5">
          {isProcessing
            ? 'समझ रहे हैं...'
            : isListening
            ? 'सुन रहे हैं... बोलिए!'
            : 'बोलने के लिए माइक दबाएं'}
        </p>

        {/* Example Command Pills */}
        <div className="mt-6 w-full max-w-2xl">
          <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">
            अथवा इनमें से कोई एक वाक्य आजमाएं:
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

      {/* Live Speech Editor Box */}
      <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-gray-700 uppercase">
            पहचाना गया टेक्स्ट (Recognized Speech):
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
            placeholder="उदा. Ramesh ne 200 rupaye udhaar liya..."
            className="flex-1 text-sm bg-cream-50 border border-cream-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-dukaan-green/30 font-medium"
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleParse();
            }}
          />
          <button
            onClick={() => handleParse()}
            disabled={isProcessing || !speechText.trim()}
            className="bg-dukaan-green hover:bg-dukaan-green-dark disabled:opacity-50 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl transition-all shadow-sm flex items-center gap-1.5"
          >
            <span>समझें (Parse)</span>
            <ArrowRight className="w-4 h-4 text-dukaan-saffron" />
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Parsed Draft & Confirmation Card */}
      {draft && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-dukaan-green/30 shadow-dukaan-lg space-y-5 animate-in fade-in zoom-in-95">
          <div className="flex items-center justify-between border-b border-cream-200 pb-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-dukaan-green">
                AI Detected Transaction
              </span>
              <h3 className="text-xl font-extrabold text-dukaan-green font-sans mt-0.5">
                पुष्टि करें और सुरक्षित करें (Review & Confirm)
              </h3>
            </div>
            {draft.audio_feedback && (
              <button
                type="button"
                onClick={() => speakText(draft.audio_feedback)}
                className="text-xs font-bold text-dukaan-green bg-dukaan-green-surface border border-dukaan-green/20 px-3 py-1.5 rounded-xl hover:bg-emerald-100 transition-colors flex items-center gap-1.5"
              >
                <Volume2 className="w-4 h-4 text-dukaan-saffron" />
                <span>सुनें (Listen)</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            
            {/* Type */}
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                प्रकार (Type)
              </label>
              <select
                value={draft.type}
                onChange={(e) => setDraft({ ...draft, type: e.target.value })}
                className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              >
                <option value="sale">{t('type_sale')}</option>
                <option value="udhaar">{t('type_udhaar')}</option>
                <option value="repayment">{t('type_repayment')}</option>
                <option value="expense">{t('type_expense')}</option>
                <option value="purchase">{t('type_purchase')}</option>
              </select>
            </div>

            {/* Amount */}
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                रकम (Amount ₹) *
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
                ग्राहक (Customer)
              </label>
              <input
                type="text"
                value={draft.customer_name || ''}
                onChange={(e) => setDraft({ ...draft, customer_name: e.target.value })}
                placeholder="Ramesh, Suresh..."
                className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              />
            </div>

            {/* Product */}
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                सामान (Product)
              </label>
              <input
                type="text"
                value={draft.product_name || ''}
                onChange={(e) => setDraft({ ...draft, product_name: e.target.value })}
                placeholder="Milk, Rice..."
                className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              />
            </div>

            {/* Payment Mode */}
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                माध्यम (Payment Mode)
              </label>
              <select
                value={draft.payment_mode}
                onChange={(e) => setDraft({ ...draft, payment_mode: e.target.value })}
                className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              >
                <option value="cash">नकद (Cash)</option>
                <option value="upi">UPI / Online</option>
                <option value="credit">उधार (Credit)</option>
                <option value="bank">बैंक</option>
              </select>
            </div>

            {/* Date */}
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                तारीख (Date)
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
              विवरण (Description)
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
              रद्द करें
            </button>
            <button
              type="button"
              onClick={handleConfirmSave}
              disabled={isSaving}
              className="px-8 py-3 rounded-xl bg-dukaan-green hover:bg-dukaan-green-dark disabled:opacity-50 text-white font-extrabold text-sm shadow-md hover:shadow-lg transition-all flex items-center gap-2"
            >
              {isSaving ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <CheckCircle className="w-5 h-5 text-dukaan-saffron" />
              )}
              <span>{t('confirm_and_save')}</span>
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
