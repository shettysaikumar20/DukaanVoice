import React, { useState } from 'react';
import { X, User, Phone, MapPin, IndianRupee } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';

export default function AddCustomerModal({ isOpen, onClose }) {
  const { t } = useLanguage();
  const { triggerRefresh, showToast } = useStore();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [balance, setBalance] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Customer name is required');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          address: address.trim(),
          balance: parseFloat(balance) || 0
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Customer added successfully!', 'success');
        triggerRefresh();
        onClose();
        setName('');
        setPhone('');
        setAddress('');
        setBalance('');
      } else {
        setError(data.error || 'Failed to add customer');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-cream-200 overflow-hidden animate-in fade-in zoom-in-95">
        
        <div className="bg-dukaan-green px-6 py-4 text-white flex items-center justify-between">
          <h3 className="font-extrabold text-lg font-sans">
            Add New Customer
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">
              Customer Name *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-dukaan-muted absolute left-3 top-2.5" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ramesh Kumar"
                className="w-full bg-cream-50 border border-cream-300 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">
              Mobile Number
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-dukaan-muted absolute left-3 top-2.5" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 9876543210"
                className="w-full bg-cream-50 border border-cream-300 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">
              Address / Area
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-dukaan-muted absolute left-3 top-2.5" />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Street 4, Near Temple"
                className="w-full bg-cream-50 border border-cream-300 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">
              Opening Credit Balance (₹)
            </label>
            <div className="relative">
              <IndianRupee className="w-4 h-4 text-dukaan-muted absolute left-3 top-2.5" />
              <input
                type="number"
                step="any"
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
                placeholder="0"
                className="w-full bg-cream-50 border border-cream-300 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              />
            </div>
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
              {submitting ? 'Saving...' : 'Save Customer'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
