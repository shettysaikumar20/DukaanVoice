import React, { useState } from 'react';
import { X, ReceiptIndianRupee, IndianRupee, User } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';

export default function AddTransactionModal({ isOpen, onClose }) {
  const { t } = useLanguage();
  const { triggerRefresh, showToast } = useStore();

  const [type, setType] = useState('sale');
  const [amount, setAmount] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [category, setCategory] = useState('Groceries');
  const [paymentMode, setPaymentMode] = useState('cash');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) {
      setError('A valid positive amount is required.');
      return;
    }
    if ((type === 'udhaar' || type === 'repayment') && !customerName.trim()) {
      setError('Customer name is required for credit transactions.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          amount: parseFloat(amount),
          customer_name: customerName.trim() || null,
          category,
          payment_mode: type === 'udhaar' ? 'credit' : paymentMode,
          description: description.trim() || `${type.toUpperCase()} transaction`,
          date
        })
      });

      const data = await res.json();
      if (data.success) {
        showToast('Transaction recorded successfully!', 'success');
        triggerRefresh();
        onClose();
      } else {
        setError(data.error || 'Failed to add transaction');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-cream-200 overflow-hidden animate-in fade-in zoom-in-95">
        
        <div className="bg-dukaan-green px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ReceiptIndianRupee className="w-5 h-5 text-dukaan-saffron" />
            <h3 className="font-extrabold text-lg font-sans">
              Manual Transaction Entry
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Transaction Type *
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              >
                <option value="sale">Sale</option>
                <option value="udhaar">Credit Given (Udhaar)</option>
                <option value="repayment">Credit Repayment</option>
                <option value="expense">Store Expense</option>
                <option value="purchase">Inventory Purchase</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Amount (₹) *
              </label>
              <div className="relative">
                <IndianRupee className="w-4 h-4 text-dukaan-muted absolute left-3 top-2.5" />
                <input
                  type="number"
                  step="any"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. 500"
                  className="w-full bg-cream-50 border border-cream-300 rounded-xl pl-9 pr-3 py-2 text-sm font-bold text-dukaan-green focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">
              Customer Name {type === 'udhaar' || type === 'repayment' ? '*' : '(Optional)'}
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-dukaan-muted absolute left-3 top-2.5" />
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Ramesh Kumar"
                className="w-full bg-cream-50 border border-cream-300 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Payment Mode
              </label>
              <select
                value={paymentMode}
                disabled={type === 'udhaar'}
                onChange={(e) => setPaymentMode(e.target.value)}
                className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              >
                <option value="cash">Cash</option>
                <option value="upi">UPI / Online</option>
                <option value="credit">Credit (Udhaar)</option>
                <option value="bank">Bank Transfer</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">
              Description / Notes
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. 2 packets milk, groceries..."
              className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
            />
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-cream-300 text-gray-600 font-semibold text-sm hover:bg-cream-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 rounded-xl bg-dukaan-green hover:bg-dukaan-green-dark text-white font-bold text-sm shadow-md"
            >
              {submitting ? 'Saving...' : 'Save Transaction'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
