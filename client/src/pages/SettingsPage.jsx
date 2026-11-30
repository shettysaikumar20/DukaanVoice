import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  Store, 
  User, 
  Phone, 
  Globe, 
  Volume2, 
  Key, 
  RotateCcw, 
  CheckCircle2, 
  Sparkles, 
  ShieldCheck 
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';

export default function SettingsPage() {
  const { language, setLanguage, voiceFeedbackEnabled, setVoiceFeedbackEnabled, t } = useLanguage();
  const { storeSettings, setStoreSettings, triggerRefresh, showToast } = useStore();

  const [storeName, setStoreName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [hasApiKey, setHasApiKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    if (storeSettings) {
      setStoreName(storeSettings.store_name || '');
      setOwnerName(storeSettings.owner_name || '');
      setPhone(storeSettings.phone || '');
      setHasApiKey(Boolean(storeSettings.hasApiKey));
      setApiKey(storeSettings.gemini_api_key || '');
    }
  }, [storeSettings]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        store_name: storeName,
        owner_name: ownerName,
        phone,
        language,
        voice_feedback: voiceFeedbackEnabled ? 1 : 0
      };

      if (apiKey && !apiKey.includes('••••')) {
        payload.gemini_api_key = apiKey;
      }

      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        showToast('Settings saved successfully!', 'success');
        setStoreSettings(data.data);
        triggerRefresh();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleResetData = async () => {
    if (!window.confirm('Warning: This will reset all transactions, products, and customers to the fresh Indian Kirana sample dataset. Continue?')) {
      return;
    }

    setResetting(true);
    try {
      const res = await fetch('/api/settings/reset', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        showToast('Database reset and sample Kirana data re-seeded!', 'success');
        triggerRefresh();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-dukaan-green font-sans">
          दुकान सेटिंग्स (Store Settings)
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 mt-1">
          दुकान का नाम, पसंदीदा भाषा, वॉइस फ़ीडबैक और AI कॉन्फ़िगरेशन।
        </p>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-6">
        
        {/* Store Profile Card */}
        <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-cream-200 pb-3">
            <Store className="w-5 h-5 text-dukaan-green" />
            <h2 className="text-base font-extrabold text-dukaan-green font-sans">
              दुकान और संचालक की जानकारी (Store Profile)
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                दुकान का नाम (Store Name)
              </label>
              <div className="relative">
                <Store className="w-4 h-4 text-dukaan-muted absolute left-3 top-2.5" />
                <input
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full bg-cream-50 border border-cream-300 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                दुकानदार का नाम (Owner Name)
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-dukaan-muted absolute left-3 top-2.5" />
                <input
                  type="text"
                  required
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="w-full bg-cream-50 border border-cream-300 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                मोबाइल नंबर (Phone)
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-dukaan-muted absolute left-3 top-2.5" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-cream-50 border border-cream-300 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                मुद्रा (Currency)
              </label>
              <input
                type="text"
                disabled
                value="INR (₹ Indian Rupee)"
                className="w-full bg-cream-100 border border-cream-200 rounded-xl px-3 py-2 text-sm text-gray-600 font-semibold cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Language and Audio Feedback Card */}
        <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-cream-200 pb-3">
            <Globe className="w-5 h-5 text-dukaan-saffron" />
            <h2 className="text-base font-extrabold text-dukaan-green font-sans">
              भाषा और वॉइस प्राथमिकता (Language & Audio)
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                पसंदीदा भाषा (Application Language)
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              >
                <option value="hi">हिंदी (Hindi)</option>
                <option value="en">English (India)</option>
                <option value="te">తెలుగు (Telugu)</option>
              </select>
              <p className="text-[11px] text-gray-500 mt-1">
                वॉइस स्पीच रिकॉग्निशन इसी भाषा के अनुसार सेट होगी।
              </p>
            </div>

            <div className="flex items-center justify-between p-3 bg-cream-50 rounded-2xl border border-cream-200">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4 text-dukaan-green" />
                  <span>वॉइस पुष्टि बोलें (Audio Feedback)</span>
                </span>
                <p className="text-[11px] text-gray-500">
                  लेन-देन सेव होने पर बोलकर पुष्टि सुनाएं
                </p>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={voiceFeedbackEnabled}
                  onChange={(e) => setVoiceFeedbackEnabled(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-dukaan-green"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Gemini AI Configuration Card */}
        <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-cream-200 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-dukaan-saffron" />
              <h2 className="text-base font-extrabold text-dukaan-green font-sans">
                Gemini AI इंजन (AI Engine Settings)
              </h2>
            </div>
            <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
              hasApiKey ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            }`}>
              {hasApiKey ? 'Gemini AI Active' : 'Local Kirana Fallback Active'}
            </span>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-700 block">
              Gemini API Key (Optional)
            </label>
            <div className="relative">
              <Key className="w-4 h-4 text-dukaan-muted absolute left-3 top-2.5" />
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIzaSy... (Leave empty to use built-in Kirana rule engine)"
                className="w-full bg-cream-50 border border-cream-300 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30 font-mono"
              />
            </div>
            <p className="text-[11px] text-gray-500 leading-relaxed">
              यदि आप अपनी Google Gemini API Key नहीं डालते हैं, तो DukaanVoice का उच्च परिशुद्धता वाला स्थानीय किराना पार्सर पूरी तरह सक्रिय रहेगा। कोई भी सुविधा बंद नहीं होगी।
            </p>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-2xl bg-dukaan-green hover:bg-dukaan-green-dark text-white font-extrabold text-sm shadow-md hover:shadow-lg transition-all flex items-center gap-2"
          >
            {saving ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-dukaan-saffron" />
            )}
            <span>सेटिंग्स सुरक्षित करें (Save Settings)</span>
          </button>
        </div>

      </form>

      {/* Danger Zone: Reset Sample Data */}
      <div className="mt-8 bg-rose-50/60 rounded-3xl p-6 border border-rose-200 space-y-3">
        <div className="flex items-center gap-2 text-rose-800 font-extrabold text-sm">
          <RotateCcw className="w-4 h-4" />
          <span>डेमो डेटा रीसेट (Reset & Re-seed Demo Store)</span>
        </div>
        <p className="text-xs text-gray-600 leading-relaxed">
          यदि आप जज या परीक्षक हैं और बिल्कुल शुरुआत से नमूना किराना डेटा (रमेश, सुरेश, लक्ष्मी, दूध, चावल, तेल, बिक्री व उधारी) देखना चाहते हैं, तो नीचे दिए गए बटन पर क्लिक करें।
        </p>
        <button
          type="button"
          onClick={handleResetData}
          disabled={resetting}
          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-2xs transition-colors flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{resetting ? 'रीसेट हो रहा है...' : 'नमूना डेटा पुनः लोड करें (Reset to Sample Data)'}</span>
        </button>
      </div>

    </div>
  );
}
