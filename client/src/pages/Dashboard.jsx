import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  TrendingUp, 
  TrendingDown, 
  ReceiptIndianRupee, 
  Users, 
  Package, 
  Bot, 
  ArrowRight, 
  AlertTriangle, 
  Share2, 
  Plus, 
  Sparkles, 
  ShoppingBag, 
  Calendar, 
  CheckCircle2, 
  Volume2 
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';
import MicButton from '../components/MicButton';
import StatCard from '../components/StatCard';
import CustomerLedgerModal from '../components/CustomerLedgerModal';
import AddTransactionModal from '../components/AddTransactionModal';

export default function Dashboard({ onOpenVoiceModal }) {
  const { t, language, speakText } = useLanguage();
  const { storeSettings, dashboardData, loading, triggerRefresh } = useStore();

  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [showManualModal, setShowManualModal] = useState(false);
  const [quickAiQuestion, setQuickAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  const today = dashboardData?.today || {
    sales: 0,
    expenses: 0,
    estimatedProfit: 0,
    udhaarGiven: 0,
    repayments: 0,
    transactionCount: 0
  };

  const udhaar = dashboardData?.udhaar || {
    totalOutstanding: 0,
    debtorsCount: 0,
    topDebtors: []
  };

  const inventory = dashboardData?.inventory || {
    lowStockCount: 0,
    totalProducts: 0,
    lowStockItems: []
  };

  const recentTransactions = dashboardData?.recentTransactions || [];

  const handleAskQuickAi = async (q) => {
    const query = q || quickAiQuestion;
    if (!query.trim()) return;

    setAiLoading(true);
    setAiAnswer(null);

    try {
      const res = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: query, language })
      });
      const data = await res.json();
      if (data.success) {
        setAiAnswer(data.answer);
        speakText(data.answer);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAiLoading(false);
    }
  };

  const getTypeBadge = (type) => {
    switch (type) {
      case 'sale':
        return <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">बिक्री (Sale)</span>;
      case 'udhaar':
        return <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200">उधार (Udhaar)</span>;
      case 'repayment':
        return <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">वापसी (Repayment)</span>;
      case 'expense':
        return <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">खर्च (Expense)</span>;
      default:
        return <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-gray-100 text-gray-800">लेन-देन</span>;
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 pb-16">
      
      {/* 1. Welcome Greeting Banner */}
      <div className="bg-gradient-to-r from-dukaan-green-dark via-dukaan-green to-dukaan-green-light rounded-3xl p-6 sm:p-8 text-white shadow-dukaan relative overflow-hidden">
        {/* Subtle decorative circles */}
        <div className="absolute -right-10 -bottom-10 w-44 h-44 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute right-20 -top-10 w-28 h-28 rounded-full bg-dukaan-saffron/10 pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold uppercase tracking-wider text-dukaan-saffron bg-black/20 px-2.5 py-0.5 rounded-full">
                {storeSettings.store_name}
              </span>
              <span className="text-xs text-emerald-200">
                {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight font-sans">
              {t('welcome')}, {storeSettings.owner_name} Ji! 👋
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 mt-1 max-w-xl">
              आज दुकान का सारा हिसाब बोलकर रखें। नीचे दिए गए माइक पर टैप करें और बोलें।
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              onClick={() => setShowManualModal(true)}
              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4 text-dukaan-saffron" />
              <span>मैनुअल एंट्री (Manual Entry)</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. THE PROMINENT CENTRAL MICROPHONE HERO SECTION */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-300 shadow-dukaan-lg text-center flex flex-col items-center justify-center relative">
        <span className="text-[11px] font-extrabold text-dukaan-green uppercase tracking-widest bg-dukaan-green-surface px-3 py-1 rounded-full border border-dukaan-green/20 mb-3">
          Voice First Interaction
        </span>
        
        {/* Large Tactile Mic Button */}
        <MicButton
          size="large"
          onClick={onOpenVoiceModal}
          showStatusText={true}
        />

        {/* Quick Example Voice Chips */}
        <div className="mt-6 w-full max-w-2xl">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">
            {t('mic_sample_title')}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={onOpenVoiceModal}
              className="text-xs font-medium bg-cream-100 hover:bg-dukaan-saffron-light text-gray-700 hover:text-dukaan-saffron-hover border border-cream-300 hover:border-dukaan-saffron/30 px-3 py-1.5 rounded-full transition-all"
            >
              "{t('example_sale')}"
            </button>
            <button
              onClick={onOpenVoiceModal}
              className="text-xs font-medium bg-cream-100 hover:bg-dukaan-saffron-light text-gray-700 hover:text-dukaan-saffron-hover border border-cream-300 hover:border-dukaan-saffron/30 px-3 py-1.5 rounded-full transition-all"
            >
              "{t('example_udhaar')}"
            </button>
            <button
              onClick={onOpenVoiceModal}
              className="text-xs font-medium bg-cream-100 hover:bg-dukaan-saffron-light text-gray-700 hover:text-dukaan-saffron-hover border border-cream-300 hover:border-dukaan-saffron/30 px-3 py-1.5 rounded-full transition-all"
            >
              "{t('example_expense')}"
            </button>
            <button
              onClick={onOpenVoiceModal}
              className="text-xs font-medium bg-cream-100 hover:bg-dukaan-saffron-light text-gray-700 hover:text-dukaan-saffron-hover border border-cream-300 hover:border-dukaan-saffron/30 px-3 py-1.5 rounded-full transition-all"
            >
              "{t('example_repay')}"
            </button>
          </div>
        </div>
      </div>

      {/* 3. TODAY'S BUSINESS SUMMARY STAT CARDS */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-lg font-extrabold text-dukaan-green font-sans">
            आज का कारोबार (Today's Business Summary)
          </h2>
          <span className="text-xs text-gray-500 font-medium">
            Live database figures
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
          
          {/* Today's Sales */}
          <StatCard
            title={t('stat_today_sales')}
            value={`₹${today.sales}`}
            subtext={`${today.transactionCount} लेन-देन`}
            icon={TrendingUp}
            color="green"
          />

          {/* Today's Expenses */}
          <StatCard
            title={t('stat_today_expenses')}
            value={`₹${today.expenses}`}
            subtext="दुकान के खर्चे"
            icon={TrendingDown}
            color="saffron"
          />

          {/* Estimated Profit */}
          <StatCard
            title={t('stat_estimated_profit')}
            value={`₹${today.estimatedProfit}`}
            subtext="मार्जिन माइनस खर्च"
            icon={ReceiptIndianRupee}
            color={today.estimatedProfit >= 0 ? 'green' : 'red'}
          />

          {/* Total Outstanding Udhaar */}
          <StatCard
            title={t('stat_total_udhaar')}
            value={`₹${udhaar.totalOutstanding}`}
            subtext={`${udhaar.debtorsCount} ग्राहकों पर बाकी`}
            icon={Users}
            color="red"
          />

          {/* Transactions Count */}
          <StatCard
            title={t('stat_tx_count')}
            value={`${today.transactionCount}`}
            subtext="आज दर्ज हुए"
            icon={ShoppingBag}
            color="blue"
          />

        </div>
      </div>

      {/* 4. DUAL COLUMN: RECENT TRANSACTIONS + CUSTOMER UDHAAR */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Recent Transactions */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-5 sm:p-6 border border-cream-300 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ReceiptIndianRupee className="w-5 h-5 text-dukaan-green" />
              <h3 className="font-extrabold text-base sm:text-lg text-dukaan-green font-sans">
                {t('recent_transactions')}
              </h3>
            </div>
            <Link
              to="/app/transactions"
              className="text-xs font-bold text-dukaan-green hover:text-dukaan-saffron flex items-center gap-1 transition-colors"
            >
              <span>{t('view_all')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentTransactions.length > 0 ? (
            <div className="divide-y divide-cream-200">
              {recentTransactions.map((tx) => (
                <div key={tx.id} className="py-3 flex items-center justify-between hover:bg-cream-50/50 rounded-xl px-2 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-cream-100 flex items-center justify-center shrink-0">
                      {tx.type === 'sale' && <TrendingUp className="w-5 h-5 text-emerald-700" />}
                      {tx.type === 'udhaar' && <Users className="w-5 h-5 text-red-700" />}
                      {tx.type === 'repayment' && <CheckCircle2 className="w-5 h-5 text-blue-700" />}
                      {tx.type === 'expense' && <TrendingDown className="w-5 h-5 text-amber-700" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs sm:text-sm font-bold text-gray-800">
                          {tx.customer_name || tx.description || 'Transaction'}
                        </span>
                        {getTypeBadge(tx.type)}
                      </div>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        {tx.description} • {tx.payment_mode?.toUpperCase()} • {tx.date}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className={`text-sm sm:text-base font-extrabold ${
                      tx.type === 'sale' || tx.type === 'repayment' ? 'text-emerald-700' : 'text-gray-900'
                    }`}>
                      ₹{tx.amount}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-gray-500">
              आज अभी तक कोई लेन-देन दर्ज नहीं हुआ है।
            </div>
          )}
        </div>

        {/* Right 1 Col: Customer Udhaar Summary */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-cream-300 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-dukaan-saffron" />
              <h3 className="font-extrabold text-base sm:text-lg text-dukaan-green font-sans">
                {t('customer_udhaar_summary')}
              </h3>
            </div>
            <Link
              to="/app/udhaar"
              className="text-xs font-bold text-dukaan-green hover:text-dukaan-saffron flex items-center gap-1 transition-colors"
            >
              <span>{t('view_all')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-rose-50/60 p-4 rounded-2xl border border-rose-200">
            <span className="text-[11px] font-bold text-rose-800 uppercase">
              कुल बकाया उधारी
            </span>
            <p className="text-2xl font-extrabold text-rose-700 mt-0.5">
              ₹{udhaar.totalOutstanding}
            </p>
            <p className="text-[11px] text-gray-600 mt-1">
              {udhaar.debtorsCount} ग्राहकों का खाता खुला हुआ है
            </p>
          </div>

          {/* Top 3 Debtors List */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-gray-600 uppercase">
              प्रमुख बकायादार (Top Debtors)
            </p>
            {udhaar.topDebtors && udhaar.topDebtors.length > 0 ? (
              udhaar.topDebtors.map((deb) => (
                <div
                  key={deb.id}
                  onClick={() => setSelectedCustomerId(deb.id)}
                  className="p-3 rounded-xl bg-cream-50 hover:bg-cream-100 border border-cream-200 cursor-pointer flex items-center justify-between transition-colors"
                >
                  <div>
                    <p className="text-xs font-bold text-gray-800">{deb.name}</p>
                    <p className="text-[10px] text-gray-500">{deb.phone || 'No phone'}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-extrabold text-red-600">
                      ₹{deb.balance}
                    </span>
                    <span className="block text-[9px] text-dukaan-green font-bold">
                      खाता देखें →
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-500">कोई बकाया नहीं है।</p>
            )}
          </div>
        </div>

      </div>

      {/* 5. INVENTORY ALERTS & AI ASSISTANT ENTRY POINT */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Inventory Stock Alerts */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-cream-300 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-amber-600" />
              <h3 className="font-extrabold text-base sm:text-lg text-dukaan-green font-sans">
                {t('inventory_alerts')}
              </h3>
            </div>
            <Link
              to="/app/inventory"
              className="text-xs font-bold text-dukaan-green hover:text-dukaan-saffron flex items-center gap-1 transition-colors"
            >
              <span>{t('view_all')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {inventory.lowStockItems && inventory.lowStockItems.length > 0 ? (
            <div className="space-y-2.5">
              {inventory.lowStockItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-gray-800">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        न्यूनतम सीमा: {item.min_stock_level} {item.unit}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-extrabold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md">
                      केवल {item.stock_quantity} {item.unit} बचा
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-6 text-center text-xs text-emerald-700 bg-emerald-50 rounded-2xl border border-emerald-200 font-medium">
              ✓ सभी सामान पर्याप्त स्टॉक में हैं। कोई अलर्ट नहीं।
            </div>
          )}
        </div>

        {/* AI Business Assistant Quick Entry Point */}
        <div className="bg-gradient-to-tr from-cream-100 to-cream-50 rounded-3xl p-5 sm:p-6 border border-cream-300 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-dukaan-saffron" />
              <h3 className="font-extrabold text-base sm:text-lg text-dukaan-green font-sans">
                {t('ai_quick_prompt')}
              </h3>
            </div>
            <Link
              to="/app/ai"
              className="text-xs font-bold text-dukaan-green hover:underline flex items-center gap-1"
            >
              <span>Full AI Chat →</span>
            </Link>
          </div>

          <p className="text-xs text-gray-600">
            दुकान के वास्तविक डेटाबेस से सटीक वित्तीय उत्तर पाएं। कभी कोई गलत आंकड़े नहीं।
          </p>

          {/* Quick Query Pill Buttons */}
          <div className="flex flex-wrap gap-1.5">
            {[
              'Aaj ka total profit kitna hai?',
              'Who owes me the most money?',
              'Which products are running low?'
            ].map((promptText, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleAskQuickAi(promptText)}
                className="text-[11px] bg-white hover:bg-dukaan-saffron-light text-gray-700 hover:text-dukaan-saffron-hover border border-cream-300 px-2.5 py-1 rounded-full font-medium transition-colors"
              >
                "{promptText}"
              </button>
            ))}
          </div>

          {/* Quick Input Bar */}
          <div className="flex gap-2">
            <input
              type="text"
              value={quickAiQuestion}
              onChange={(e) => setQuickAiQuestion(e.target.value)}
              placeholder="उदा. कल कितनी बिक्री हुई थी?"
              className="flex-1 text-xs sm:text-sm bg-white border border-cream-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAskQuickAi();
              }}
            />
            <button
              onClick={() => handleAskQuickAi()}
              disabled={aiLoading}
              className="bg-dukaan-green hover:bg-dukaan-green-dark text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-colors shadow-2xs flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5 text-dukaan-saffron" />
              <span>{aiLoading ? '...' : t('ask_ai_btn')}</span>
            </button>
          </div>

          {/* AI Response Display */}
          {aiAnswer && (
            <div className="p-3.5 bg-white rounded-2xl border border-cream-300 text-xs text-gray-800 space-y-1.5 animate-in fade-in">
              <div className="flex items-center justify-between font-bold text-dukaan-green text-[11px]">
                <span className="flex items-center gap-1">
                  <Bot className="w-3 h-3 text-dukaan-saffron" />
                  AI Advisor Answer:
                </span>
                <button
                  onClick={() => speakText(aiAnswer)}
                  className="text-dukaan-saffron hover:underline flex items-center gap-1"
                >
                  <Volume2 className="w-3 h-3" />
                  <span>Listen</span>
                </button>
              </div>
              <p className="leading-relaxed font-medium">{aiAnswer}</p>
            </div>
          )}
        </div>

      </div>

      {/* Customer Ledger Modal */}
      {selectedCustomerId && (
        <CustomerLedgerModal
          customerId={selectedCustomerId}
          isOpen={Boolean(selectedCustomerId)}
          onClose={() => {
            setSelectedCustomerId(null);
            triggerRefresh();
          }}
        />
      )}

      {/* Add Manual Transaction Modal */}
      {showManualModal && (
        <AddTransactionModal
          isOpen={showManualModal}
          onClose={() => {
            setShowManualModal(false);
            triggerRefresh();
          }}
        />
      )}

    </div>
  );
}
