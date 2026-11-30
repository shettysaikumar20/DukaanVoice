import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Mic, 
  CheckCircle, 
  AlertCircle, 
  Sparkles, 
  Volume2, 
  ArrowRight, 
  User, 
  ShoppingBag, 
  Calendar, 
  Tag, 
  CreditCard 
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';
import { isSpeechRecognitionSupported, createSpeechRecognizer } from '../services/speech';

export default function VoiceTransactionModal({ isOpen, onClose }) {
  const { language, t, speakText } = useLanguage();
  const { triggerRefresh, showToast } = useStore();

  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [speechText, setSpeechText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  
  // Parsed draft state
  const [draft, setDraft] = useState(null);
  const [aiSource, setAiSource] = useState('');

  const recognitionRef = useRef(null);

  // Sample phrases for immediate trial
  const samplePhrases = [
    { text: 'Aaj 500 rupaye ki sales hui.', label: '₹500 Sale' },
    { text: 'Ramesh ne 200 rupaye udhaar liya.', label: 'Ramesh ₹200 Udhaar' },
    { text: 'Aaj 150 rupaye ka milk kharida.', label: 'Milk ₹150 Expense' },
    { text: 'Suresh ne apna 300 rupaye ka udhaar wapas diya.', label: 'Suresh ₹300 Wapsi' },
    { text: 'Fortune oil 1 packet becha 155 rupaye', label: 'Oil Sale ₹155' }
  ];

  // Reset modal state when opened/closed
  useEffect(() => {
    if (isOpen) {
      setSpeechText('');
      setDraft(null);
      setErrorMsg('');
      setIsListening(false);
      setIsProcessing(false);
    } else {
      stopListening();
    }
  }, [isOpen]);

  const startListening = () => {
    setErrorMsg('');
    setDraft(null);
    if (!isSpeechRecognitionSupported()) {
      setErrorMsg('Microphone recognition not supported in this browser. You can type in the box below.');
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
          handleParseText(final);
        },
        onError: (err) => {
          console.warn('Speech error:', err);
          if (err.error === 'not-allowed') {
            setErrorMsg('Microphone permission was denied. Please allow microphone in browser or type below.');
          } else if (err.error !== 'no-speech') {
            setErrorMsg(`Voice input: ${err.error || 'Check microphone'}`);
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
      setErrorMsg('Could not initialize microphone. Please type your transaction below.');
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

  const handleParseText = async (textToParse) => {
    const query = textToParse || speechText;
    if (!query || query.trim() === '') {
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
        setAiSource(data.source === 'gemini_ai' ? 'Gemini AI' : 'DukaanVoice Kirana Engine');

        // Audio preview confirmation
        if (data.data.audio_feedback) {
          speakText(data.data.audio_feedback);
        }
      } else {
        setErrorMsg(data.error || 'Failed to understand command.');
      }
    } catch (err) {
      setErrorMsg('Network error while processing voice.');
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
        // Trigger celebratory confetti
        try {
          confetti({
            particleCount: 80,
            spread: 60,
            origin: { y: 0.6 }
          });
        } catch (e) {}

        showToast(t('save_success'), 'success');
        triggerRefresh();

        // Audio feedback on save
        speakText(t('save_success'));

        onClose();
      } else {
        setErrorMsg(data.error || 'Failed to save transaction.');
      }
    } catch (err) {
      setErrorMsg('Error saving transaction: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  const getTypeBadgeClass = (type) => {
    switch (type) {
      case 'sale': return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'udhaar': return 'bg-red-100 text-red-800 border-red-300';
      case 'repayment': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'expense': return 'bg-amber-100 text-amber-800 border-amber-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-cream-200 overflow-hidden transform transition-all animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Header */}
        <div className="bg-gradient-to-r from-dukaan-green to-dukaan-green-dark px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-dukaan-saffron">
              <Mic className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg sm:text-xl font-sans">
                {t('nav_voice')}
              </h3>
              <p className="text-xs text-emerald-100 font-medium">
                {t('mic_instruction')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          
          {/* Central Mic Interaction & Waveform */}
          <div className="flex flex-col items-center justify-center py-3 bg-cream-50 rounded-2xl border border-cream-200/80">
            
            <div className="relative">
              {isListening && (
                <div className="absolute inset-0 rounded-full bg-dukaan-saffron/20 animate-ping scale-150 pointer-events-none" />
              )}
              <button
                type="button"
                onClick={isListening ? stopListening : startListening}
                className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center text-white transition-all transform active:scale-95 shadow-lg ${
                  isListening
                    ? 'bg-gradient-to-tr from-amber-500 to-dukaan-saffron shadow-mic-active scale-105'
                    : 'bg-dukaan-green hover:bg-dukaan-green-dark hover:scale-105 shadow-mic'
                }`}
              >
                {isProcessing ? (
                  <div className="w-7 h-7 border-3 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Mic className={`w-9 h-9 ${isListening ? 'animate-pulse text-white' : 'text-dukaan-saffron'}`} />
                )}
              </button>
            </div>

            <p className="font-bold text-sm sm:text-base text-dukaan-green mt-3">
              {isProcessing
                ? t('mic_processing')
                : isListening
                ? t('mic_listening')
                : t('mic_idle')}
            </p>

            {/* Quick Demo Voice Chips */}
            <div className="mt-3 w-full px-4">
              <p className="text-[11px] font-bold text-dukaan-muted uppercase tracking-wider mb-2 text-center">
                {t('mic_sample_title')}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {samplePhrases.map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSpeechText(chip.text);
                      handleParseText(chip.text);
                    }}
                    className="text-xs bg-white hover:bg-dukaan-saffron-light text-gray-700 hover:text-dukaan-saffron-hover border border-cream-300 hover:border-dukaan-saffron/30 font-medium px-2.5 py-1.5 rounded-full transition-all text-left shadow-2xs"
                  >
                    "{chip.text}"
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Spoken Text Display & Editor */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
              <span>Live Speech Transcription (You can edit):</span>
              {aiSource && (
                <span className="text-[10px] bg-dukaan-green-surface text-dukaan-green font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-dukaan-saffron" />
                  {aiSource}
                </span>
              )}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={speechText}
                onChange={(e) => setSpeechText(e.target.value)}
                placeholder="उदा. Ramesh ne 200 rupaye udhaar liya..."
                className="flex-1 text-sm bg-white border border-cream-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              />
              <button
                type="button"
                onClick={() => handleParseText(speechText)}
                disabled={isProcessing || !speechText.trim()}
                className="bg-dukaan-green hover:bg-dukaan-green-dark disabled:opacity-50 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition-colors shadow-2xs flex items-center gap-1"
              >
                <span>Parse</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Editable Parsed Transaction Details */}
          {draft && (
            <div className="bg-cream-50/80 rounded-2xl p-4 sm:p-5 border border-cream-300 space-y-4">
              <div className="flex items-center justify-between border-b border-cream-200 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-600 uppercase">
                    {t('edit_transaction')}
                  </span>
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${getTypeBadgeClass(draft.type)}`}>
                    {t(`type_${draft.type}`)}
                  </span>
                </div>
                {draft.audio_feedback && (
                  <button
                    type="button"
                    onClick={() => speakText(draft.audio_feedback)}
                    className="text-xs text-dukaan-green hover:underline flex items-center gap-1 font-semibold"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-dukaan-saffron" />
                    <span>Listen</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
                
                {/* Transaction Type */}
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">
                    Transaction Type
                  </label>
                  <select
                    value={draft.type}
                    onChange={(e) => setDraft({ ...draft, type: e.target.value })}
                    className="w-full bg-white border border-cream-300 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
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
                  <label className="text-xs font-bold text-gray-600 block mb-1">
                    {t('amount')} (₹) *
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={draft.amount || ''}
                    onChange={(e) => setDraft({ ...draft, amount: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-white border border-cream-300 rounded-xl px-3 py-2 text-sm font-bold text-dukaan-green focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
                  />
                </div>

                {/* Customer Name */}
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">
                    {t('customer')} {draft.type === 'udhaar' || draft.type === 'repayment' ? '*' : '(Optional)'}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-dukaan-muted absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={draft.customer_name || ''}
                      onChange={(e) => setDraft({ ...draft, customer_name: e.target.value })}
                      placeholder="e.g. Ramesh, Suresh"
                      className="w-full bg-white border border-cream-300 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
                    />
                  </div>
                </div>

                {/* Product / Item */}
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">
                    {t('product')} (Optional)
                  </label>
                  <div className="relative">
                    <ShoppingBag className="w-4 h-4 text-dukaan-muted absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={draft.product_name || ''}
                      onChange={(e) => setDraft({ ...draft, product_name: e.target.value })}
                      placeholder="e.g. Milk, Rice, Sugar"
                      className="w-full bg-white border border-cream-300 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
                    />
                  </div>
                </div>

                {/* Payment Mode */}
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">
                    {t('payment_mode')}
                  </label>
                  <select
                    value={draft.payment_mode}
                    onChange={(e) => setDraft({ ...draft, payment_mode: e.target.value })}
                    className="w-full bg-white border border-cream-300 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
                  >
                    <option value="cash">{t('cash')}</option>
                    <option value="upi">{t('upi')}</option>
                    <option value="credit">{t('credit')}</option>
                    <option value="bank">{t('bank')}</option>
                  </select>
                </div>

                {/* Date */}
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">
                    {t('date')}
                  </label>
                  <input
                    type="date"
                    value={draft.date}
                    onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                    className="w-full bg-white border border-cream-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
                  />
                </div>

              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">
                  Description / Note
                </label>
                <input
                  type="text"
                  value={draft.description || ''}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  placeholder="Additional note..."
                  className="w-full bg-white border border-cream-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-cream-300 text-gray-600 hover:bg-cream-100 font-semibold text-sm transition-colors"
                >
                  {t('cancel')}
                </button>
                <button
                  type="button"
                  onClick={handleSaveTransaction}
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl bg-dukaan-green hover:bg-dukaan-green-dark disabled:opacity-50 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center gap-2"
                >
                  {isSaving ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <CheckCircle className="w-4 h-4 text-dukaan-saffron" />
                  )}
                  <span>{t('confirm_and_save')}</span>
                </button>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
}
