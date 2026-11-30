const express = require('express');
const router = express.Router();
const { dbHelper } = require('../db');
const { getFinancialContext } = require('../services/assistantService');

// GET /api/analytics/dashboard - quick dashboard snapshot
router.get('/dashboard', (req, res) => {
  try {
    const context = getFinancialContext();
    const today = new Date().toISOString().slice(0, 10);

    // Recent 6 transactions
    const recentTransactions = dbHelper.query(
      `SELECT t.*, c.name as customer_name_joined
       FROM transactions t
       LEFT JOIN customers c ON t.customer_id = c.id
       ORDER BY t.date DESC, t.id DESC
       LIMIT 6`
    ).map(t => ({
      ...t,
      customer_name: t.customer_name || t.customer_name_joined || (t.type === 'sale' ? 'Walk-in Cash' : null)
    }));

    // Top 3 debtors
    const topDebtors = dbHelper.query(
      `SELECT id, name, phone, balance FROM customers WHERE balance > 0 ORDER BY balance DESC LIMIT 3`
    );

    res.json({
      success: true,
      data: {
        today: {
          sales: context.todaySales,
          expenses: context.todayExpenses,
          estimatedProfit: context.todayNetProfit,
          grossProfit: context.todayGrossProfit,
          netProfit: context.todayNetProfit,
          cashProfit: context.todayCashProfit,
          twoProfits: context.twoProfits,
          udhaarGiven: context.todayUdhaarGiven,
          repayments: context.todayRepayments,
          transactionCount: context.todayTxCount
        },
        udhaar: {
          totalOutstanding: context.totalUdhaarOutstanding,
          debtorsCount: context.customersWithDebt.length,
          topDebtors
        },
        inventory: {
          lowStockCount: context.lowStockProducts.length,
          totalProducts: context.totalProducts,
          lowStockItems: context.lowStockProducts.slice(0, 4)
        },
        recentTransactions
      }
    });
  } catch (err) {
    console.error('Error fetching dashboard analytics:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/analytics/charts - chart data for Recharts
router.get('/charts', (req, res) => {
  try {
    const { days = 7 } = req.query;
    const numDays = Math.min(30, Math.max(7, Number(days)));

    // Generate date sequence for the last N days
    const dateList = [];
    for (let i = numDays - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
      dateList.push(d);
    }

    const startDate = dateList[0];

    // Query transactions in this window
    const txRows = dbHelper.query(
      `SELECT type, amount, category, date FROM transactions WHERE date >= ? ORDER BY date ASC`,
      [startDate]
    );

    // Group by date
    const dailyMap = {};
    dateList.forEach(d => {
      dailyMap[d] = {
        date: d,
        formattedDate: new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        sales: 0,
        expenses: 0,
        udhaar: 0,
        repayments: 0,
        profit: 0
      };
    });

    const categoryMap = {};

    txRows.forEach(tx => {
      if (dailyMap[tx.date]) {
        if (tx.type === 'sale') dailyMap[tx.date].sales += tx.amount;
        else if (tx.type === 'expense') dailyMap[tx.date].expenses += tx.amount;
        else if (tx.type === 'udhaar') dailyMap[tx.date].udhaar += tx.amount;
        else if (tx.type === 'repayment') dailyMap[tx.date].repayments += tx.amount;
      }

      if (tx.type === 'expense') {
        const cat = tx.category || 'General';
        categoryMap[cat] = (categoryMap[cat] || 0) + tx.amount;
      }
    });

    // Calculate daily profit (Sales * 22% margin - Expenses)
    const dailyTrends = Object.values(dailyMap).map(row => ({
      ...row,
      profit: Math.round(((row.sales + row.udhaar) * 0.22) - row.expenses)
    }));

    // Category breakdown array for Pie Chart
    const expenseCategories = Object.entries(categoryMap).map(([name, value]) => ({
      name,
      value: Math.round(value)
    }));

    // Top debtors for Bar Chart
    const topDebtors = dbHelper.query(
      `SELECT name, balance FROM customers WHERE balance > 0 ORDER BY balance DESC LIMIT 6`
    );

    // Top selling products (based on transaction items or products)
    const topProducts = dbHelper.query(
      `SELECT p.name, p.category, p.stock_quantity, p.selling_price,
              COALESCE(SUM(ti.quantity), 0) as units_sold,
              COALESCE(SUM(ti.total_price), 0) as total_revenue
       FROM products p
       LEFT JOIN transaction_items ti ON p.id = ti.product_id
       GROUP BY p.id
       ORDER BY units_sold DESC, p.stock_quantity ASC
       LIMIT 5`
    );

    res.json({
      success: true,
      data: {
        dailyTrends,
        expenseCategories,
        topDebtors,
        topProducts
      }
    });
  } catch (err) {
    console.error('Error fetching chart analytics:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
