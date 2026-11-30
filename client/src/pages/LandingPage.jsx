import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Mic, 
  Sparkles, 
  ReceiptIndianRupee, 
  Users, 
  TrendingUp, 
  ShieldCheck, 
  Smartphone, 
  ArrowRight, 
  Volume2, 
  CheckCircle2, 
  Star, 
  Store 
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function LandingPage({ onOpenVoiceModal }) {
  const { language, setLanguage, t, speakText } = useLanguage();

  const [demoQuery, setDemoQuery] = useState('');
  const [demoResult, setDemoResult] = useState(null);
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  const testPhrases = [
    { text: 'Aaj 500 rupaye ki sales hui.', title: '₹500 Cash Sale' },
    { text: 'Ramesh ne 200 rupaye udhaar liya.', title: 'Ramesh Udhaar' },
    { text: 'Aaj 150 rupaye ka milk kharida.', title: 'Milk Expense' },
    { text: 'Suresh ne apna 300 rupaye ka udhaar wapas diya.', title: 'Udhaar Wapsi' },
  ];

  const handleRunDemo = async (phrase) => {
    setDemoQuery(phrase);
    setIsDemoLoading(true);
    try {
      const res = await fetch('/api/ai/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: phrase, language })
      });
      const data = await res.json();
      if (data.success) {
        setDemoResult(data.data);
        if (data.data.audio_feedback) {
          speakText(data.data.audio_feedback);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-100 selection:bg-dukaan-green-surface selection:text-dukaan-green">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto space-y-6">
            
            {/* Tagline Pill */}
            <div className="inline-flex items-center gap-2 bg-dukaan-saffron-light border border-dukaan-saffron/30 px-4 py-1.5 rounded-full shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-dukaan-saffron animate-pulse" />
              <span className="text-xs sm:text-sm font-bold text-dukaan-saffron-hover tracking-wide">
                बोलकर चलाएं अपनी दुकान • 100% Voice AI
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-dukaan-green tracking-tight font-sans leading-tight">
              Voice-First AI Bookkeeping for India's <span className="text-dukaan-saffron">Kirana Stores</span>
            </h1>

            <p className="text-base sm:text-xl text-gray-700 leading-relaxed font-medium">
              No complex software. No slow typing. Just speak naturally in <strong>Hindi, Telugu, or English</strong>. DukaanVoice instantly records sales, calculates real profits, and tracks customer udhaar.
            </p>

            {/* CTA Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link
                to="/app"
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-dukaan-green hover:bg-dukaan-green-dark text-white font-extrabold text-base shadow-dukaan-lg hover:shadow-xl hover:scale-105 transition-all flex items-center justify-center gap-2.5"
              >
                <span>Open Dukaan Dashboard</span>
                <ArrowRight className="w-5 h-5 text-dukaan-saffron" />
              </Link>

              <button
                type="button"
                onClick={onOpenVoiceModal}
                className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-white border-2 border-dukaan-saffron text-dukaan-saffron-hover hover:bg-dukaan-saffron-light font-bold text-base transition-all flex items-center justify-center gap-2"
              >
                <Mic className="w-5 h-5 text-dukaan-saffron animate-pulse" />
                <span>Try Voice Demo Now</span>
              </button>
            </div>

            {/* Trust badges */}
            <div className="pt-4 flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs font-semibold text-gray-600">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-dukaan-green" />
                100% Offline SQLite Storage
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-dukaan-green" />
                Hindi, Telugu & English
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-dukaan-green" />
                WhatsApp Udhaar Reminders
              </span>
            </div>

          </div>

          {/* Interactive Live Voice Trial Card */}
          <div className="mt-14 max-w-4xl mx-auto bg-white rounded-3xl shadow-dukaan-lg border border-cream-300 p-6 sm:p-8">
            <div className="text-center space-y-2 mb-6">
              <span className="text-[11px] font-extrabold text-dukaan-saffron uppercase tracking-widest bg-dukaan-saffron-light px-3 py-1 rounded-full border border-dukaan-saffron/20">
                Live Interactive Sandbox
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-dukaan-green font-sans">
                Experience Natural Voice Understanding
              </h2>
              <p className="text-xs sm:text-sm text-gray-600">
                Click any of these real kirana store voice commands to see how DukaanVoice extracts figures:
              </p>
            </div>

            {/* Test Phrase Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {testPhrases.map((p, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleRunDemo(p.text)}
                  className="p-3.5 rounded-2xl border border-cream-300 hover:border-dukaan-green hover:bg-dukaan-green-surface transition-all text-left flex flex-col justify-between group bg-cream-50/50"
                >
                  <span className="text-xs font-bold text-dukaan-green group-hover:text-dukaan-green-dark">
                    {p.title}
                  </span>
                  <p className="text-xs text-gray-600 mt-1 italic font-medium">
                    "{p.text}"
                  </p>
                  <span className="text-[10px] text-dukaan-saffron font-bold mt-2 flex items-center gap-1">
                    <span>Test This</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                  </span>
                </button>
              ))}
            </div>

            {/* Live Parsing Display */}
            {(isDemoLoading || demoResult) && (
              <div className="mt-6 p-4 sm:p-5 rounded-2xl bg-cream-100 border border-cream-300 space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-700 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-dukaan-saffron" />
                    <span>AI Extracted Transaction:</span>
                  </span>
                  {demoResult?.audio_feedback && (
                    <button
                      onClick={() => speakText(demoResult.audio_feedback)}
                      className="text-xs font-bold text-dukaan-green hover:underline flex items-center gap-1"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-dukaan-saffron" />
                      <span>Speak Audio</span>
                    </button>
                  )}
                </div>

                {isDemoLoading ? (
                  <div className="py-4 text-center text-xs font-bold text-dukaan-green flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-dukaan-green border-t-transparent rounded-full animate-spin" />
                    <span>Extracting details from voice...</span>
                  </div>
                ) : demoResult ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white p-3.5 rounded-xl border border-cream-200 text-xs">
                    <div>
                      <span className="text-gray-500 font-medium block">Type:</span>
                      <span className="font-extrabold uppercase text-dukaan-green">
                        {demoResult.type}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500 font-medium block">Amount:</span>
                      <span className="font-extrabold text-dukaan-green text-sm">
                        ₹{demoResult.amount}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500 font-medium block">Customer / Party:</span>
                      <span className="font-bold text-gray-800">
                        {demoResult.customer_name || 'Walk-in Cash'}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500 font-medium block">Payment Mode:</span>
                      <span className="font-bold uppercase text-gray-800">
                        {demoResult.payment_mode}
                      </span>
                    </div>
                  </div>
                ) : null}
              </div>
            )}

          </div>

        </div>
      </section>

      {/* Core Features Grid */}
      <section className="py-16 bg-white border-y border-cream-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-extrabold text-dukaan-green font-sans">
              Tailored for Real Indian Kirana Realities
            </h2>
            <p className="text-sm sm:text-base text-gray-600 mt-2">
              Replacing thick red bahi-khata notebooks with simple, intuitive voice AI.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Feature 1 */}
            <div className="bg-cream-50 p-6 rounded-3xl border border-cream-200 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-dukaan-green-surface flex items-center justify-center text-dukaan-green">
                <Mic className="w-6 h-6 text-dukaan-saffron" />
              </div>
              <h3 className="text-lg font-bold text-dukaan-green font-sans">
                Speak Naturally in 3 Languages
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                Speaks Hindi, Telugu, and English. Understands colloquial terms like "udhaar wapas diya", "milk kharida", "biki hui", and "appu".
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-cream-50 p-6 rounded-3xl border border-cream-200 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-dukaan-green-surface flex items-center justify-center text-dukaan-green">
                <Users className="w-6 h-6 text-dukaan-saffron" />
              </div>
              <h3 className="text-lg font-bold text-dukaan-green font-sans">
                Smart Udhaar & WhatsApp
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                Tracks each customer's balance ledger. One-click WhatsApp payment reminders with pre-filled polite reminder messages in Hindi.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-cream-50 p-6 rounded-3xl border border-cream-200 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-dukaan-green-surface flex items-center justify-center text-dukaan-green">
                <TrendingUp className="w-6 h-6 text-dukaan-saffron" />
              </div>
              <h3 className="text-lg font-bold text-dukaan-green font-sans">
                True Profit, Not Raw Cash
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                Distinguishes actual sales revenue, supplier restocks, credit repayments, and operating expenses. Calculates genuine profit margins.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* Real Kirana Shopkeeper Testimonials */}
      <section className="py-16 bg-cream-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-extrabold text-dukaan-green font-sans">
              Loved by Kirana Store Owners
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              Real feedback from shopkeepers who switched from manual notebooks to DukaanVoice.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-cream-200 space-y-4">
              <div className="flex text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-xs sm:text-sm text-gray-700 italic">
                "Pehle shaam ko diary kholkar 1 ghanta baithna padta tha. Ab bas mic dabakar bol deta hoon, hisaab apne aap khate me jud jata hai."
              </p>
              <div>
                <p className="text-sm font-bold text-dukaan-green">Rajesh Bhai</p>
                <p className="text-xs text-gray-500">Shree Ganesh Kirana, Jaipur</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-cream-200 space-y-4">
              <div className="flex text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-xs sm:text-sm text-gray-700 italic">
                "Telugu voice command 'Ramesh 200 rupayalu appu teesukunnadu' perfectly customer khata lo balance add chestundi. Super easy!"
              </p>
              <div>
                <p className="text-sm font-bold text-dukaan-green">Venkat Reddy</p>
                <p className="text-xs text-gray-500">Reddy General Stores, Hyderabad</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-cream-200 space-y-4">
              <div className="flex text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-xs sm:text-sm text-gray-700 italic">
                "AI assistant se puchhta hoon 'Aaj kitna profit hua', toh turant bata deta hai. Dukaan ka pura control mere haath me hai."
              </p>
              <div>
                <p className="text-sm font-bold text-dukaan-green">Amit Sharma</p>
                <p className="text-xs text-gray-500">Sharma Provision Store, Lucknow</p>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Footer */}
      <footer className="bg-dukaan-green-dark text-white py-12 border-t border-dukaan-green">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="flex items-center justify-center gap-2">
            <Mic className="w-6 h-6 text-dukaan-saffron" />
            <span className="text-2xl font-extrabold font-sans">
              Dukaan<span className="text-dukaan-saffron">Voice</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-emerald-200 max-w-md mx-auto">
            "Speak Your Business. Manage It Smarter." – Empowering India's neighborhood stores with voice-first intelligence.
          </p>
          <div className="pt-2 text-xs text-emerald-300/80">
            © 2026 DukaanVoice. Built with React, Node.js, SQLite, and Gemini AI.
          </div>
        </div>
      </footer>

    </div>
  );
}
