import React, { useState, useEffect } from 'react';
import { X, Package, Tag, IndianRupee, Layers, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';

export default function AddProductModal({ productToEdit, isOpen, onClose }) {
  const { t } = useLanguage();
  const { triggerRefresh, showToast } = useStore();

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Groceries');
  const [unit, setUnit] = useState('packet');
  const [costPrice, setCostPrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [stockQuantity, setStockQuantity] = useState('');
  const [minStockLevel, setMinStockLevel] = useState('5');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (productToEdit) {
      setName(productToEdit.name || '');
      setCategory(productToEdit.category || 'Groceries');
      setUnit(productToEdit.unit || 'packet');
      setCostPrice(productToEdit.cost_price?.toString() || '');
      setSellingPrice(productToEdit.selling_price?.toString() || '');
      setStockQuantity(productToEdit.stock_quantity?.toString() || '0');
      setMinStockLevel(productToEdit.min_stock_level?.toString() || '5');
    } else {
      setName('');
      setCategory('Groceries');
      setUnit('packet');
      setCostPrice('');
      setSellingPrice('');
      setStockQuantity('');
      setMinStockLevel('5');
    }
  }, [productToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !costPrice || !sellingPrice) {
      setError('Product name, purchase price, and selling price are required.');
      return;
    }

    setSubmitting(true);
    setError('');

    const payload = {
      name: name.trim(),
      category: category.trim(),
      unit: unit.trim(),
      cost_price: parseFloat(costPrice),
      selling_price: parseFloat(sellingPrice),
      stock_quantity: parseFloat(stockQuantity) || 0,
      min_stock_level: parseFloat(minStockLevel) || 5
    };

    try {
      const url = productToEdit ? `/api/products/${productToEdit.id}` : '/api/products';
      const method = productToEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        showToast(productToEdit ? 'Product updated!' : 'Product added successfully!', 'success');
        triggerRefresh();
        onClose();
      } else {
        setError(data.error || 'Failed to save product');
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
          <h3 className="font-extrabold text-lg font-sans">
            {productToEdit ? 'Edit Product' : 'Add New Product'}
          </h3>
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

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">
              Product Name *
            </label>
            <div className="relative">
              <Package className="w-4 h-4 text-dukaan-muted absolute left-3 top-2.5" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Basmati Rice, Milk, Sugar"
                className="w-full bg-cream-50 border border-cream-300 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              >
                <option value="Groceries">Groceries</option>
                <option value="Dairy">Dairy</option>
                <option value="Grains">Grains</option>
                <option value="Pulses">Pulses</option>
                <option value="Cooking Oil">Cooking Oil</option>
                <option value="Snacks">Snacks & Biscuits</option>
                <option value="Household">Household & Hygiene</option>
                <option value="General">General</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Unit
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full bg-cream-50 border border-cream-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
              >
                <option value="packet">packet</option>
                <option value="kg">kg</option>
                <option value="litre">litre</option>
                <option value="piece">piece</option>
                <option value="bottle">bottle</option>
                <option value="bag">bag</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Cost Price (₹) *
              </label>
              <div className="relative">
                <IndianRupee className="w-4 h-4 text-dukaan-muted absolute left-3 top-2.5" />
                <input
                  type="number"
                  step="any"
                  required
                  value={costPrice}
                  onChange={(e) => setCostPrice(e.target.value)}
                  placeholder="e.g. 24"
                  className="w-full bg-cream-50 border border-cream-300 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30 font-bold"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Selling Price (₹) *
              </label>
              <div className="relative">
                <IndianRupee className="w-4 h-4 text-dukaan-muted absolute left-3 top-2.5" />
                <input
                  type="number"
                  step="any"
                  required
                  value={sellingPrice}
                  onChange={(e) => setSellingPrice(e.target.value)}
                  placeholder="e.g. 28"
                  className="w-full bg-cream-50 border border-cream-300 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30 font-bold text-dukaan-green"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Initial Stock Quantity
              </label>
              <div className="relative">
                <Layers className="w-4 h-4 text-dukaan-muted absolute left-3 top-2.5" />
                <input
                  type="number"
                  step="any"
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  placeholder="0"
                  className="w-full bg-cream-50 border border-cream-300 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Min Stock Alert Level
              </label>
              <div className="relative">
                <AlertTriangle className="w-4 h-4 text-dukaan-muted absolute left-3 top-2.5" />
                <input
                  type="number"
                  step="any"
                  value={minStockLevel}
                  onChange={(e) => setMinStockLevel(e.target.value)}
                  placeholder="5"
                  className="w-full bg-cream-50 border border-cream-300 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dukaan-green/30"
                />
              </div>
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
              {submitting ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
