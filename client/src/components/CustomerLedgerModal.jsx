import React, { useState, useEffect } from 'react';
import { 
  X, 
  Phone, 
  MapPin, 
  Calendar, 
  Plus, 
  Share2, 
  ArrowDownLeft, 
  ArrowUpRight 
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';

export default function CustomerLedgerModal({ customerId, isOpen, onClose }) {
  const { t } = useLanguage();
  const { storeSettings, triggerRefresh, showToast } = useStore();

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('cash');
  const [paymentNote, setPaymentNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && customerId) {
      loadLedger();
    }
  }, [isOpen, customerId]);

  const loadLedger = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/customers/${customerId}`);
      const data = await res.json();
      if (data.success) {
        setCustomer(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleRecordRepayment = async (e) => {
    e.preventDefault();
    if (!paymentAmount || Number(paymentAmount) <= 0) return;

    setSubmitting(true);
    try {
      const res = await fetch(`/api/customers/${customerId}/payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: parseFloat(paymentAmount),
          payment_mode: paymentMode,
          description: paymentNote || `${customer.name} credit repayment`
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Repayment recorded successfully!', 'success');
        setShowPaymentForm(false);
        setPaymentAmount('');
        triggerRefresh();
        loadLedger();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const sendWhatsAppReminder = () => {
    if (!customer) return;
    const storeName = storeSettings.store_name || 'My Store';
    const message = `Hello ${customer.name},\nThis is a friendly reminder from ${storeName} regarding your outstanding credit balance of ₹${customer.balance}. Please clear it at your earliest convenience. Thank you! 🙏`;
    const cleanPhone = (customer.phone || '').replace(/[^0-9]/g, '');
    const waUrl = cleanPhone 
      ? `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-cream-200 overflow-hidden">
        
        {/* Header */}
        <div className="bg-dukaan-green px-6 py-4 text-white flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-lg sm:text-xl font-sans">
              {customer?.name || 'Customer Ledger'}
            </h3>
            <p className="text-xs text-emerald-100 flex items-center gap-2 mt-0.5">
              {customer?.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="w-3 h-3 text-dukaan-saffron" />
                  {customer.phone}
                </span>
              )}
              {customer?.address && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-dukaan-saffron" />
                  {customer.address}
                </span>
              )}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          
          {loading ? (
            <div className="py-12 flex justify-center">
              <div className="w-8 h-8 border-3 border-dukaan-green border-t-transparent rounded-full animate-spin" />
            </div>
          ) : customer ? (
            <>
              {/* Balance & Actions */}
              <div className="bg-cream-50 p-4 sm:p-5 rounded-2xl border border-cream-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold text-gray-500 uppercase">
                    Outstanding Credit Balance
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className={`text-3xl font-extrabold ${customer.balance > 0 ? 'text-red-600' : 'text-emerald-700'}`}>
                      ₹{customer.balance}
                    </span>
                    <span className="text-xs text-gray-500">
                      {customer.balance > 0 ? 'Due' : 'Cleared'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  {customer.balance > 0 && (
                    <button
                      onClick={sendWhatsAppReminder}
                      className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl shadow-2xs transition-colors"
                      title="Send WhatsApp Reminder"
                    >
                      <Share2 className="w-4 h-4" />
                      <span>WhatsApp Reminder</span>
                    </button>
                  )}

                  <button
                    onClick={() => setShowPaymentForm(!showPaymentForm)}
                    className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-dukaan-green hover:bg-dukaan-green-dark text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-2xs transition-colors"
                  >
                    <Plus className="w-4 h-4 text-dukaan-saffron" />
                    <span>Record Repayment</span>
                  </button>
                </div>
              </div>

              {/* Record Payment Form */}
              {showPaymentForm && (
                <form onSubmit={handleRecordRepayment} className="bg-emerald-50/70 border border-emerald-200 p-4 rounded-2xl space-y-3 animate-in fade-in">
                  <h4 className="text-xs font-bold text-emerald-900 uppercase">
                    Record Customer Repayment
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-gray-700 block mb-1">
                        Amount (₹) *
                      </label>
                      <input
                        type="number"
                        step="any"
                        required
                        value={paymentAmount}
                        onChange={(e) => setPaymentAmount(e.target.value)}
                        placeholder="e.g. 200"
                        className="w-full bg-white border border-cream-300 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-gray-700 block mb-1">
                        Payment Mode
                      </label>
                      <select
                        value={paymentMode}
                        onChange={(e) => setPaymentMode(e.target.value)}
                        className="w-full bg-white border border-cream-300 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                      >
                        <option value="cash">Cash</option>
                        <option value="upi">UPI / Online</option>
                        <option value="bank">Bank Transfer</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-gray-700 block mb-1">
                        Note / Description
                      </label>
                      <input
                        type="text"
                        value={paymentNote}
                        onChange={(e) => setPaymentNote(e.target.value)}
                        placeholder="Optional note"
                        className="w-full bg-white border border-cream-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowPaymentForm(false)}
                      className="px-3 py-1.5 rounded-lg border border-cream-300 text-xs font-semibold text-gray-600 hover:bg-cream-100"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs"
                    >
                      {submitting ? 'Recording...' : 'Confirm Repayment'}
                    </button>
                  </div>
                </form>
              )}

              {/* Ledger History List */}
              <div>
                <h4 className="text-xs font-bold text-gray-700 uppercase mb-2.5">
                  Transaction Ledger History
                </h4>
                {customer.ledger && customer.ledger.length > 0 ? (
                  <div className="divide-y divide-cream-200 border border-cream-200 rounded-2xl overflow-hidden bg-white">
                    {customer.ledger.map((item) => (
                      <div key={item.id} className="p-3.5 sm:p-4 flex items-center justify-between hover:bg-cream-50/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            item.type === 'udhaar' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                          }`}>
                            {item.type === 'udhaar' ? (
                              <ArrowUpRight className="w-4 h-4" />
                            ) : (
                              <ArrowDownLeft className="w-4 h-4" />
                            )}
                          </div>
                          <div>
                            <p className="text-xs sm:text-sm font-bold text-gray-800">
                              {item.description || (item.type === 'udhaar' ? 'Credit Purchase' : 'Repayment Received')}
                            </p>
                            <p className="text-[11px] text-gray-500 flex items-center gap-2 mt-0.5">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {item.date}
                              </span>
                              <span className="uppercase text-[9px] font-bold bg-cream-200 px-1.5 py-0.5 rounded">
                                {item.payment_mode}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className={`text-sm sm:text-base font-extrabold ${
                            item.type === 'udhaar' ? 'text-red-600' : 'text-emerald-700'
                          }`}>
                            {item.type === 'udhaar' ? `+ ₹${item.amount}` : `- ₹${item.amount}`}
                          </span>
                          <p className="text-[10px] text-gray-500 font-medium">
                            {item.type === 'udhaar' ? 'Credit' : 'Repayment'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center bg-cream-50 rounded-2xl border border-cream-200 text-gray-500 text-xs">
                    No transactions recorded for this customer yet.
                  </div>
                )}
              </div>
            </>
          ) : null}

        </div>

      </div>
    </div>
  );
}
