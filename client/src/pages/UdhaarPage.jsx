import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  Share2, 
  Phone, 
  MapPin, 
  ReceiptIndianRupee, 
  ArrowUpDown, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';
import CustomerLedgerModal from '../components/CustomerLedgerModal';
import AddCustomerModal from '../components/AddCustomerModal';

export default function UdhaarPage() {
  const { t } = useLanguage();
  const { storeSettings, triggerRefresh } = useStore();

  const [customers, setCustomers] = useState([]);
  const [summary, setSummary] = useState({ totalCustomers: 0, totalOutstanding: 0, customersWithUdhaarCount: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterPendingOnly, setFilterPendingOnly] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);

  useEffect(() => {
    loadCustomers();
  }, [search]);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      params.append('sortBy', 'balance');
      params.append('order', 'desc');

      const res = await fetch(`/api/customers?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setCustomers(data.data);
        setSummary(data.summary);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const displayedCustomers = filterPendingOnly
    ? customers.filter(c => c.balance > 0)
    : customers;

  const sendWhatsAppReminder = (c, e) => {
    e.stopPropagation();
    const storeName = storeSettings.store_name || 'Shree Ganesh Kirana Store';
    const message = `नमस्ते ${c.name} जी,\n${storeName} से आपका कुल उधार ₹${c.balance} बकाया है। कृपया समय मिलने पर हिसाब चुकता कर दें। धन्यवाद! 🙏`;
    const cleanPhone = (c.phone || '').replace(/[^0-9]/g, '');
    const waUrl = cleanPhone 
      ? `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank');
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-dukaan-green font-sans">
            ग्राहक उधार खाता (Udhaar & Customers)
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            ग्राहकों की उधारी ट्रैक करें, नया उधार जोड़ें, और WhatsApp पर तकाजा भेजें।
          </p>
        </div>

        <button
          onClick={() => setShowAddCustomerModal(true)}
          className="flex items-center gap-1.5 bg-dukaan-green hover:bg-dukaan-green-dark text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-2xs transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 text-dukaan-saffron" />
          <span>{t('add_customer')}</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-cream-300 shadow-sm">
          <span className="text-xs font-bold text-gray-500 uppercase">
            बाजार में कुल उधार (Total Outstanding)
          </span>
          <p className="text-2xl sm:text-3xl font-extrabold text-rose-600 mt-1">
            ₹{summary.totalOutstanding}
          </p>
          <p className="text-[11px] text-gray-500 mt-1">
            {summary.customersWithUdhaarCount} ग्राहकों पर बकाया है
          </p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-cream-300 shadow-sm">
          <span className="text-xs font-bold text-gray-500 uppercase">
            कुल दर्ज ग्राहक (Registered Customers)
          </span>
          <p className="text-2xl sm:text-3xl font-extrabold text-dukaan-green mt-1">
            {summary.totalCustomers}
          </p>
          <p className="text-[11px] text-gray-500 mt-1">
            दुकान की संपर्क सूची
          </p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-cream-300 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-gray-500 uppercase">
              उधार फिल्टर (Filter)
            </span>
            <p className="text-xs text-gray-600 mt-1">
              केवल बकाया वाले ग्राहक देखें
            </p>
          </div>
          <button
            onClick={() => setFilterPendingOnly(!filterPendingOnly)}
            className={`mt-2 py-2 px-3 rounded-xl font-bold text-xs transition-colors border ${
              filterPendingOnly 
                ? 'bg-rose-100 text-rose-800 border-rose-300' 
                : 'bg-cream-100 text-gray-700 border-cream-300 hover:bg-cream-200'
            }`}
          >
            {filterPendingOnly ? '✓ केवल बाकी उधार दिखा रहे हैं' : 'सभी ग्राहक दिखाएं'}
          </button>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-dukaan-muted absolute left-3 top-3" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ग्राहक का नाम, फोन या पता खोजें..."
          className="w-full bg-white border border-cream-300 rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30 shadow-2xs"
        />
      </div>

      {/* Customers List */}
      <div className="bg-white rounded-3xl border border-cream-300 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 flex justify-center">
            <div className="w-8 h-8 border-3 border-dukaan-green border-t-transparent rounded-full animate-spin" />
          </div>
        ) : displayedCustomers.length > 0 ? (
          <div className="divide-y divide-cream-200">
            {displayedCustomers.map((cust) => (
              <div
                key={cust.id}
                onClick={() => setSelectedCustomerId(cust.id)}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-cream-50/70 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3.5">
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center font-extrabold text-sm ${
                    cust.balance > 0 ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {cust.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm sm:text-base text-gray-900">
                        {cust.name}
                      </h4>
                      {cust.balance > 0 ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                          उधार बाकी
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          हिसाब चुकता
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                      {cust.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-dukaan-muted" />
                          {cust.phone}
                        </span>
                      )}
                      {cust.address && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-dukaan-muted" />
                          {cust.address}
                        </span>
                      )}
                      <span>• {cust.transaction_count || 0} लेन-देन</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 mt-2 sm:mt-0 pt-2 sm:pt-0 border-t sm:border-0 border-cream-200">
                  <div className="text-left sm:text-right">
                    <span className="text-xs text-gray-500 block">बकाया उधार</span>
                    <span className={`text-base sm:text-lg font-extrabold ${
                      cust.balance > 0 ? 'text-rose-600' : 'text-emerald-700'
                    }`}>
                      ₹{cust.balance}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {cust.balance > 0 && (
                      <button
                        onClick={(e) => sendWhatsAppReminder(cust, e)}
                        className="p-2 sm:px-3 sm:py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs transition-colors"
                        title="WhatsApp Reminder"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">WhatsApp</span>
                      </button>
                    )}

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCustomerId(cust.id);
                      }}
                      className="px-3 py-2 rounded-xl bg-cream-100 hover:bg-cream-200 text-dukaan-green font-bold text-xs transition-colors"
                    >
                      खाता देखें →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-16 text-center text-xs text-gray-500">
            कोई ग्राहक नहीं मिला। नया ग्राहक जोड़ने के लिए ऊपर '+ नया ग्राहक' बटन दबाएं।
          </div>
        )}
      </div>

      {/* Customer Ledger Modal */}
      {selectedCustomerId && (
        <CustomerLedgerModal
          customerId={selectedCustomerId}
          isOpen={Boolean(selectedCustomerId)}
          onClose={() => {
            setSelectedCustomerId(null);
            loadCustomers();
            triggerRefresh();
          }}
        />
      )}

      {/* Add Customer Modal */}
      {showAddCustomerModal && (
        <AddCustomerModal
          isOpen={showAddCustomerModal}
          onClose={() => {
            setShowAddCustomerModal(false);
            loadCustomers();
            triggerRefresh();
          }}
        />
      )}

    </div>
  );
}
