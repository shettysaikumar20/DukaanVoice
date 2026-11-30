const express = require('express');
const router = express.Router();
const { dbHelper } = require('../db');

// GET /api/customers
router.get('/', (req, res) => {
  try {
    const { search, sortBy = 'balance', order = 'desc' } = req.query;

    let query = `
      SELECT 
        c.*,
        COUNT(t.id) as transaction_count,
        MAX(t.date) as last_transaction_date
      FROM customers c
      LEFT JOIN transactions t ON c.id = t.customer_id
      WHERE 1=1
    `;
    const params = [];

    if (search && search.trim() !== '') {
      query += ` AND (c.name LIKE ? OR c.phone LIKE ? OR c.address LIKE ?)`;
      const term = `%${search.trim()}%`;
      params.push(term, term, term);
    }

    query += ` GROUP BY c.id`;

    if (sortBy === 'name') {
      query += ` ORDER BY c.name ${order === 'desc' ? 'DESC' : 'ASC'}`;
    } else {
      query += ` ORDER BY c.balance ${order === 'asc' ? 'ASC' : 'DESC'}, c.name ASC`;
    }

    const customers = dbHelper.query(query, params);

    // Summary totals
    const totalOutstanding = customers.reduce((sum, c) => sum + (c.balance > 0 ? c.balance : 0), 0);
    const customersWithUdhaarCount = customers.filter(c => c.balance > 0).length;

    res.json({
      success: true,
      data: customers,
      summary: {
        totalCustomers: customers.length,
        totalOutstanding,
        customersWithUdhaarCount
      }
    });
  } catch (err) {
    console.error('Error fetching customers:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/customers/:id - customer ledger details
router.get('/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const customer = dbHelper.get('SELECT * FROM customers WHERE id = ?', [id]);
    if (!customer) {
      return res.status(404).json({ success: false, error: 'Customer not found' });
    }

    const ledger = dbHelper.query(
      `SELECT * FROM transactions WHERE customer_id = ? ORDER BY date DESC, id DESC`,
      [id]
    );

    res.json({
      success: true,
      data: {
        ...customer,
        ledger
      }
    });
  } catch (err) {
    console.error('Error fetching customer ledger:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/customers
router.post('/', (req, res) => {
  try {
    const { name, phone, address, balance = 0 } = req.body;
    if (!name || name.trim() === '') {
      return res.status(400).json({ success: false, error: 'Customer name is required' });
    }

    const stmt = dbHelper.run(
      'INSERT INTO customers (name, phone, address, balance) VALUES (?, ?, ?, ?)',
      [name.trim(), phone || '', address || '', parseFloat(balance) || 0]
    );

    const created = dbHelper.get('SELECT * FROM customers WHERE id = ?', [Number(stmt.lastInsertRowid)]);
    res.json({ success: true, data: created });
  } catch (err) {
    console.error('Error creating customer:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/customers/:id
router.put('/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, phone, address, balance } = req.body;

    const existing = dbHelper.get('SELECT * FROM customers WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Customer not found' });
    }

    dbHelper.run(
      `UPDATE customers 
       SET name = ?, phone = ?, address = ?, balance = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        name !== undefined ? name.trim() : existing.name,
        phone !== undefined ? phone : existing.phone,
        address !== undefined ? address : existing.address,
        balance !== undefined ? parseFloat(balance) : existing.balance,
        id
      ]
    );

    const updated = dbHelper.get('SELECT * FROM customers WHERE id = ?', [id]);
    res.json({ success: true, data: updated });
  } catch (err) {
    console.error('Error updating customer:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/customers/:id/payment - quick record udhaar repayment
router.post('/:id/payment', (req, res) => {
  try {
    const id = Number(req.params.id);
    const { amount, payment_mode = 'cash', description, date = new Date().toISOString().slice(0, 10) } = req.body;

    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      return res.status(400).json({ success: false, error: 'Valid positive amount required' });
    }

    const customer = dbHelper.get('SELECT * FROM customers WHERE id = ?', [id]);
    if (!customer) {
      return res.status(404).json({ success: false, error: 'Customer not found' });
    }

    const numAmount = parseFloat(amount);

    // Record repayment transaction
    dbHelper.run(
      `INSERT INTO transactions (type, amount, customer_id, customer_name, description, category, payment_mode, date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'repayment',
        numAmount,
        id,
        customer.name,
        description || `${customer.name} ne udhaar chukaya`,
        'Udhaar Wapsi',
        payment_mode,
        date
      ]
    );

    // Decrement customer's balance
    dbHelper.run(
      `UPDATE customers SET balance = balance - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [numAmount, id]
    );

    const updatedCustomer = dbHelper.get('SELECT * FROM customers WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Repayment recorded successfully',
      data: updatedCustomer
    });
  } catch (err) {
    console.error('Error recording payment:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/customers/:id
router.delete('/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    dbHelper.run('DELETE FROM customers WHERE id = ?', [id]);
    res.json({ success: true, message: 'Customer deleted' });
  } catch (err) {
    console.error('Error deleting customer:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
