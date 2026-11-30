const express = require('express');
const router = express.Router();
const { dbHelper } = require('../db');

// GET /api/products
router.get('/', (req, res) => {
  try {
    const { category, lowStockOnly, search } = req.query;

    let query = `SELECT * FROM products WHERE 1=1`;
    const params = [];

    if (category && category !== 'all') {
      query += ` AND category = ?`;
      params.push(category);
    }

    if (lowStockOnly === 'true' || lowStockOnly === '1') {
      query += ` AND stock_quantity <= min_stock_level`;
    }

    if (search && search.trim() !== '') {
      query += ` AND (name LIKE ? OR category LIKE ?)`;
      const term = `%${search.trim()}%`;
      params.push(term, term);
    }

    query += ` ORDER BY (stock_quantity <= min_stock_level) DESC, name ASC`;

    const products = dbHelper.query(query, params).map(p => {
      let status = 'in_stock';
      if (p.stock_quantity <= 0) status = 'out_of_stock';
      else if (p.stock_quantity <= p.min_stock_level) status = 'low_stock';
      return {
        ...p,
        status,
        profit_margin_percent: Math.round(((p.selling_price - p.cost_price) / p.selling_price) * 100)
      };
    });

    const totalProducts = products.length;
    const lowStockCount = products.filter(p => p.status === 'low_stock' || p.status === 'out_of_stock').length;
    const totalInventoryValue = Math.round(products.reduce((sum, p) => sum + (p.stock_quantity * p.cost_price), 0));

    res.json({
      success: true,
      data: products,
      summary: {
        totalProducts,
        lowStockCount,
        totalInventoryValue
      }
    });
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/products
router.post('/', (req, res) => {
  try {
    const { name, category = 'General', unit = 'packet', cost_price, selling_price, stock_quantity = 0, min_stock_level = 5 } = req.body;

    if (!name || cost_price === undefined || selling_price === undefined) {
      return res.status(400).json({ success: false, error: 'Name, cost price, and selling price are required' });
    }

    const stmt = dbHelper.run(
      `INSERT INTO products (name, category, unit, cost_price, selling_price, stock_quantity, min_stock_level)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        category.trim(),
        unit.trim(),
        parseFloat(cost_price),
        parseFloat(selling_price),
        parseFloat(stock_quantity) || 0,
        parseFloat(min_stock_level) || 5
      ]
    );

    const created = dbHelper.get('SELECT * FROM products WHERE id = ?', [Number(stmt.lastInsertRowid)]);
    res.json({ success: true, data: created });
  } catch (err) {
    console.error('Error adding product:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/products/:id
router.put('/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = dbHelper.get('SELECT * FROM products WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const { name, category, unit, cost_price, selling_price, stock_quantity, min_stock_level } = req.body;

    dbHelper.run(
      `UPDATE products 
       SET name = ?, category = ?, unit = ?, cost_price = ?, selling_price = ?, stock_quantity = ?, min_stock_level = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        name !== undefined ? name.trim() : existing.name,
        category !== undefined ? category.trim() : existing.category,
        unit !== undefined ? unit.trim() : existing.unit,
        cost_price !== undefined ? parseFloat(cost_price) : existing.cost_price,
        selling_price !== undefined ? parseFloat(selling_price) : existing.selling_price,
        stock_quantity !== undefined ? parseFloat(stock_quantity) : existing.stock_quantity,
        min_stock_level !== undefined ? parseFloat(min_stock_level) : existing.min_stock_level,
        id
      ]
    );

    const updated = dbHelper.get('SELECT * FROM products WHERE id = ?', [id]);
    res.json({ success: true, data: updated });
  } catch (err) {
    console.error('Error updating product:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/products/:id/adjust-stock
router.post('/:id/adjust-stock', (req, res) => {
  try {
    const id = Number(req.params.id);
    const { delta, new_quantity, reason } = req.body;

    const existing = dbHelper.get('SELECT * FROM products WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    let finalQuantity = existing.stock_quantity;
    if (new_quantity !== undefined) {
      finalQuantity = Math.max(0, parseFloat(new_quantity));
    } else if (delta !== undefined) {
      finalQuantity = Math.max(0, existing.stock_quantity + parseFloat(delta));
    }

    dbHelper.run(
      `UPDATE products SET stock_quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [finalQuantity, id]
    );

    const updated = dbHelper.get('SELECT * FROM products WHERE id = ?', [id]);
    res.json({
      success: true,
      message: `Stock updated for ${updated.name}`,
      data: updated
    });
  } catch (err) {
    console.error('Error adjusting stock:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/products/:id
router.delete('/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    dbHelper.run('DELETE FROM products WHERE id = ?', [id]);
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    console.error('Error deleting product:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
