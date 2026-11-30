import React, { useState, useEffect } from 'react';
import { 
  ReceiptIndianRupee, 
  Search, 
  Filter, 
  Download, 
  Trash2, 
  Plus, 
  Calendar, 
  User, 
  ArrowUpRight, 
  ArrowDownLeft, 
  AlertCircle 
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';
import AddTransactionModal from '../components/AddTransactionModal';

export default function TransactionsPage() {
  const { t } = useLanguage();
  const { triggerRefresh, showToast } = useStore();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    loadTransactions();
  }, [search, typeFilter, startDate, endDate]);

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (typeFilter !== 'all') params.append('type', typeFilter);
      if (search.trim()) params.append('search', search.trim());
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      params.append('limit', '100');

      const res = await fetch(`/api/transactions?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setTransactions(data.data);
        setTotalCount(data.total || data.data.length);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this transaction? Any customer balance or inventory effects will be reversed.')) {
      return;
    }

    try {
      const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast(t('delete_success'), 'success');
        triggerRefresh();
        loadTransactions();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const exportCSV = () => {
    if (transactions.length === 0) return;
    const headers = ['ID', 'Date', 'Type', 'Amount', 'Customer', 'Category', 'Payment Mode', 'Description', 'Voice Transcript'];
    const rows = transactions.map(t => [
      t.id,
      t.date,
      t.type,
      t.amount,
      `"${(t.customer_name || '').replace(/"/g, '""')}"`,
      `"${(t.category || '').replace(/"/g, '""')}"`,
      t.payment_mode,
      `"${(t.description || '').replace(/"/g, '""')}"`,
      `"${(t.voice_text || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `DukaanVoice_Transactions_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getTypeBadge = (type) => {
    switch (type) {
      case 'sale':
        return <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">बिक्री (Sale)</span>;
      case 'udhaar':
        return <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200">उधार (Udhaar)</span>;
      case 'repayment':
        return <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">वापसी (Repayment)</span>;
      case 'expense':
        return <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">खर्च (Expense)</span>;
      case 'purchase':
        return <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200">खरीद (Stock)</span>;
      default:
        return <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-800">लेन-देन</span>;
    }
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-dukaan-green font-sans">
            दुकान खाता बही (Transactions Ledger)
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            कुल {totalCount} लेन-देन दर्ज हैं (All genuine SQLite records).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 bg-white border border-cream-300 hover:bg-cream-100 text-gray-700 font-bold text-xs sm:text-sm px-3.5 py-2 rounded-xl shadow-2xs transition-colors"
            title="Download CSV"
          >
            <Download className="w-4 h-4 text-dukaan-green" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 bg-dukaan-green hover:bg-dukaan-green-dark text-white font-bold text-xs sm:text-sm px-4 py-2 rounded-xl shadow-2xs transition-colors"
          >
            <Plus className="w-4 h-4 text-dukaan-saffron" />
            <span>नया लेन-देन</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-cream-300 shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-dukaan-muted absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="खोजें (ग्राहक, सामान, विवरण)..."
              className="w-full bg-cream-50 border border-cream-300 rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
            />
          </div>

          {/* Type Filter */}
          <div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
            >
              <option value="all">सभी प्रकार (All Types)</option>
              <option value="sale">{t('type_sale')}</option>
              <option value="udhaar">{t('type_udhaar')}</option>
              <option value="repayment">{t('type_repayment')}</option>
              <option value="expense">{t('type_expense')}</option>
              <option value="purchase">{t('type_purchase')}</option>
            </select>
          </div>

          {/* Start Date */}
          <div>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              placeholder="Start Date"
            />
          </div>

          {/* End Date */}
          <div>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              placeholder="End Date"
            />
          </div>

        </div>
      </div>

      {/* Transactions Table / List */}
      <div className="bg-white rounded-3xl border border-cream-300 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 flex justify-center">
            <div className="w-8 h-8 border-3 border-dukaan-green border-t-transparent rounded-full animate-spin" />
          </div>
        ) : transactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="bg-cream-100 text-dukaan-green border-b border-cream-300 font-extrabold">
                  <th className="py-3.5 px-4">तारीख (Date)</th>
                  <th className="py-3.5 px-4">प्रकार (Type)</th>
                  <th className="py-3.5 px-4">ग्राहक / पार्टी (Party)</th>
                  <th className="py-3.5 px-4">विवरण (Description)</th>
                  <th className="py-3.5 px-4">माध्यम (Mode)</th>
                  <th className="py-3.5 px-4 text-right">रकम (Amount ₹)</th>
                  <th className="py-3.5 px-4 text-center">कार्रवाई</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-cream-50/70 transition-colors">
                    <td className="py-3.5 px-4 text-gray-600 whitespace-nowrap">
                      {tx.date}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {getTypeBadge(tx.type)}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-gray-800 whitespace-nowrap">
                      {tx.customer_name || 'Walk-in Cash'}
                    </td>
                    <td className="py-3.5 px-4 text-gray-700 max-w-xs truncate">
                      {tx.description || tx.voice_text || '-'}
                    </td>
                    <td className="py-3.5 px-4 uppercase text-[11px] font-bold text-gray-500 whitespace-nowrap">
                      {tx.payment_mode}
                    </td>
                    <td className="py-3.5 px-4 text-right font-extrabold whitespace-nowrap">
                      <span className={
                        tx.type === 'sale' || tx.type === 'repayment' ? 'text-emerald-700 font-bold' : tx.type === 'udhaar' ? 'text-rose-700 font-bold' : 'text-gray-900'
                      }>
                        ₹{tx.amount}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <button
                        onClick={() => handleDelete(tx.id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        title="Delete transaction"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 text-center text-xs text-gray-500 space-y-2">
            <AlertCircle className="w-8 h-8 text-dukaan-muted mx-auto" />
            <p>कोई लेन-देन नहीं मिला। अपनी आवाज से पहला हिसाब दर्ज करें।</p>
          </div>
        )}
      </div>

      {showAddModal && (
        <AddTransactionModal
          isOpen={showAddModal}
          onClose={() => {
            setShowAddModal(false);
            loadTransactions();
          }}
        />
      )}

    </div>
  );
}
