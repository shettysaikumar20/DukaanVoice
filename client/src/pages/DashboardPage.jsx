import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  TrendingUp, 
  TrendingDown, 
  ReceiptIndianRupee, 
  Users, 
  Package, 
  Mic, 
  ArrowRight, 
  AlertTriangle, 
  Share2, 
  Calendar, 
  ShoppingBag, 
  BarChart3, 
  Clock 
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';
import CustomerLedgerModal from '../components/CustomerLedgerModal';

export default function DashboardPage() {
  const { storeSettings, dashboardData, loading } = useStore();
  const [chartData, setChartData] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);

  useEffect(() => {
    fetch('/api/analytics/charts?days=7')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data?.dailyTrends) {
          setChartData(data.data.dailyTrends);
        }
      })
      .catch(err => console.error(err));
  }, []);

  const today = dashboardData?.today || {
    sales: 0,
    expenses: 0,
    estimatedProfit: 0,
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

  const getTypeBadge = (type) => {
    switch (type) {
      case 'sale':
        return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">Sale</span>;
      case 'udhaar':
        return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">Credit</span>;
      case 'repayment':
        return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">Repayment</span>;
      case 'expense':
        return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">Expense</span>;
      default:
        return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-800">{type}</span>;
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 pb-16">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-dukaan-green-dark via-dukaan-green to-dukaan-green-light rounded-3xl p-6 sm:p-8 text-white shadow-dukaan relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold uppercase tracking-wider text-dukaan-saffron bg-black/20 px-2.5 py-0.5 rounded-full">
                {storeSettings.store_name}
              </span>
              <span className="text-xs text-emerald-200">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-sans">
              Business Overview Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 mt-1 max-w-xl">
              Track overall sales, operating expenses, net profit, customer credit accounts, and inventory health in real time.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/voice"
              className="bg-dukaan-saffron hover:bg-dukaan-saffron-hover text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2"
            >
              <Mic className="w-4 h-4 animate-pulse" />
              <span>Voice Record</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Primary Financial Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        
        {/* Today's Sales */}
        <div className="bg-white rounded-3xl p-5 border border-cream-300 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-gray-500 uppercase">Today's Sales</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-dukaan-green">
            ₹{today.sales}
          </p>
          <p className="text-[11px] text-gray-500 mt-1">
            {today.transactionCount} transactions today
          </p>
        </div>

        {/* Operating Expenses */}
        <div className="bg-white rounded-3xl p-5 border border-cream-300 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-gray-500 uppercase">Today's Expenses</span>
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-amber-700">
            ₹{today.expenses}
          </p>
          <p className="text-[11px] text-gray-500 mt-1">
            Store utility and purchase costs
          </p>
        </div>

        {/* Estimated Net Profit */}
        <div className="bg-white rounded-3xl p-5 border border-cream-300 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-gray-500 uppercase">Estimated Profit</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <ReceiptIndianRupee className="w-4 h-4" />
            </div>
          </div>
          <p className={`text-2xl sm:text-3xl font-extrabold ${today.estimatedProfit >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
            ₹{today.estimatedProfit}
          </p>
          <p className="text-[11px] text-gray-500 mt-1">
            Gross margins minus operating costs
          </p>
        </div>

        {/* Outstanding Customer Credit */}
        <div className="bg-white rounded-3xl p-5 border border-cream-300 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-gray-500 uppercase">Outstanding Credit</span>
            <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-800 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-rose-600">
            ₹{udhaar.totalOutstanding}
          </p>
          <p className="text-[11px] text-gray-500 mt-1">
            Across {udhaar.debtorsCount} customer accounts
          </p>
        </div>

      </div>

      {/* 7-Day Performance Chart */}
      <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-dukaan-green font-sans flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-dukaan-saffron" />
              <span>Sales & Expense Trends (Last 7 Days)</span>
            </h3>
            <p className="text-xs text-gray-500">
              Comparative visualization of daily revenue and operating expenditures.
            </p>
          </div>
        </div>

        <div className="h-64 w-full pt-2">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#134E3F" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#134E3F" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E67E22" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#E67E22" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0e9dc" vertical={false} />
                <XAxis dataKey="formattedDate" stroke="#888" fontSize={11} tickLine={false} />
                <YAxis stroke="#888" fontSize={11} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                <Tooltip
                  formatter={(val, name) => [`₹${val}`, name === 'sales' ? 'Sales Revenue' : 'Expenses']}
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2d9c8', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="sales" stroke="#134E3F" strokeWidth={3} fillOpacity={1} fill="url(#salesGrad)" />
                <Area type="monotone" dataKey="expenses" stroke="#E67E22" strokeWidth={2} fillOpacity={1} fill="url(#expGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-gray-400">
              No trend data available yet. Record transactions to see your charts populated!
            </div>
          )}
        </div>
      </div>

      {/* Dual Column: Recent Transactions & Customer Credit Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Recent Transactions */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-5 sm:p-6 border border-cream-300 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-dukaan-green font-sans flex items-center gap-2">
              <Clock className="w-4 h-4 text-dukaan-saffron" />
              <span>Recent Transactions</span>
            </h3>
            <Link
              to="/records"
              className="text-xs font-bold text-dukaan-green hover:underline flex items-center gap-1"
            >
              <span>View All Records →</span>
            </Link>
          </div>

          {recentTransactions.length > 0 ? (
            <div className="divide-y divide-cream-200">
              {recentTransactions.map((tx) => (
                <div key={tx.id} className="py-3 flex items-center justify-between hover:bg-cream-50 rounded-xl px-2 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-cream-100 flex items-center justify-center font-bold text-xs">
                      {tx.type === 'sale' && <TrendingUp className="w-4 h-4 text-emerald-700" />}
                      {tx.type === 'udhaar' && <Users className="w-4 h-4 text-red-600" />}
                      {tx.type === 'repayment' && <ReceiptIndianRupee className="w-4 h-4 text-blue-600" />}
                      {tx.type === 'expense' && <TrendingDown className="w-4 h-4 text-amber-600" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs sm:text-sm font-bold text-gray-800">
                          {tx.customer_name || tx.description || 'Transaction'}
                        </span>
                        {getTypeBadge(tx.type)}
                      </div>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        {tx.date} • {tx.payment_mode?.toUpperCase()}
                      </p>
                    </div>
                  </div>

                  <span className={`text-sm font-extrabold ${
                    tx.type === 'sale' || tx.type === 'repayment' ? 'text-emerald-700' : 'text-gray-900'
                  }`}>
                    ₹{tx.amount}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center text-xs text-gray-400">
              No recent transactions. Use the Voice page to add records.
            </div>
          )}
        </div>

        {/* Right 1 Col: Outstanding Debtors */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-cream-300 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-dukaan-green font-sans flex items-center gap-2">
              <Users className="w-4 h-4 text-dukaan-saffron" />
              <span>Customer Credit</span>
            </h3>
            <Link
              to="/records"
              className="text-xs font-bold text-dukaan-green hover:underline"
            >
              Manage →
            </Link>
          </div>

          <div className="bg-rose-50 p-4 rounded-2xl border border-rose-200">
            <span className="text-[10px] font-bold text-rose-800 uppercase block">Total Due Balance</span>
            <p className="text-2xl font-extrabold text-rose-700 mt-0.5">₹{udhaar.totalOutstanding}</p>
            <p className="text-[11px] text-gray-600 mt-1">{udhaar.debtorsCount} customer accounts pending</p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Top Pending Accounts</p>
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
                    <span className="text-xs font-extrabold text-red-600 block">₹{deb.balance}</span>
                    <span className="text-[9px] text-dukaan-green font-bold">Ledger →</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-400 py-3 text-center">No pending customer balances.</p>
            )}
          </div>
        </div>

      </div>

      {selectedCustomerId && (
        <CustomerLedgerModal
          customerId={selectedCustomerId}
          isOpen={Boolean(selectedCustomerId)}
          onClose={() => setSelectedCustomerId(null)}
        />
      )}

    </div>
  );
}
