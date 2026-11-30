import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  PieChart as PieIcon, 
  Users, 
  ShoppingBag, 
  Calendar, 
  ArrowUpRight 
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  CartesianGrid 
} from 'recharts';
import { useLanguage } from '../context/LanguageContext';

const PIE_COLORS = ['#134E3F', '#E67E22', '#2ECC71', '#3498DB', '#9B59B6', '#E74C3C'];

export default function AnalyticsPage() {
  const { t } = useLanguage();
  const [timeRange, setTimeRange] = useState('7'); // 7 or 14 or 30 days
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCharts();
  }, [timeRange]);

  const loadCharts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics/charts?days=${timeRange}`);
      const data = await res.json();
      if (data.success) {
        setChartData(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const dailyTrends = chartData?.dailyTrends || [];
  const expenseCategories = chartData?.expenseCategories || [];
  const topDebtors = chartData?.topDebtors || [];
  const topProducts = chartData?.topProducts || [];

  return (
    <div className="space-y-6 pb-16">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-dukaan-green font-sans">
            दुकान विश्लेषण व रिपोर्ट (Analytics & Trends)
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            वास्तविक आंकड़ों पर आधारित बिक्री, खर्च, शुद्ध मुनाफा और उधारी के चार्ट।
          </p>
        </div>

        {/* Time Range Selector */}
        <div className="flex items-center bg-white border border-cream-300 rounded-2xl p-1 shadow-2xs self-start sm:self-auto">
          <button
            onClick={() => setTimeRange('7')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              timeRange === '7' ? 'bg-dukaan-green text-white' : 'text-gray-600 hover:text-dukaan-green'
            }`}
          >
            पिछले 7 दिन (7 Days)
          </button>
          <button
            onClick={() => setTimeRange('14')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              timeRange === '14' ? 'bg-dukaan-green text-white' : 'text-gray-600 hover:text-dukaan-green'
            }`}
          >
            14 दिन (14 Days)
          </button>
          <button
            onClick={() => setTimeRange('30')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              timeRange === '30' ? 'bg-dukaan-green text-white' : 'text-gray-600 hover:text-dukaan-green'
            }`}
          >
            30 दिन (Monthly)
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <div className="w-8 h-8 border-3 border-dukaan-green border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* Chart 1: Sales vs Expenses Trend */}
          <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-dukaan-green font-sans flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-dukaan-saffron" />
                  <span>दैनिक बिक्री बनाम खर्च (Daily Sales vs Expenses)</span>
                </h3>
                <p className="text-xs text-gray-500">
                  हर दिन की कुल बिक्री और परिचालन खर्च का तुलनात्मक चार्ट
                </p>
              </div>
            </div>

            <div className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                    formatter={(val, name) => [`₹${val}`, name === 'sales' ? 'बिक्री (Sales)' : 'खर्च (Expenses)']}
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2d9c8', fontSize: '12px' }}
                  />
                  <Legend formatter={(val) => val === 'sales' ? 'बिक्री (Sales)' : 'खर्च (Expenses)'} />
                  <Area type="monotone" dataKey="sales" stroke="#134E3F" strokeWidth={3} fillOpacity={1} fill="url(#salesGrad)" />
                  <Area type="monotone" dataKey="expenses" stroke="#E67E22" strokeWidth={2} fillOpacity={1} fill="url(#expGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Dual Charts: Expense Breakdown Pie + Profit Trends */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Expense Breakdown Pie */}
            <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-sm space-y-4">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-dukaan-green font-sans flex items-center gap-2">
                  <PieIcon className="w-5 h-5 text-dukaan-saffron" />
                  <span>दुकान खर्चों का वर्गीकरण (Expense Breakdown)</span>
                </h3>
                <p className="text-xs text-gray-500">
                  दूध, नाश्ता, बिजली बिल, भाड़ा आदि श्रेणियों में खर्च
                </p>
              </div>

              {expenseCategories.length > 0 ? (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={expenseCategories}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {expenseCategories.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val) => `₹${val}`} contentStyle={{ borderRadius: '12px' }} />
                      <Legend formatter={(val) => `${val}`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-64 flex items-center justify-center text-xs text-gray-500">
                  इस समय अंतराल में कोई खर्च दर्ज नहीं है।
                </div>
              )}
            </div>

            {/* Profit Margin Trends */}
            <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-sm space-y-4">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-dukaan-green font-sans flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-emerald-700" />
                  <span>अनुमानित दैनिक शुद्ध लाभ (Estimated Profit Trend)</span>
                </h3>
                <p className="text-xs text-gray-500">
                  वास्तविक ग्रॉस मार्जिन में से परिचालन खर्च घटाकर निकाला गया
                </p>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0e9dc" vertical={false} />
                    <XAxis dataKey="formattedDate" stroke="#888" fontSize={11} tickLine={false} />
                    <YAxis stroke="#888" fontSize={11} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                    <Tooltip
                      formatter={(val) => [`₹${val}`, 'शुद्ध लाभ (Net Profit)']}
                      contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2d9c8', fontSize: '12px' }}
                    />
                    <Bar dataKey="profit" fill="#1B6B56" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          {/* Dual Charts: Top Customer Debtors + Top Selling Products */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Top Debtors Bar Chart */}
            <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-dukaan-green font-sans flex items-center gap-2">
                    <Users className="w-5 h-5 text-rose-600" />
                    <span>प्रमुख उधार बकायादार (Top Customer Credit)</span>
                  </h3>
                  <p className="text-xs text-gray-500">
                    जिन ग्राहकों पर सबसे ज्यादा बकाया बाकी है
                  </p>
                </div>
              </div>

              {topDebtors.length > 0 ? (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart layout="vertical" data={topDebtors} margin={{ top: 10, right: 20, left: 20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0e9dc" horizontal={false} />
                      <XAxis type="number" stroke="#888" fontSize={11} tickFormatter={(v) => `₹${v}`} />
                      <YAxis type="category" dataKey="name" stroke="#888" fontSize={11} width={80} />
                      <Tooltip formatter={(v) => `₹${v}`} contentStyle={{ borderRadius: '12px' }} />
                      <Bar dataKey="balance" fill="#E74C3C" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-64 flex items-center justify-center text-xs text-gray-500">
                  किसी ग्राहक पर कोई उधारी बकाया नहीं है।
                </div>
              )}
            </div>

            {/* Top Products Table */}
            <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-sm space-y-4">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-dukaan-green font-sans flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-dukaan-saffron" />
                  <span>दुकान के लोकप्रिय सामान (Top Products)</span>
                </h3>
                <p className="text-xs text-gray-500">
                  दुकान में सबसे ज्यादा बिकने वाले उत्पाद
                </p>
              </div>

              <div className="divide-y divide-cream-200">
                {topProducts.map((p, idx) => (
                  <div key={idx} className="py-2.5 flex items-center justify-between text-xs sm:text-sm">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-lg bg-cream-100 flex items-center justify-center font-extrabold text-xs text-dukaan-green">
                        {idx + 1}
                      </span>
                      <div>
                        <p className="font-bold text-gray-800">{p.name}</p>
                        <p className="text-[10px] text-gray-500">{p.category} • शेष: {p.stock_quantity}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-extrabold text-dukaan-green">₹{p.selling_price}</span>
                      <span className="text-[10px] text-gray-500 block">विक्रय मूल्य</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </>
      )}

    </div>
  );
}
