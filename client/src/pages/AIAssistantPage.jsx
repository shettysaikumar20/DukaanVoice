import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  Mic, 
  Send, 
  Volume2, 
  Sparkles, 
  TrendingUp, 
  Users, 
  AlertTriangle, 
  Calendar, 
  ReceiptIndianRupee, 
  Store 
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { isSpeechRecognitionSupported, createSpeechRecognizer } from '../services/speech';

export default function AIAssistantPage() {
  const { language, t, speakText } = useLanguage();

  const [inputQuestion, setInputQuestion] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'नमस्ते! मैं आपका दुकान AI सलाहकार हूँ। आप मुझसे दुकान की बिक्री, उधारी, खर्च या सामान के बारे में कुछ भी पूछ सकते हैं।',
      time: 'Just now'
    }
  ]);

  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  const suggestedQueries = [
    { text: 'Aaj ka total profit kitna hai?', title: 'आज का कुल मुनाफा?', icon: TrendingUp },
    { text: 'Who owes me the most money?', title: 'सबसे ज्यादा उधार किसका है?', icon: Users },
    { text: 'Which products are running low?', title: 'कौन सा सामान कम है?', icon: AlertTriangle },
    { text: "Show this week's expenses.", title: 'इस हफ्ते का दुकान खर्च?', icon: Calendar },
    { text: 'How much did I sell yesterday?', title: 'कल कितनी बिक्री हुई थी?', icon: ReceiptIndianRupee }
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const startVoiceInput = () => {
    if (!isSpeechRecognitionSupported()) {
      alert('Speech recognition not supported in this browser. Please type your question.');
      return;
    }

    try {
      const recognizer = createSpeechRecognizer({
        language,
        onInterimResult: (interim) => {
          setInputQuestion(interim);
        },
        onFinalResult: (final) => {
          setInputQuestion(final);
          stopVoiceInput();
          handleSend(final);
        },
        onError: () => {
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
      setIsListening(false);
    }
  };

  const stopVoiceInput = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
      recognitionRef.current = null;
    }
    setIsListening(false);
  };

  const handleSend = async (qToSend) => {
    const query = qToSend || inputQuestion;
    if (!query.trim() || loading) return;

    const userMsg = {
      role: 'user',
      text: query,
      time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuestion('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: query, language })
      });
      const data = await res.json();

      if (data.success) {
        const assistantMsg = {
          role: 'assistant',
          text: data.answer,
          source: data.source,
          time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
        };
        setMessages((prev) => [...prev, assistantMsg]);
        speakText(data.answer);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: 'माफ़ कीजिए, उत्तर प्राप्त करने में समस्या हुई। कृपया पुनः प्रयास करें।',
            time: 'Just now'
          }
        ]);
      }
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'नेटवर्क समस्या। कृपया चेक करें कि सर्वर चालू है।',
          time: 'Just now'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-dukaan-green-surface flex items-center justify-center text-dukaan-green">
              <Bot className="w-6 h-6 text-dukaan-saffron" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-dukaan-green font-sans">
              AI दुकान सलाहकार (Business Advisor)
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            दुकान के वास्तविक डेटाबेस से सटीक वित्तीय विश्लेषण। कोई काल्पनिक आंकड़े नहीं।
          </p>
        </div>
      </div>

      {/* Suggested Prompt Cards */}
      <div>
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2.5">
          तुरंत पूछें (Click to Ask):
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {suggestedQueries.map((item, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(item.text)}
              className="p-3 bg-white hover:bg-cream-50 rounded-2xl border border-cream-300 hover:border-dukaan-green text-left flex items-center gap-3 transition-all group shadow-2xs"
            >
              <div className="w-8 h-8 rounded-xl bg-dukaan-green-surface flex items-center justify-center text-dukaan-green shrink-0 group-hover:scale-110 transition-transform">
                <item.icon className="w-4 h-4 text-dukaan-saffron" />
              </div>
              <span className="text-xs font-bold text-gray-800 group-hover:text-dukaan-green">
                {item.title}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Container */}
      <div className="bg-white rounded-3xl border border-cream-300 shadow-sm p-4 sm:p-6 min-h-[420px] max-h-[520px] overflow-y-auto space-y-4">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex items-start gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {m.role === 'assistant' && (
              <div className="w-9 h-9 rounded-2xl bg-dukaan-green flex items-center justify-center text-white shrink-0 mt-0.5 shadow-sm">
                <Bot className="w-5 h-5 text-dukaan-saffron" />
              </div>
            )}

            <div
              className={`max-w-lg rounded-2xl p-4 text-xs sm:text-sm shadow-2xs space-y-1.5 ${
                m.role === 'user'
                  ? 'bg-dukaan-green text-white rounded-tr-none'
                  : 'bg-cream-100 text-gray-800 rounded-tl-none border border-cream-300'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className={`text-[10px] font-bold ${m.role === 'user' ? 'text-emerald-200' : 'text-gray-500'}`}>
                  {m.role === 'user' ? 'You (Shopkeeper)' : 'DukaanVoice AI'}
                </span>
                {m.role === 'assistant' && (
                  <button
                    onClick={() => speakText(m.text)}
                    className="text-dukaan-saffron hover:underline flex items-center gap-1 text-[11px] font-bold"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>बोलकर सुनाएं</span>
                  </button>
                )}
              </div>

              <p className="leading-relaxed whitespace-pre-wrap font-medium">
                {m.text}
              </p>

              <div className="flex items-center justify-between text-[10px] opacity-75 pt-1">
                <span>{m.time}</span>
                {m.source && (
                  <span className="flex items-center gap-0.5">
                    <Sparkles className="w-3 h-3 text-dukaan-saffron" />
                    {m.source === 'gemini_ai' ? 'Gemini AI' : 'Grounded SQLite'}
                  </span>
                )}
              </div>
            </div>

            {m.role === 'user' && (
              <div className="w-9 h-9 rounded-2xl bg-dukaan-saffron flex items-center justify-center text-white shrink-0 mt-0.5 shadow-sm">
                <Store className="w-5 h-5" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs font-bold text-dukaan-green bg-cream-50 p-3 rounded-2xl border border-cream-200 w-fit">
            <div className="w-4 h-4 border-2 border-dukaan-green border-t-transparent rounded-full animate-spin" />
            <span>डेटाबेस का हिसाब देखकर उत्तर तैयार कर रहे हैं...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar with Voice Mic */}
      <div className="bg-white rounded-3xl p-3 border border-cream-300 shadow-sm flex items-center gap-2">
        <button
          type="button"
          onClick={isListening ? stopVoiceInput : startVoiceInput}
          className={`p-3 rounded-2xl text-white transition-all ${
            isListening
              ? 'bg-amber-500 animate-pulse shadow-md'
              : 'bg-dukaan-green hover:bg-dukaan-green-dark'
          }`}
          title={isListening ? 'Stop Mic' : 'Speak Question'}
        >
          <Mic className={`w-5 h-5 ${isListening ? 'text-white' : 'text-dukaan-saffron'}`} />
        </button>

        <input
          type="text"
          value={inputQuestion}
          onChange={(e) => setInputQuestion(e.target.value)}
          placeholder={isListening ? 'आपकी आवाज सुन रहे हैं...' : 'AI से कोई भी सवाल पूछें (उदा. आज कितना लाभ हुआ?)...'}
          className="flex-1 bg-transparent text-xs sm:text-sm px-2 py-2 focus:outline-none"
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSend();
          }}
        />

        <button
          type="button"
          onClick={() => handleSend()}
          disabled={loading || !inputQuestion.trim()}
          className="p-3 rounded-2xl bg-dukaan-green hover:bg-dukaan-green-dark disabled:opacity-50 text-white font-bold transition-colors shadow-2xs"
          title="Send Question"
        >
          <Send className="w-5 h-5 text-dukaan-saffron" />
        </button>
      </div>

    </div>
  );
}
