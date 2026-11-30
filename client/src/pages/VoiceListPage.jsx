import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  MicOff, 
  Square, 
  Sparkles, 
  ShoppingBag, 
  CheckCircle2, 
  Circle, 
  Trash2, 
  Plus, 
  Share2, 
  Save, 
  RotateCcw, 
  Users, 
  ReceiptIndianRupee, 
  Volume2, 
  HelpCircle,
  FileText
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { 
  isSpeechRecognitionSupported, 
  requestMicrophoneStream, 
  createAudioVisualizer, 
  createSpeechRecognizer
} from '../services/speech';

export default function VoiceListPage() {
  const { storeSettings, triggerRefresh, showToast } = useStore();
  const { speakText } = useLanguage();

  const [customers, setCustomers] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const [micVolume, setMicVolume] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Extracted List State
  const [items, setItems] = useState([]);
  const [transactionType, setTransactionType] = useState('sale');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [customCustomerName, setCustomCustomerName] = useState('');

  // Audio / Speech refs
  const recognitionRef = useRef(null);
  const audioVisualizerRef = useRef(null);
  const mediaStreamRef = useRef(null);

  // Fetch customers on mount
  useEffect(() => {
    fetch('/api/customers')
      .then(r => r.json())
      .then(data => {
        if (data.success && data.data) {
          setCustomers(data.data);
        }
      })
      .catch(err => console.error('Error fetching customers:', err));
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopListening();
    };
  }, []);

  const startListening = async () => {
    try {
      if (!isSpeechRecognitionSupported()) {
        showToast('Speech recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge, or use sample buttons.', 'info');
        return;
      }

      try {
        const stream = await requestMicrophoneStream();
        mediaStreamRef.current = stream;

        const visualizer = createAudioVisualizer(stream, (vol) => {
          setMicVolume(vol);
        });
        audioVisualizerRef.current = visualizer;
      } catch (permErr) {
        console.warn('AudioContext volume meter notice (continuing with SpeechRecognition):', permErr);
      }

      const recognition = createSpeechRecognizer({
        language: 'en',
        onStart: () => {
          setIsRecording(true);
        },
        onInterimResult: (text) => {
          setTranscript(text);
        },
        onFinalResult: (finalText) => {
          setTranscript(finalText);
        },
        onError: (err) => {
          console.warn('Speech error:', err);
          showToast(err.message || 'Speech recognition notice', 'info');
          setIsRecording(false);
        },
        onEnd: () => {
          setIsRecording(false);
          setMicVolume(0);
        }
      });

      if (!recognition) {
        throw new Error('Speech recognition is not available in this browser.');
      }

      recognitionRef.current = recognition;
      recognition.start();
      setIsRecording(true);
      showToast('Microphone listening... Speak your grocery items list.', 'info');
    } catch (err) {
      console.error('Mic start error:', err);
      showToast(err.message || 'Microphone access denied. You can type or click samples below.', 'error');
      setIsRecording(false);
      setMicVolume(0);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
      recognitionRef.current = null;
    }
    if (audioVisualizerRef.current) {
      audioVisualizerRef.current.stop();
      audioVisualizerRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(t => t.stop());
      mediaStreamRef.current = null;
    }
    setIsRecording(false);
    setMicVolume(0);
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopListening();
      if (transcript && transcript.trim()) {
        handleProcessList(transcript.trim());
      }
    } else {
      startListening();
    }
  };

  // Process spoken transcript into structured list
  const handleProcessList = async (textToProcess = transcript) => {
    const text = textToProcess.trim();
    if (!text) {
      showToast('Please speak or type a list of items first.', 'error');
      return;
    }

    stopListening();
    setIsProcessing(true);

    try {
      const res = await fetch('/api/ai/parse-list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language: 'en' })
      });
      const data = await res.json();

      if (data.success && data.data) {
        const parsed = data.data;
        setItems(parsed.items || []);
        setTransactionType(parsed.type || 'sale');
        if (parsed.customer_id) {
          setSelectedCustomerId(parsed.customer_id);
        } else if (parsed.customer_name) {
          setCustomCustomerName(parsed.customer_name);
        }

        const count = parsed.items?.length || 0;
        const total = parsed.totalAmount || 0;
        showToast(`Parsed ${count} items! Total bill is ₹${total}.`, 'success');
        speakText(`Understood ${count} items. Total is ${total} rupees.`, 'en-IN');
      } else {
        throw new Error(data.error || 'Failed to parse list');
      }
    } catch (err) {
      console.error('List parse error:', err);
      showToast('Error parsing list: ' + err.message, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  // Toggle item packed/checked
  const toggleItemCheck = (id) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
  };

  // Update item fields inline
  const updateItemField = (id, field, value) => {
    setItems(prev => prev.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        if (field === 'price') {
          updated.price = parseFloat(value) || 0;
        }
        return updated;
      }
      return item;
    }));
  };

  // Delete item
  const deleteItem = (id) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  // Add manual row
  const addManualItem = () => {
    const nextId = items.length > 0 ? Math.max(...items.map(i => i.id)) + 1 : 1;
    setItems(prev => [
      ...prev,
      { id: nextId, name: '', quantity: '1', unit: 'unit', price: 0, checked: false }
    ]);
  };

  // Calculate totals
  const totalBillAmount = items.reduce((sum, item) => sum + (parseFloat(item.price) || 0), 0);
  const packedCount = items.filter(i => i.checked).length;

  // Save list as transaction
  const handleSaveTransaction = async (overrideType = transactionType) => {
    if (items.length === 0) {
      showToast('Cannot save empty list. Please add items.', 'error');
      return;
    }

    let customerName = customCustomerName;
    let customerId = selectedCustomerId ? Number(selectedCustomerId) : null;

    if (customerId) {
      const match = customers.find(c => c.id === customerId);
      if (match) customerName = match.name;
    }

    if (overrideType === 'udhaar' && !customerName) {
      showToast('Please select or specify customer name for credit/udhaar list.', 'error');
      return;
    }

    const itemNames = items.map(i => `${i.name} (${i.quantity})`).join(', ');
    const desc = `List Order (${items.length} items): ${itemNames}`;

    const txPayload = {
      type: overrideType,
      amount: totalBillAmount,
      customer_id: customerId,
      customer_name: customerName || (overrideType === 'sale' ? 'Walk-in Cash' : null),
      category: 'Grocery List',
      payment_mode: overrideType === 'udhaar' ? 'credit' : 'cash',
      description: desc,
      voice_text: transcript,
      items: items.map(i => ({
        name: i.name,
        quantity: i.quantity,
        unit: i.unit,
        price: i.price,
        product_id: i.product_id || null
      }))
    };

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(txPayload)
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Successfully saved ₹${totalBillAmount} ${overrideType === 'udhaar' ? 'credit order' : 'cash sale'}!`, 'success');
        speakText(`Bill of ${totalBillAmount} rupees recorded successfully.`, 'en-IN');
        triggerRefresh();
        // Clear current list
        setItems([]);
        setTranscript('');
        setCustomCustomerName('');
        setSelectedCustomerId('');
      } else {
        showToast(data.error || 'Failed to save transaction', 'error');
      }
    } catch (e) {
      showToast('Error saving transaction: ' + e.message, 'error');
    }
  };

  // Share WhatsApp receipt
  const handleShareWhatsApp = () => {
    if (items.length === 0) {
      showToast('No items to share in WhatsApp bill.', 'error');
      return;
    }

    let custText = customCustomerName;
    if (selectedCustomerId) {
      const match = customers.find(c => c.id === Number(selectedCustomerId));
      if (match) custText = match.name;
    }

    const lines = [
      `🧾 *Bill from ${storeSettings.store_name}*`,
      `📅 Date: ${new Date().toLocaleDateString('en-IN')}`,
      custText ? `👤 Customer: ${custText}` : null,
      `💳 Type: ${transactionType === 'udhaar' ? 'Credit (Udhaar)' : 'Cash Sale'}`,
      `----------------------------`,
      ...items.map((it, idx) => `${idx + 1}. *${it.name}* (${it.quantity}) - ₹${it.price}`),
      `----------------------------`,
      `*Grand Total: ₹${totalBillAmount}*`,
      `Thank you for shopping with us!`
    ].filter(Boolean).join('\n');

    const url = `https://wa.me/?text=${encodeURIComponent(lines)}`;
    window.open(url, '_blank');
  };

  // Sample lists for testing
  const trySample = (sampleText) => {
    setTranscript(sampleText);
    handleProcessList(sampleText);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-dukaan-green-dark via-dukaan-green to-dukaan-green-light rounded-3xl p-6 sm:p-8 text-white shadow-dukaan">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-extrabold uppercase tracking-wider bg-dukaan-saffron text-white px-2.5 py-0.5 rounded-full">
                Multi-Item Voice Billing
              </span>
              <span className="text-xs text-emerald-200">
                {items.length} items on current bill
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-sans">
              Voice Smart List & Billing
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 mt-1 max-w-xl">
              Speak a full list of grocery items. The AI transcribes your words in real time, extracts items, quantities, and prices, and calculates the total bill.
            </p>
          </div>

          <div className="text-right bg-white/10 backdrop-blur-xs border border-white/20 p-4 rounded-2xl shrink-0">
            <span className="text-[11px] uppercase font-bold text-emerald-200 block">Total Bill</span>
            <span className="text-3xl font-black font-sans text-white">₹{totalBillAmount}</span>
            <span className="text-[11px] text-emerald-100 block mt-0.5">{items.length} items ({packedCount} packed)</span>
          </div>
        </div>
      </div>

      {/* Voice Dictation & Transcription Card */}
      <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-sm space-y-5">
        
        <div className="flex flex-col sm:flex-row items-center gap-6">
          
          {/* Big Interactive Mic Button */}
          <div className="relative shrink-0">
            {isRecording && (
              <div 
                className="absolute inset-0 rounded-full bg-dukaan-saffron animate-ping opacity-30"
                style={{ transform: `scale(${1 + micVolume / 75})` }}
              />
            )}
            <button
              onClick={toggleRecording}
              className={`relative z-10 w-24 h-24 rounded-full flex flex-col items-center justify-center transition-all shadow-xl active:scale-95 ${
                isRecording
                  ? 'bg-red-500 hover:bg-red-600 text-white ring-4 ring-red-200'
                  : 'bg-dukaan-green hover:bg-dukaan-green-dark text-white ring-4 ring-emerald-100'
              }`}
            >
              {isRecording ? (
                <>
                  <Square className="w-8 h-8 fill-current" />
                  <span className="text-[10px] font-black uppercase mt-1">Stop</span>
                </>
              ) : (
                <>
                  <Mic className="w-8 h-8 animate-pulse" />
                  <span className="text-[10px] font-black uppercase mt-1">Speak List</span>
                </>
              )}
            </button>
          </div>

          {/* Transcript Box */}
          <div className="flex-1 w-full space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-gray-700 flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-gray-300'}`} />
                {isRecording ? 'Listening and transcribing live...' : 'Live Speech Transcription'}
              </span>
              {isRecording && (
                <span className="font-mono text-dukaan-saffron font-bold text-[11px]">
                  Mic Volume: {micVolume}%
                </span>
              )}
            </div>

            <textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder='Speak or type items e.g.: "2 packets milk 60 rupees, 5 kg rice 300 rupees, 1 kg sugar 45 rupees, 2 bottles oil 280 rupees"'
              rows={3}
              className="w-full text-sm p-3.5 bg-cream-50 border border-cream-300 rounded-2xl focus:ring-2 focus:ring-dukaan-green focus:bg-white outline-none font-sans transition-all leading-relaxed"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <Sparkles className="w-3.5 h-3.5 text-dukaan-saffron" />
                <span>AI understands items, counts, and prices automatically.</span>
              </div>

              <div className="flex items-center gap-2">
                {transcript && (
                  <button
                    onClick={() => { setTranscript(''); setItems([]); }}
                    className="text-xs font-bold text-gray-500 hover:text-red-600 px-2.5 py-1.5 rounded-lg transition-all"
                  >
                    Clear
                  </button>
                )}
                <button
                  onClick={() => handleProcessList()}
                  disabled={isProcessing || !transcript.trim()}
                  className="bg-dukaan-saffron hover:bg-dukaan-saffron-hover disabled:bg-gray-300 text-white text-xs font-extrabold px-4 py-2 rounded-xl shadow-xs transition-all flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isProcessing ? 'Understanding List...' : 'Extract & Understand List'}</span>
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Quick Sample Voice Buttons */}
        <div className="pt-3 border-t border-cream-200">
          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-2">
            Try Sample Voice Commands:
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => trySample("2 packets milk 60 rupees, 5 kg rice 300 rupees, 1 kg sugar 45 rupees, 2 bottles oil 280 rupees")}
              className="text-xs bg-cream-100 hover:bg-cream-200 text-gray-700 px-3 py-1.5 rounded-xl border border-cream-300 transition-all font-medium text-left"
            >
              🥛 "2 packets milk 60, 5 kg rice 300, 1 kg sugar 45, 2 oil 280"
            </button>
            <button
              onClick={() => trySample("Rice 2 kg 120, sugar 1 kg 50, oil 1 bottle 140, biscuits 5 packets 100 to Suresh on udhaar")}
              className="text-xs bg-cream-100 hover:bg-cream-200 text-gray-700 px-3 py-1.5 rounded-xl border border-cream-300 transition-all font-medium text-left"
            >
              📒 "Rice 2kg 120, sugar 50, oil 140, biscuits 100 to Suresh on udhaar"
            </button>
            <button
              onClick={() => trySample("Wheat flour 5 kg 210, toor dal 1 kg 130, salt 1 packet 25")}
              className="text-xs bg-cream-100 hover:bg-cream-200 text-gray-700 px-3 py-1.5 rounded-xl border border-cream-300 transition-all font-medium text-left"
            >
              🌾 "Wheat flour 5kg 210, toor dal 1kg 130, salt 25"
            </button>
          </div>
        </div>

      </div>

      {/* Extracted Interactive Smart List */}
      <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-sm space-y-5">
        
        {/* Top Controls: Customer & Type */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-cream-200 pb-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-dukaan-green" />
            <h2 className="text-lg font-extrabold text-dukaan-green font-sans">
              Itemized Grocery Order ({items.length} items)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Payment / Transaction Type */}
            <div className="flex items-center bg-cream-100 p-1 rounded-xl border border-cream-300">
              <button
                type="button"
                onClick={() => setTransactionType('sale')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  transactionType === 'sale'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Cash Sale
              </button>
              <button
                type="button"
                onClick={() => setTransactionType('udhaar')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  transactionType === 'udhaar'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Credit (Udhaar)
              </button>
            </div>

            {/* Customer Selector */}
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-gray-400" />
              <select
                value={selectedCustomerId}
                onChange={(e) => {
                  setSelectedCustomerId(e.target.value);
                  if (e.target.value) setCustomCustomerName('');
                }}
                className="text-xs bg-cream-50 border border-cream-300 rounded-xl px-2.5 py-1.5 font-medium outline-none focus:ring-1 focus:ring-dukaan-green"
              >
                <option value="">Walk-in Customer</option>
                {(customers || []).map(c => (
                  <option key={c.id} value={c.id}>{c.name} (₹{c.balance})</option>
                ))}
              </select>
              {!selectedCustomerId && customCustomerName && (
                <span className="text-xs font-bold bg-amber-100 text-amber-800 px-2 py-1 rounded-lg">
                  {customCustomerName}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Item Rows Table */}
        {items.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-cream-300 rounded-2xl">
            <ShoppingBag className="w-12 h-12 text-cream-400 mx-auto mb-3" />
            <p className="text-sm font-bold text-gray-600">No items in the list yet.</p>
            <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
              Tap the Speak List button above and speak your customer's items, or click below to add an item manually.
            </p>
            <button
              onClick={addManualItem}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold bg-cream-100 hover:bg-cream-200 text-dukaan-green px-4 py-2 rounded-xl border border-cream-300 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Item Manually</span>
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {items.map((item, index) => (
              <div 
                key={item.id}
                className={`flex items-center gap-3 p-3 rounded-2xl border transition-all ${
                  item.checked 
                    ? 'bg-cream-50 border-cream-200 opacity-60' 
                    : 'bg-white border-cream-300 shadow-2xs hover:border-emerald-300'
                }`}
              >
                {/* Packing Checkbox */}
                <button
                  type="button"
                  onClick={() => toggleItemCheck(item.id)}
                  title="Check off as packed from shelf"
                  className="text-gray-400 hover:text-dukaan-green transition-all shrink-0"
                >
                  {item.checked ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-100" />
                  ) : (
                    <Circle className="w-5 h-5" />
                  )}
                </button>

                {/* Index badge */}
                <span className="text-xs font-bold text-gray-400 w-5 text-center shrink-0">
                  {index + 1}.
                </span>

                {/* Item Name Input */}
                <input
                  type="text"
                  value={item.name}
                  onChange={(e) => updateItemField(item.id, 'name', e.target.value)}
                  placeholder="Item Name"
                  className={`flex-1 text-sm font-bold bg-transparent outline-none ${item.checked ? 'line-through text-gray-500' : 'text-gray-800'}`}
                />

                {/* Quantity & Unit Input */}
                <input
                  type="text"
                  value={item.quantity}
                  onChange={(e) => updateItemField(item.id, 'quantity', e.target.value)}
                  placeholder="Qty (e.g. 2 kg)"
                  className="w-24 text-xs font-semibold bg-cream-50 px-2.5 py-1.5 rounded-lg border border-cream-300 text-gray-700 outline-none text-center"
                />

                {/* Price (₹) Input */}
                <div className="flex items-center bg-cream-50 px-2.5 py-1.5 rounded-lg border border-cream-300 w-28 shrink-0">
                  <span className="text-xs font-bold text-gray-400 mr-1">₹</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={item.price}
                    onChange={(e) => updateItemField(item.id, 'price', e.target.value)}
                    placeholder="0"
                    className="w-full text-xs font-black text-gray-800 bg-transparent outline-none font-mono"
                  />
                </div>

                {/* Delete button */}
                <button
                  type="button"
                  onClick={() => deleteItem(item.id)}
                  className="text-gray-400 hover:text-red-500 p-1.5 transition-all shrink-0"
                  title="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            {/* Add Item Row Button */}
            <div className="pt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={addManualItem}
                className="text-xs font-bold text-dukaan-green hover:text-dukaan-green-dark flex items-center gap-1.5 px-3 py-2 rounded-xl hover:bg-cream-100 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Add Another Item</span>
              </button>

              <span className="text-xs text-gray-500 font-medium">
                {packedCount} of {items.length} items checked/packed
              </span>
            </div>
          </div>
        )}

        {/* Action Buttons Toolbar */}
        {items.length > 0 && (
          <div className="pt-4 border-t border-cream-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            
            <button
              onClick={() => { setItems([]); setTranscript(''); }}
              className="text-xs font-bold text-gray-500 hover:text-red-600 px-3 py-2 rounded-xl transition-all flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset List</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleShareWhatsApp}
                className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold px-3.5 py-2.5 rounded-xl shadow-xs transition-all flex items-center gap-1.5"
                title="Send itemized grocery receipt on WhatsApp"
              >
                <Share2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Share WhatsApp Bill</span>
              </button>

              {transactionType === 'udhaar' ? (
                <button
                  onClick={() => handleSaveTransaction('udhaar')}
                  className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold px-5 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>Save as Credit (Udhaar) ₹{totalBillAmount}</span>
                </button>
              ) : (
                <button
                  onClick={() => handleSaveTransaction('sale')}
                  className="bg-dukaan-green hover:bg-dukaan-green-dark text-white text-xs font-extrabold px-5 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>Save as Cash Sale ₹{totalBillAmount}</span>
                </button>
              )}
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
