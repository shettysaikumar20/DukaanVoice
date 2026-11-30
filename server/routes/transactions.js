const express = require('express');
const router = express.Router();
const { dbHelper } = require('../db');

// GET /api/transactions with filtering and search
router.get('/', (req, res) => {
  try {
    const { type, search, customer_id, startDate, endDate, limit = 50, offset = 0 } = req.query;

    let query = `
      SELECT t.*, c.name as customer_name_joined, c.phone as customer_phone
      FROM transactions t
      LEFT JOIN customers c ON t.customer_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (type && type !== 'all') {
      query += ` AND t.type = ?`;
      params.push(type);
    }

    if (customer_id) {
      query += ` AND t.customer_id = ?`;
      params.push(Number(customer_id));
    }

    if (startDate) {
      query += ` AND t.date >= ?`;
      params.push(startDate);
    }

    if (endDate) {
      query += ` AND t.date <= ?`;
      params.push(endDate);
    }

    if (search && search.trim() !== '') {
      query += ` AND (t.description LIKE ? OR t.customer_name LIKE ? OR t.voice_text LIKE ? OR t.category LIKE ?)`;
      const term = `%${search.trim()}%`;
      params.push(term, term, term, term);
    }

    query += ` ORDER BY t.date DESC, t.id DESC LIMIT ? OFFSET ?`;
    params.push(Number(limit), Number(offset));

    const rows = dbHelper.query(query, params);

    // Fetch total count for pagination
    let countQuery = `SELECT COUNT(*) as total FROM transactions t WHERE 1=1`;
    const countParams = [];
    if (type && type !== 'all') {
      countQuery += ` AND t.type = ?`;
      countParams.push(type);
    }
    if (customer_id) {
      countQuery += ` AND t.customer_id = ?`;
      countParams.push(Number(customer_id));
    }
    if (startDate) {
      countQuery += ` AND t.date >= ?`;
      countParams.push(startDate);
    }
    if (endDate) {
      countQuery += ` AND t.date <= ?`;
      countParams.push(endDate);
    }
    if (search && search.trim() !== '') {
      countQuery += ` AND (t.description LIKE ? OR t.customer_name LIKE ? OR t.voice_text LIKE ? OR t.category LIKE ?)`;
      const term = `%${search.trim()}%`;
      countParams.push(term, term, term, term);
    }
    const countResult = dbHelper.get(countQuery, countParams);

    res.json({
      success: true,
      data: rows.map(r => ({
        ...r,
        customer_name: r.customer_name || r.customer_name_joined || (r.type === 'sale' ? 'Walk-in Cash' : null)
      })),
      total: countResult ? countResult.total : rows.length
    });
  } catch (err) {
    console.error('Error fetching transactions:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/transactions - create transaction with side-effects on customer balance and inventory
router.post('/', (req, res) => {
  try {
    const {
      type,
      amount,
      customer_id,
      customer_name,
      product_id,
      product_name,
      quantity = 1,
      category = 'General',
      payment_mode = 'cash',
      description,
      voice_text,
      date = new Date().toISOString().slice(0, 10)
    } = req.body;

    if (!type || amount === undefined || isNaN(amount) || Number(amount) <= 0) {
      return res.status(400).json({ success: false, error: 'Valid transaction type and positive amount are required.' });
    }

    const numAmount = parseFloat(amount);
    let resolvedCustomerId = customer_id ? Number(customer_id) : null;
    let resolvedCustomerName = customer_name ? customer_name.trim() : null;

    // If customer name is provided without an ID, check if customer already exists or create them
    if (resolvedCustomerName && !resolvedCustomerId) {
      const existingCust = dbHelper.get('SELECT id, name FROM customers WHERE LOWER(name) = LOWER(?)', [resolvedCustomerName]);
      if (existingCust) {
        resolvedCustomerId = existingCust.id;
        resolvedCustomerName = existingCust.name;
      } else if (type === 'udhaar' || type === 'repayment') {
        // Auto-create new customer for credit bookkeeping
        const newCust = dbHelper.run(
          'INSERT INTO customers (name, balance) VALUES (?, 0)',
          [resolvedCustomerName]
        );
        resolvedCustomerId = Number(newCust.lastInsertRowid);
      }
    }

    // Insert transaction
    const insertStmt = dbHelper.run(
      `INSERT INTO transactions (type, amount, customer_id, customer_name, description, category, payment_mode, voice_text, date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        type,
        numAmount,
        resolvedCustomerId,
        resolvedCustomerName,
        description || (resolvedCustomerName ? `${type.toUpperCase()} - ${resolvedCustomerName}` : `${type.toUpperCase()} Transaction`),
        category,
        payment_mode,
        voice_text || null,
        date
      ]
    );

    const transactionId = Number(insertStmt.lastInsertRowid);

    // If multiple items are provided (e.g. from Voice Smart List)
    if (Array.isArray(req.body.items) && req.body.items.length > 0) {
      for (const it of req.body.items) {
        const itPrice = parseFloat(it.price) || 0;
        const itQty = parseFloat(it.quantity) || 1;
        let itProdId = it.product_id ? Number(it.product_id) : null;
        
        if (!itProdId && it.name) {
          const matchProd = dbHelper.get('SELECT id FROM products WHERE LOWER(name) = LOWER(?)', [it.name.trim()]);
          if (matchProd) itProdId = matchProd.id;
        }

        dbHelper.run(
          `INSERT INTO transaction_items (transaction_id, product_id, product_name, quantity, unit_price, total_price)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [transactionId, itProdId, it.name || 'Item', itQty, itPrice / (itQty || 1), itPrice]
        );

        // Decrement stock for sales and udhaar
        if (itProdId && (type === 'sale' || type === 'udhaar')) {
          dbHelper.run(
            `UPDATE products SET stock_quantity = MAX(0, stock_quantity - ?), updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
            [itQty, itProdId]
          );
        }
      }
    } else if (product_name || product_id) {
      let resolvedProdId = product_id ? Number(product_id) : null;
      let unitPrice = numAmount / (quantity || 1);

      if (resolvedProdId) {
        const prod = dbHelper.get('SELECT id, name, selling_price FROM products WHERE id = ?', [resolvedProdId]);
        if (prod) {
          unitPrice = prod.selling_price;
        }
      }

      dbHelper.run(
        `INSERT INTO transaction_items (transaction_id, product_id, product_name, quantity, unit_price, total_price)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [transactionId, resolvedProdId, product_name || 'Item', quantity || 1, unitPrice, numAmount]
      );

      // Decrement stock for sales and udhaar
      if (resolvedProdId && (type === 'sale' || type === 'udhaar')) {
        dbHelper.run(
          `UPDATE products SET stock_quantity = MAX(0, stock_quantity - ?), updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
          [quantity || 1, resolvedProdId]
        );
      } else if (resolvedProdId && type === 'purchase') {
        dbHelper.run(
          `UPDATE products SET stock_quantity = stock_quantity + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
          [quantity || 1, resolvedProdId]
        );
      }
    }

    // Update customer balance:
    // If Udhaar given: balance increases (they owe us more)
    // If Repayment received: balance decreases (they settled debt)
    if (resolvedCustomerId) {
      if (type === 'udhaar') {
        dbHelper.run(
          `UPDATE customers SET balance = balance + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
          [numAmount, resolvedCustomerId]
        );
      } else if (type === 'repayment') {
        dbHelper.run(
          `UPDATE customers SET balance = balance - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
          [numAmount, resolvedCustomerId]
        );
      }
    }

    const savedTx = dbHelper.get('SELECT * FROM transactions WHERE id = ?', [transactionId]);

    res.json({
      success: true,
      message: 'Transaction recorded successfully',
      data: savedTx
    });
  } catch (err) {
    console.error('Error creating transaction:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/transactions/:id - rollback side-effects
router.delete('/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const tx = dbHelper.get('SELECT * FROM transactions WHERE id = ?', [id]);
    if (!tx) {
      return res.status(404).json({ success: false, error: 'Transaction not found' });
    }

    // Reverse customer balance adjustments
    if (tx.customer_id) {
      if (tx.type === 'udhaar') {
        dbHelper.run('UPDATE customers SET balance = balance - ? WHERE id = ?', [tx.amount, tx.customer_id]);
      } else if (tx.type === 'repayment') {
        dbHelper.run('UPDATE customers SET balance = balance + ? WHERE id = ?', [tx.amount, tx.customer_id]);
      }
    }

    // Delete transaction items and transaction
    dbHelper.run('DELETE FROM transaction_items WHERE transaction_id = ?', [id]);
    dbHelper.run('DELETE FROM transactions WHERE id = ?', [id]);

    res.json({ success: true, message: 'Transaction deleted and balances adjusted' });
  } catch (err) {
    console.error('Error deleting transaction:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
