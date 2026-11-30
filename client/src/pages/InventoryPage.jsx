import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Search, 
  Plus, 
  AlertTriangle, 
  Edit3, 
  Trash2, 
  ArrowUpDown, 
  Mic, 
  CheckCircle2, 
  Layers 
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';
import AddProductModal from '../components/AddProductModal';

export default function InventoryPage() {
  const { t, speakText } = useLanguage();
  const { triggerRefresh, showToast } = useStore();

  const [products, setProducts] = useState([]);
  const [summary, setSummary] = useState({ totalProducts: 0, lowStockCount: 0, totalInventoryValue: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [lowStockFilter, setLowStockFilter] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    loadProducts();
  }, [search, categoryFilter, lowStockFilter]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (categoryFilter !== 'all') params.append('category', categoryFilter);
      if (lowStockFilter) params.append('lowStockOnly', 'true');

      const res = await fetch(`/api/products?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setProducts(data.data);
        setSummary(data.summary);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAdjustStock = async (prod, delta) => {
    try {
      const res = await fetch(`/api/products/${prod.id}/adjust-stock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delta })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`${prod.name} stock updated!`, 'success');
        triggerRefresh();
        loadProducts();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Are you sure you want to remove "${name}" from inventory?`)) return;

    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast('Product deleted', 'success');
        triggerRefresh();
        loadProducts();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-dukaan-green font-sans">
            दुकान का सामान व स्टॉक (Inventory Management)
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            बिक्री होने पर स्टॉक अपने आप कम होता है। कम स्टॉक होने पर चेतावनी मिलती है।
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedProduct(null);
            setShowAddModal(true);
          }}
          className="flex items-center gap-1.5 bg-dukaan-green hover:bg-dukaan-green-dark text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-2xs transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 text-dukaan-saffron" />
          <span>{t('add_product')}</span>
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-cream-300 shadow-sm">
          <span className="text-xs font-bold text-gray-500 uppercase">
            कुल सामान (Total Products)
          </span>
          <p className="text-2xl sm:text-3xl font-extrabold text-dukaan-green mt-1">
            {summary.totalProducts}
          </p>
          <p className="text-[11px] text-gray-500 mt-1">
            दुकान में पंजीकृत वैरायटी
          </p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-cream-300 shadow-sm">
          <span className="text-xs font-bold text-amber-800 uppercase flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            कम स्टॉक अलर्ट (Low Stock Alerts)
          </span>
          <p className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-1">
            {summary.lowStockCount}
          </p>
          <p className="text-[11px] text-gray-500 mt-1">
            सामान खत्म होने की कगार पर है
          </p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-cream-300 shadow-sm">
          <span className="text-xs font-bold text-gray-500 uppercase">
            स्टॉक का कुल मूल्य (Inventory Value)
          </span>
          <p className="text-2xl sm:text-3xl font-extrabold text-dukaan-green mt-1">
            ₹{summary.totalInventoryValue}
          </p>
          <p className="text-[11px] text-gray-500 mt-1">
            लागत मूल्य पर आधारित
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-cream-300 shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-dukaan-muted absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="सामान का नाम खोजें (उदा. Milk, Rice)..."
              className="w-full bg-cream-50 border border-cream-300 rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
            />
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
            >
              <option value="all">सभी श्रेणियां (All Categories)</option>
              <option value="Groceries">Groceries</option>
              <option value="Dairy">Dairy</option>
              <option value="Grains">Grains</option>
              <option value="Pulses">Pulses</option>
              <option value="Cooking Oil">Cooking Oil</option>
              <option value="Snacks">Snacks</option>
              <option value="Household">Household</option>
            </select>
          </div>

          {/* Low Stock Toggle */}
          <div>
            <button
              onClick={() => setLowStockFilter(!lowStockFilter)}
              className={`w-full py-2 px-3 rounded-xl font-bold text-xs transition-colors border text-center ${
                lowStockFilter 
                  ? 'bg-amber-100 text-amber-900 border-amber-300' 
                  : 'bg-cream-100 text-gray-700 border-cream-300 hover:bg-cream-200'
              }`}
            >
              {lowStockFilter ? '✓ केवल कम स्टॉक वाले दिखा रहे हैं' : 'कम स्टॉक वाले सामान फिल्टर करें'}
            </button>
          </div>

        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-3xl border border-cream-300 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 flex justify-center">
            <div className="w-8 h-8 border-3 border-dukaan-green border-t-transparent rounded-full animate-spin" />
          </div>
        ) : products.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="bg-cream-100 text-dukaan-green border-b border-cream-300 font-extrabold">
                  <th className="py-3.5 px-4">सामान का नाम (Product)</th>
                  <th className="py-3.5 px-4">श्रेणी (Category)</th>
                  <th className="py-3.5 px-4">खरीद मूल्य (Cost)</th>
                  <th className="py-3.5 px-4">बिक्री मूल्य (Price)</th>
                  <th className="py-3.5 px-4">मार्जिन (%)</th>
                  <th className="py-3.5 px-4">स्टॉक स्थिति (Stock)</th>
                  <th className="py-3.5 px-4 text-center">स्टॉक बदलें (+/-)</th>
                  <th className="py-3.5 px-4 text-center">कार्रवाई</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-cream-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-gray-900 whitespace-nowrap">
                      {p.name}
                    </td>
                    <td className="py-3.5 px-4 text-gray-600 whitespace-nowrap">
                      <span className="bg-cream-100 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                        {p.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-gray-600 whitespace-nowrap">
                      ₹{p.cost_price}
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-dukaan-green whitespace-nowrap">
                      ₹{p.selling_price}
                    </td>
                    <td className="py-3.5 px-4 text-gray-700 whitespace-nowrap">
                      <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                        +{p.profit_margin_percent}%
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {p.status === 'out_of_stock' ? (
                        <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-red-100 text-red-800 border border-red-200">
                          खत्म (0 {p.unit})
                        </span>
                      ) : p.status === 'low_stock' ? (
                        <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1 w-fit">
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                          कम है: {p.stock_quantity} {p.unit}
                        </span>
                      ) : (
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          {p.stock_quantity} {p.unit}
                        </span>
                      )}
                    </td>

                    {/* Quick Adjust Buttons */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleAdjustStock(p, -1)}
                          className="w-7 h-7 rounded-lg bg-cream-100 hover:bg-cream-200 text-gray-700 font-extrabold text-sm flex items-center justify-center transition-colors"
                          title="Reduce 1"
                        >
                          -1
                        </button>
                        <button
                          onClick={() => handleAdjustStock(p, +1)}
                          className="w-7 h-7 rounded-lg bg-cream-100 hover:bg-cream-200 text-gray-700 font-extrabold text-sm flex items-center justify-center transition-colors"
                          title="Add 1"
                        >
                          +1
                        </button>
                        <button
                          onClick={() => handleAdjustStock(p, +5)}
                          className="px-2 h-7 rounded-lg bg-dukaan-green-surface hover:bg-emerald-100 text-dukaan-green font-bold text-xs flex items-center justify-center transition-colors"
                          title="Restock 5"
                        >
                          +5
                        </button>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => {
                            setSelectedProduct(p);
                            setShowAddModal(true);
                          }}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-dukaan-green hover:bg-cream-100 transition-colors"
                          title="Edit Product"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id, p.name)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Delete Product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 text-center text-xs text-gray-500">
            कोई सामान नहीं मिला। नया सामान जोड़ने के लिए ऊपर '+ नया सामान जोड़ें' बटन दबाएं।
          </div>
        )}
      </div>

      {showAddModal && (
        <AddProductModal
          productToEdit={selectedProduct}
          isOpen={showAddModal}
          onClose={() => {
            setShowAddModal(false);
            setSelectedProduct(null);
            loadProducts();
          }}
        />
      )}

    </div>
  );
}
