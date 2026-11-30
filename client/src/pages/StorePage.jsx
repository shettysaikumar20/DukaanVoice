import React, { useState, useEffect } from 'react';
import { 
  Store, 
  Package, 
  Plus, 
  Edit3, 
  Trash2, 
  Globe, 
  Volume2, 
  Key, 
  CheckCircle2, 
  AlertTriangle 
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';
import AddProductModal from '../components/AddProductModal';

export default function StorePage() {
  const { language, setLanguage, voiceFeedbackEnabled, setVoiceFeedbackEnabled, speakText } = useLanguage();
  const { storeSettings, setStoreSettings, triggerRefresh, showToast } = useStore();

  const [activeTab, setActiveTab] = useState('inventory'); // 'inventory' or 'settings'
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Settings form state
  const [storeName, setStoreName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (storeSettings) {
      setStoreName(storeSettings.store_name || '');
      setOwnerName(storeSettings.owner_name || '');
      setPhone(storeSettings.phone || '');
    }
  }, [storeSettings]);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      if (data.success) {
        setProducts(data.data);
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
    if (!window.confirm(`Delete product "${name}"?`)) return;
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

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        store_name: storeName,
        owner_name: ownerName,
        phone,
        language,
        voice_feedback: voiceFeedbackEnabled ? 1 : 0
      };
      if (apiKey && !apiKey.includes('••••')) {
        payload.gemini_api_key = apiKey;
      }

      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        showToast('Store settings saved!', 'success');
        setStoreSettings(data.data);
        triggerRefresh();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-dukaan-green font-sans">
            Store & Inventory
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Manage your store catalog, purchase & selling prices, stock levels, and profile settings.
          </p>
        </div>

        {activeTab === 'inventory' && (
          <button
            onClick={() => {
              setSelectedProduct(null);
              setShowAddModal(true);
            }}
            className="flex items-center gap-1.5 bg-dukaan-green hover:bg-dukaan-green-dark text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-2xs transition-colors self-start sm:self-auto"
          >
            <Plus className="w-4 h-4 text-dukaan-saffron" />
            <span>+ Add New Product</span>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-cream-300 pb-2">
        <button
          onClick={() => setActiveTab('inventory')}
          className={`px-4 py-2 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center gap-1.5 ${
            activeTab === 'inventory'
              ? 'bg-dukaan-green text-white shadow-sm'
              : 'text-gray-600 hover:text-dukaan-green hover:bg-cream-200'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Products & Stock ({products.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center gap-1.5 ${
            activeTab === 'settings'
              ? 'bg-dukaan-green text-white shadow-sm'
              : 'text-gray-600 hover:text-dukaan-green hover:bg-cream-200'
          }`}
        >
          <Store className="w-4 h-4" />
          <span>Store Profile & Settings</span>
        </button>
      </div>

      {/* Inventory Tab */}
      {activeTab === 'inventory' ? (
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
                    <th className="py-3.5 px-4">Product Name</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Cost Price (₹)</th>
                    <th className="py-3.5 px-4">Selling Price (₹)</th>
                    <th className="py-3.5 px-4">Current Stock</th>
                    <th className="py-3.5 px-4 text-center">Adjust Stock</th>
                    <th className="py-3.5 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-200">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-cream-50/70 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-gray-900 whitespace-nowrap">{p.name}</td>
                      <td className="py-3.5 px-4 text-gray-600 whitespace-nowrap">
                        <span className="bg-cream-100 px-2.5 py-0.5 rounded-full text-xs font-semibold">{p.category}</span>
                      </td>
                      <td className="py-3.5 px-4 text-gray-600 whitespace-nowrap">₹{p.cost_price}</td>
                      <td className="py-3.5 px-4 font-extrabold text-dukaan-green whitespace-nowrap">₹{p.selling_price}</td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {p.stock_quantity <= p.min_stock_level ? (
                          <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1 w-fit">
                            <AlertTriangle className="w-3 h-3 text-amber-600" />
                            Low Stock: {p.stock_quantity} {p.unit}
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-emerald-800">{p.stock_quantity} {p.unit}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleAdjustStock(p, -1)}
                            className="w-7 h-7 rounded-lg bg-cream-100 hover:bg-cream-200 text-gray-700 font-extrabold text-sm"
                            title="Minus 1"
                          >
                            -1
                          </button>
                          <button
                            onClick={() => handleAdjustStock(p, +1)}
                            className="w-7 h-7 rounded-lg bg-cream-100 hover:bg-cream-200 text-gray-700 font-extrabold text-sm"
                            title="Plus 1"
                          >
                            +1
                          </button>
                          <button
                            onClick={() => handleAdjustStock(p, +5)}
                            className="px-2 h-7 rounded-lg bg-dukaan-green-surface hover:bg-emerald-100 text-dukaan-green font-bold text-xs"
                            title="Plus 5"
                          >
                            +5
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => {
                              setSelectedProduct(p);
                              setShowAddModal(true);
                            }}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-dukaan-green hover:bg-cream-100"
                            title="Edit"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.id, p.name)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50"
                            title="Delete"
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
            <div className="py-16 text-center text-xs text-gray-500 space-y-2">
              <Package className="w-8 h-8 text-dukaan-muted mx-auto" />
              <p className="font-bold">No products added yet.</p>
              <p>Click "+ Add New Product" to start building your product catalog.</p>
            </div>
          )}
        </div>
      ) : (
        /* Settings Tab in English */
        <form onSubmit={handleSaveSettings} className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-300 shadow-sm space-y-5 max-w-2xl">
          <h3 className="font-extrabold text-lg text-dukaan-green font-sans border-b border-cream-200 pb-3">
            Store Profile & Settings
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Store Name
              </label>
              <input
                type="text"
                required
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Owner / Manager Name
              </label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Mobile Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 9876543210"
                className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Language (Priority: English)
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              >
                <option value="en">English (Primary)</option>
                <option value="hi">हिंदी (Hindi)</option>
                <option value="te">తెలుగు (Telugu)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between p-3.5 bg-cream-50 rounded-2xl border border-cream-200">
            <div>
              <p className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                <Volume2 className="w-4 h-4 text-dukaan-green" />
                <span>Audio Confirmation Feedback</span>
              </p>
              <p className="text-[11px] text-gray-500">
                Speaks transaction confirmation out loud when saved
              </p>
            </div>
            <input
              type="checkbox"
              checked={voiceFeedbackEnabled}
              onChange={(e) => setVoiceFeedbackEnabled(e.target.checked)}
              className="w-5 h-5 accent-dukaan-green cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-700 block">
              Gemini AI API Key (Optional)
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIzaSy... (Leave empty to use built-in NLP engine)"
              className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-dukaan-green hover:bg-dukaan-green-dark text-white font-bold text-sm shadow-md"
            >
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      )}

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
