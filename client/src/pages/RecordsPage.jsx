import React, { useState, useEffect } from 'react';
import { 
  ReceiptIndianRupee, 
  Search, 
  Download, 
  Trash2, 
  Plus, 
  Share2, 
  Users 
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';
import AddTransactionModal from '../components/AddTransactionModal';
import CustomerLedgerModal from '../components/CustomerLedgerModal';

export default function RecordsPage() {
  const { t } = useLanguage();
  const { storeSettings, triggerRefresh, showToast } = useStore();

  const [transactions, setTransactions] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeTab, setActiveTab] = useState('transactions'); // 'transactions' or 'udhaar'

  useEffect(() => {
    loadData();
  }, [search, typeFilter]);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (typeFilter !== 'all') params.append('type', typeFilter);
      if (search.trim()) params.append('search', search.trim());
      params.append('limit', '200');

      const [txRes, custRes] = await Promise.all([
        fetch(`/api/transactions?${params.toString()}`).then(r => r.json()),
        fetch(`/api/customers`).then(r => r.json())
      ]);

      if (txRes.success) setTransactions(txRes.data);
      if (custRes.success) setCustomers(custRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record? Any customer balance or inventory change will be reversed.')) return;

    try {
      const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast('Record deleted and balance adjusted', 'success');
        triggerRefresh();
        loadData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const exportCSV = () => {
    if (transactions.length === 0) return;
    const headers = ['ID', 'Date', 'Type', 'Amount', 'Customer', 'Category', 'Payment Mode', 'Description'];
    const rows = transactions.map(t => [
      t.id,
      t.date,
      t.type,
      t.amount,
      `"${(t.customer_name || '').replace(/"/g, '""')}"`,
      `"${(t.category || '').replace(/"/g, '""')}"`,
      t.payment_mode,
      `"${(t.description || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `DukaanVoice_Records_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const sendWhatsAppReminder = (c) => {
    const storeName = storeSettings.store_name || 'My Store';
    const message = `Hello ${c.name},\nThis is a friendly reminder from ${storeName} regarding your outstanding credit balance of ₹${c.balance}. Please clear it at your convenience. Thank you! 🙏`;
    const cleanPhone = (c.phone || '').replace(/[^0-9]/g, '');
    const waUrl = cleanPhone 
      ? `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank');
  };

  const getTypeBadge = (type) => {
    switch (type) {
      case 'sale':
        return <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">Sale</span>;
      case 'udhaar':
        return <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200">Credit (Udhaar)</span>;
      case 'repayment':
        return <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">Repayment</span>;
      case 'expense':
        return <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">Expense</span>;
      default:
        return <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-800">{type}</span>;
    }
  };

  const customersWithDebt = customers.filter(c => c.balance > 0);
  const totalUdhaar = customersWithDebt.reduce((sum, c) => sum + c.balance, 0);

  return (
    <div className="space-y-6 pb-16">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-dukaan-green font-sans">
            Store Records & Ledger
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Complete history of all sales, operating expenses, and customer credit balances.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 bg-white border border-cream-300 hover:bg-cream-100 text-gray-700 font-bold text-xs sm:text-sm px-3.5 py-2 rounded-xl shadow-2xs transition-colors"
          >
            <Download className="w-4 h-4 text-dukaan-green" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 bg-dukaan-green hover:bg-dukaan-green-dark text-white font-bold text-xs sm:text-sm px-4 py-2 rounded-xl shadow-2xs transition-colors"
          >
            <Plus className="w-4 h-4 text-dukaan-saffron" />
            <span>+ New Record</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-cream-300 pb-2">
        <button
          onClick={() => setActiveTab('transactions')}
          className={`px-4 py-2 rounded-xl font-bold text-xs sm:text-sm transition-all ${
            activeTab === 'transactions'
              ? 'bg-dukaan-green text-white shadow-sm'
              : 'text-gray-600 hover:text-dukaan-green hover:bg-cream-200'
          }`}
        >
          All Transactions ({transactions.length})
        </button>
        <button
          onClick={() => setActiveTab('udhaar')}
          className={`px-4 py-2 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center gap-1.5 ${
            activeTab === 'udhaar'
              ? 'bg-dukaan-green text-white shadow-sm'
              : 'text-gray-600 hover:text-dukaan-green hover:bg-cream-200'
          }`}
        >
          <span>Customer Credit Ledger ({customersWithDebt.length})</span>
          {totalUdhaar > 0 && (
            <span className="text-[10px] bg-rose-500 text-white font-extrabold px-2 py-0.5 rounded-full">
              ₹{totalUdhaar}
            </span>
          )}
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-cream-300 shadow-sm flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-dukaan-muted absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, product, or note..."
            className="w-full bg-cream-50 border border-cream-300 rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
          />
        </div>

        {activeTab === 'transactions' && (
          <div className="w-full sm:w-auto">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full sm:w-48 bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
            >
              <option value="all">All Types</option>
              <option value="sale">Sale</option>
              <option value="udhaar">Credit Given (Udhaar)</option>
              <option value="repayment">Credit Repayment</option>
              <option value="expense">Store Expense</option>
            </select>
          </div>
        )}
      </div>

      {/* Content */}
      {activeTab === 'transactions' ? (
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
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4">Type</th>
                    <th className="py-3.5 px-4">Customer / Party</th>
                    <th className="py-3.5 px-4">Description</th>
                    <th className="py-3.5 px-4">Payment Mode</th>
                    <th className="py-3.5 px-4 text-right">Amount (₹)</th>
                    <th className="py-3.5 px-4 text-center">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-200">
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-cream-50/70 transition-colors">
                      <td className="py-3.5 px-4 text-gray-600 whitespace-nowrap">{tx.date}</td>
                      <td className="py-3.5 px-4 whitespace-nowrap">{getTypeBadge(tx.type)}</td>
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
                          title="Delete record"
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
              <ReceiptIndianRupee className="w-8 h-8 text-dukaan-muted mx-auto" />
              <p className="font-bold">No transactions recorded yet.</p>
              <p>Go to the Voice page and speak to record your first transaction!</p>
            </div>
          )}
        </div>
      ) : (
        /* Customer Credit Tab */
        <div className="bg-white rounded-3xl border border-cream-300 shadow-sm overflow-hidden">
          {customers.length > 0 ? (
            <div className="divide-y divide-cream-200">
              {customers.map((cust) => (
                <div
                  key={cust.id}
                  onClick={() => setSelectedCustomerId(cust.id)}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-cream-50 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3.5">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-extrabold text-sm ${
                      cust.balance > 0 ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {cust.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-gray-900">{cust.name}</h4>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {cust.phone ? `Phone: ${cust.phone}` : 'No phone'} {cust.address ? `• ${cust.address}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3">
                    <div className="text-left sm:text-right">
                      <span className="text-[10px] text-gray-500 block uppercase font-bold">Outstanding Balance</span>
                      <span className={`text-base font-extrabold ${cust.balance > 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                        ₹{cust.balance}
                      </span>
                    </div>

                    {cust.balance > 0 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          sendWhatsAppReminder(cust);
                        }}
                        className="p-2 sm:px-3 sm:py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs transition-colors"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>WhatsApp Reminder</span>
                      </button>
                    )}

                    <span className="text-xs font-bold text-dukaan-green px-2 py-1 bg-cream-100 rounded-lg">
                      View Ledger →
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-16 text-center text-xs text-gray-500 space-y-2">
              <Users className="w-8 h-8 text-dukaan-muted mx-auto" />
              <p className="font-bold">No customer credit accounts yet.</p>
              <p>When you record credit by voice (e.g. "Ramesh took 200 on credit"), customer accounts appear here automatically.</p>
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      {showAddModal && (
        <AddTransactionModal
          isOpen={showAddModal}
          onClose={() => {
            setShowAddModal(false);
            loadData();
          }}
        />
      )}

      {selectedCustomerId && (
        <CustomerLedgerModal
          customerId={selectedCustomerId}
          isOpen={Boolean(selectedCustomerId)}
          onClose={() => {
            setSelectedCustomerId(null);
            loadData();
          }}
        />
      )}

    </div>
  );
}
