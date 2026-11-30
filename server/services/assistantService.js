const { GoogleGenerativeAI } = require('@google/generative-ai');
const { dbHelper } = require('../db');

/**
 * Calculates genuine financial metrics from the database.
 * Distinguishes revenue, expenses, credit sales, and repayments!
 * Profit = (Sales Revenue - Cost of Goods Sold) - Operating Expenses.
 */
function getFinancialContext() {
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);

  // 1. Today's figures
  const todayTx = dbHelper.query(`SELECT type, amount, category FROM transactions WHERE date = ?`, [today]);
  
  let todaySales = 0;
  let todayExpenses = 0;
  let todayUdhaarGiven = 0;
  let todayRepayments = 0;

  todayTx.forEach(t => {
    if (t.type === 'sale') todaySales += t.amount;
    else if (t.type === 'expense') todayExpenses += t.amount;
    else if (t.type === 'udhaar') todayUdhaarGiven += t.amount;
    else if (t.type === 'repayment') todayRepayments += t.amount;
  });

  // Calculate COGS (approx 78% for general Kirana goods, giving ~22% gross margin)
  const estimatedGrossMarginRate = 0.22;
  const todayEstimatedGrossProfit = Math.round((todaySales + todayUdhaarGiven) * estimatedGrossMarginRate);
  const todayNetProfit = Math.round(todayEstimatedGrossProfit - todayExpenses);
  const todayCashProfit = Math.round((todaySales + todayRepayments) - todayExpenses);

  const twoProfits = {
    grossProfit: {
      amount: todayEstimatedGrossProfit,
      title: "Gross Profit (Trading Margin)",
      shortTitle: "Gross Profit",
      description: "Direct retail margin earned on goods sold today before deducting daily shop operating costs.",
      formula: "Total Sales Revenue × 22% Margin"
    },
    netProfit: {
      amount: todayNetProfit,
      title: "Net Operating Profit (Take-Home)",
      shortTitle: "Net Profit",
      description: "Final business earnings retained after deducting today's operating expenses from gross profit.",
      formula: "Gross Profit - Operating Expenses"
    },
    cashProfit: {
      amount: todayCashProfit,
      title: "Cash-in-Hand Liquid Profit",
      shortTitle: "Cash Flow",
      description: "Physical liquid cash accumulated in the cash till from cash sales and repayments, minus cash expenses.",
      formula: "(Cash Sales + Repayments) - Expenses"
    }
  };

  // 2. Yesterday's figures
  const yesterdayTx = dbHelper.query(`SELECT type, amount FROM transactions WHERE date = ?`, [yesterday]);
  let yesterdaySales = 0;
  let yesterdayExpenses = 0;
  yesterdayTx.forEach(t => {
    if (t.type === 'sale') yesterdaySales += t.amount;
    else if (t.type === 'expense') yesterdayExpenses += t.amount;
  });

  // 3. Weekly expenses & sales
  const weeklyTx = dbHelper.query(
    `SELECT type, amount, category, date FROM transactions WHERE date >= ?`,
    [sevenDaysAgo]
  );
  let weeklySales = 0;
  let weeklyExpenses = 0;
  const expenseByCategory = {};

  weeklyTx.forEach(t => {
    if (t.type === 'sale') weeklySales += t.amount;
    if (t.type === 'expense') {
      weeklyExpenses += t.amount;
      expenseByCategory[t.category] = (expenseByCategory[t.category] || 0) + t.amount;
    }
  });

  // 4. Customers who owe the most money (Udhaar)
  const customersWithDebt = dbHelper.query(
    `SELECT id, name, phone, balance FROM customers WHERE balance > 0 ORDER BY balance DESC`
  );
  const totalUdhaarOutstanding = customersWithDebt.reduce((sum, c) => sum + c.balance, 0);
  const topDebtor = customersWithDebt[0] || null;

  // 5. Low stock products
  const lowStockProducts = dbHelper.query(
    `SELECT id, name, category, stock_quantity, min_stock_level, unit 
     FROM products 
     WHERE stock_quantity <= min_stock_level 
     ORDER BY stock_quantity ASC`
  );

  // 6. Total stats
  const totalProducts = dbHelper.get('SELECT COUNT(*) as count FROM products').count;
  const totalCustomers = dbHelper.get('SELECT COUNT(*) as count FROM customers').count;

  return {
    today,
    yesterday,
    todaySales,
    todayExpenses,
    todayUdhaarGiven,
    todayRepayments,
    todayNetProfit,
    todayGrossProfit: todayEstimatedGrossProfit,
    todayCashProfit,
    twoProfits,
    yesterdaySales,
    yesterdayExpenses,
    weeklySales,
    weeklyExpenses,
    expenseByCategory,
    totalUdhaarOutstanding,
    topDebtor,
    customersWithDebt,
    lowStockProducts,
    totalProducts,
    totalCustomers,
    todayTxCount: todayTx.length
  };
}

/**
 * Intelligent local Q&A engine for standard Kirana queries when Gemini API is unavailable or offline.
 */
function localAssistantAnswer(question, lang = 'hi', context) {
  const q = question.toLowerCase();

  // 1. Profit today / Two profits / कमाई / లాభం
  if (
    q.includes('profit') || q.includes('kamaya') || q.includes('munafa') ||
    q.includes('kamai') || q.includes('labham') || q.includes('earn') || q.includes('two profit')
  ) {
    if (lang === 'te') {
      return {
        answer: `ఈరోజు మీ రెండు లాభాలు:\n1. స్థూల లాభం (Gross Profit): ₹${context.todayGrossProfit} (అమ్మకాలపై వ్యాపార మార్జిన్).\n2. నికర లాభం (Net Profit): ₹${context.todayNetProfit} (ఖర్చులు తీసివేసిన తర్వాత నిజమైన లాభం).\nనగదు లాభం (Cash in Hand): ₹${context.todayCashProfit}.`,
        metrics: { grossProfit: context.todayGrossProfit, netProfit: context.todayNetProfit, cashProfit: context.todayCashProfit, sales: context.todaySales, expenses: context.todayExpenses }
      };
    }
    // English default and prioritized
    return {
      answer: `Today's two profits for your store are:\n1. Gross Trading Profit: ₹${context.todayGrossProfit} — Your retail sales markup (~22% gross margin on ₹${context.todaySales} sales) before store bills.\n2. Net Operating Profit: ₹${context.todayNetProfit} — Your real take-home profit after deducting today's shop operating expenses (₹${context.todayExpenses}).\n(Your physical cash-in-hand profit in the till is ₹${context.todayCashProfit}).`,
      metrics: {
        grossProfit: context.todayGrossProfit,
        netProfit: context.todayNetProfit,
        cashProfit: context.todayCashProfit,
        sales: context.todaySales,
        expenses: context.todayExpenses,
        twoProfits: context.twoProfits
      }
    };
  }

  // 2. Who owes the most money / Udhaar / బాకీ
  if (
    q.includes('owes') || q.includes('udhaar') || q.includes('udhar') ||
    q.includes('debt') || q.includes('appu') || q.includes('baaki') || q.includes('khate')
  ) {
    if (context.topDebtor) {
      if (lang === 'te') {
        return {
          answer: `అత్యధిక అప్పు ఉన్న కస్టమర్ ${context.topDebtor.name} (₹${context.topDebtor.balance}). మొత్తం బకాయిలు ₹${context.totalUdhaarOutstanding} (${context.customersWithDebt.length} కస్టమర్లు).`,
          metrics: { topDebtor: context.topDebtor, totalUdhaar: context.totalUdhaarOutstanding }
        };
      }
      if (lang === 'en') {
        return {
          answer: `${context.topDebtor.name} owes the most money: ₹${context.topDebtor.balance}. Total outstanding customer credit across all customers is ₹${context.totalUdhaarOutstanding}.`,
          metrics: { topDebtor: context.topDebtor, totalUdhaar: context.totalUdhaarOutstanding }
        };
      }
      return {
        answer: `सबसे ज्यादा उधारी ${context.topDebtor.name} जी की बाकी है: ₹${context.topDebtor.balance}। दुकान की कुल उधारी ₹${context.totalUdhaarOutstanding} है जो ${context.customersWithDebt.length} ग्राहकों पर बाकी है।`,
        metrics: { topDebtor: context.topDebtor, totalUdhaar: context.totalUdhaarOutstanding }
      };
    } else {
      return {
        answer: lang === 'te' ? 'ప్రస్తుతం ఎవరి వద్ద బాకీ లేదు.' : (lang === 'en' ? 'Currently there are no outstanding debts.' : 'फिलहाल किसी भी ग्राहक की उधारी बाकी नहीं है।'),
        metrics: { totalUdhaar: 0 }
      };
    }
  }

  // 3. Low stock products / कम सामान / స్టాక్ తక్కువ
  if (
    q.includes('low') || q.includes('stock') || q.includes('khatam') ||
    q.includes('kam') || q.includes('running low') || q.includes('taggindi')
  ) {
    if (context.lowStockProducts.length > 0) {
      const itemsList = context.lowStockProducts.map(p => `${p.name} (${p.stock_quantity} ${p.unit} bacha hai)`).join(', ');
      if (lang === 'te') {
        return {
          answer: `ఈ ${context.lowStockProducts.length} వస్తువుల స్టాక్ తక్కువగా ఉంది: ${context.lowStockProducts.map(p => `${p.name} (${p.stock_quantity})`).join(', ')}. దయచేసి రీస్టాక్ ఆర్డర్ ఇవ్వండి.`,
          metrics: { lowStockCount: context.lowStockProducts.length, items: context.lowStockProducts }
        };
      }
      if (lang === 'en') {
        return {
          answer: `There are ${context.lowStockProducts.length} products running low in stock: ${context.lowStockProducts.map(p => `${p.name} (${p.stock_quantity} ${p.unit} remaining, min: ${p.min_stock_level})`).join(', ')}.`,
          metrics: { lowStockCount: context.lowStockProducts.length, items: context.lowStockProducts }
        };
      }
      return {
        answer: `दुकान में इन ${context.lowStockProducts.length} सामानों का स्टॉक खत्म होने वाला है: ${itemsList}। इन्हें जल्द मंगा लें।`,
        metrics: { lowStockCount: context.lowStockProducts.length, items: context.lowStockProducts }
      };
    } else {
      return {
        answer: lang === 'te' ? 'అన్ని వస్తువుల స్టాక్ సరిపడా ఉంది.' : (lang === 'en' ? 'All products are well-stocked above minimum thresholds.' : 'दुकान में सभी सामानों का पर्याप्त स्टॉक उपलब्ध है।'),
        metrics: { lowStockCount: 0 }
      };
    }
  }

  // 4. This week's expenses / हफ्ते का खर्च / ఈ వారం ఖర్చులు
  if (
    q.includes('week') || q.includes('hafte') || q.includes('saptaah') ||
    q.includes('vaaram') || (q.includes('expense') && !q.includes('today') && !q.includes('aaj'))
  ) {
    const categoriesStr = Object.entries(context.expenseByCategory)
      .map(([cat, amt]) => `${cat}: ₹${amt}`)
      .join(', ') || 'General';

    if (lang === 'te') {
      return {
        answer: `ఈ గత 7 రోజుల్లో మొత్తం ఖర్చులు ₹${context.weeklyExpenses}. ఖర్చుల వివరాలు: ${categoriesStr}.`,
        metrics: { weeklyExpenses: context.weeklyExpenses, categories: context.expenseByCategory }
      };
    }
    if (lang === 'en') {
      return {
        answer: `Total expenses for this past week amount to ₹${context.weeklyExpenses}. Breakdown by category: ${categoriesStr}.`,
        metrics: { weeklyExpenses: context.weeklyExpenses, categories: context.expenseByCategory }
      };
    }
    return {
      answer: `इस हफ्ते का कुल दुकान खर्च ₹${context.weeklyExpenses} रहा है। प्रमुख खर्चे: ${categoriesStr}।`,
      metrics: { weeklyExpenses: context.weeklyExpenses, categories: context.expenseByCategory }
    };
  }

  // 5. Yesterday's sales / कल की बिक्री / నిన్నటి అమ్మకాలు
  if (
    q.includes('yesterday') || q.includes('kal') || q.includes('ninna')
  ) {
    if (lang === 'te') {
      return {
        answer: `నిన్న మొత్తం ₹${context.yesterdaySales} అమ్మకాలు జరిగాయి, ఖర్చులు ₹${context.yesterdayExpenses}.`,
        metrics: { yesterdaySales: context.yesterdaySales, yesterdayExpenses: context.yesterdayExpenses }
      };
    }
    if (lang === 'en') {
      return {
        answer: `Yesterday's total sales were ₹${context.yesterdaySales}, with ₹${context.yesterdayExpenses} in expenses.`,
        metrics: { yesterdaySales: context.yesterdaySales, yesterdayExpenses: context.yesterdayExpenses }
      };
    }
    return {
      answer: `कल दुकान की कुल बिक्री ₹${context.yesterdaySales} हुई थी, और कल का खर्च ₹${context.yesterdayExpenses} था।`,
      metrics: { yesterdaySales: context.yesterdaySales, yesterdayExpenses: context.yesterdayExpenses }
    };
  }

  // 6. Today's sales / आज की बिक्री / ఈరోజు అమ్మకాలు
  if (
    q.includes('today') || q.includes('aaj') || q.includes('eeroju') ||
    q.includes('bikri') || q.includes('sales')
  ) {
    if (lang === 'te') {
      return {
        answer: `ఈరోజు ఇప్పటివరకు మొత్తం అమ్మకాలు ₹${context.todaySales} (${context.todayTxCount} లావాదేవీలు). అదనంగా ₹${context.todayUdhaarGiven} ఉధార్ ఇచ్చారు.`,
        metrics: { todaySales: context.todaySales, todayTxCount: context.todayTxCount }
      };
    }
    if (lang === 'en') {
      return {
        answer: `Today's sales total is ₹${context.todaySales} across ${context.todayTxCount} transactions. Additionally, ₹${context.todayUdhaarGiven} was given on credit.`,
        metrics: { todaySales: context.todaySales, todayTxCount: context.todayTxCount }
      };
    }
    return {
      answer: `आज अभी तक कुल ₹${context.todaySales} की बिक्री दर्ज हुई है (${context.todayTxCount} ट्रांजैक्शन)। इसके अलावा ₹${context.todayUdhaarGiven} का माल उधारी पर दिया गया है।`,
      metrics: { todaySales: context.todaySales, todayTxCount: context.todayTxCount }
    };
  }

  // Generic fallback with overall snapshot
  if (lang === 'te') {
    return {
      answer: `మీ దుకాణం తాజా వివరాలు: ఈరోజు అమ్మకాలు ₹${context.todaySales}, ఖర్చులు ₹${context.todayExpenses}, అంచనా లాభం ₹${context.todayNetProfit}, మొత్తం బకాయి ఉధార్ ₹${context.totalUdhaarOutstanding}.`,
      metrics: { todaySales: context.todaySales, netProfit: context.todayNetProfit }
    };
  }
  if (lang === 'en') {
    return {
      answer: `Current store summary: Today's sales ₹${context.todaySales}, expenses ₹${context.todayExpenses}, estimated profit ₹${context.todayNetProfit}, total customer credit outstanding ₹${context.totalUdhaarOutstanding}.`,
      metrics: { todaySales: context.todaySales, netProfit: context.todayNetProfit }
    };
  }
  return {
    answer: `दुकान की स्थिति: आज की बिक्री ₹${context.todaySales}, खर्च ₹${context.todayExpenses}, अनुमानित मुनाफा ₹${context.todayNetProfit}, और ग्राहकों की कुल उधारी ₹${context.totalUdhaarOutstanding} है।`,
    metrics: { todaySales: context.todaySales, netProfit: context.todayNetProfit }
  };
}

/**
 * Handle user question to the AI business assistant.
 */
async function answerBusinessQuestion(question, apiKey, lang = 'hi') {
  const context = getFinancialContext();
  const effectiveApiKey = apiKey || process.env.GEMINI_API_KEY;

  if (effectiveApiKey && effectiveApiKey.trim() !== '') {
    try {
      const genAI = new GoogleGenerativeAI(effectiveApiKey.trim());
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const prompt = `
You are the AI Business Advisor for "DukaanVoice", assisting an Indian Kirana store owner.
Language requested: ${lang === 'hi' ? 'Hindi' : (lang === 'te' ? 'Telugu' : 'English')}

CRITICAL GROUNDING RULES:
- Use ONLY the following verified database facts. Never hallucinate or invent any figures.
- Keep the tone polite, supportive, conversational, and direct for a busy shopkeeper.
- Keep the response short (2-4 sentences max), easy to read or listen aloud.

LIVE STORE DATABASE METRICS:
- Today's Date: ${context.today}
- Today's Sales Revenue: ₹${context.todaySales}
- Today's Operating Expenses: ₹${context.todayExpenses}
- Today's Estimated Net Profit: ₹${context.todayNetProfit}
- Today's Credit (Udhaar) Given: ₹${context.todayUdhaarGiven}
- Today's Credit Repayments Received: ₹${context.todayRepayments}
- Today's Transaction Count: ${context.todayTxCount}
- Yesterday's Sales: ₹${context.yesterdaySales}
- Yesterday's Expenses: ₹${context.yesterdayExpenses}
- Past 7 Days Total Sales: ₹${context.weeklySales}
- Past 7 Days Total Expenses: ₹${context.weeklyExpenses}
- Expense Breakdown: ${JSON.stringify(context.expenseByCategory)}
- Total Customer Udhaar Outstanding: ₹${context.totalUdhaarOutstanding}
- Top Debtor: ${context.topDebtor ? `${context.topDebtor.name} owes ₹${context.topDebtor.balance}` : 'None'}
- Low Stock Items: ${context.lowStockProducts.map(p => `${p.name} (Current: ${p.stock_quantity} ${p.unit}, Min: ${p.min_stock_level})`).join(', ') || 'None'}

USER QUESTION: "${question}"

Provide your grounded answer:
`;

      const result = await model.generateContent(prompt);
      const text = result.response.text().trim();
      return {
        source: 'gemini_ai',
        answer: text,
        contextMetrics: {
          todaySales: context.todaySales,
          todayNetProfit: context.todayNetProfit,
          totalUdhaarOutstanding: context.totalUdhaarOutstanding,
          lowStockCount: context.lowStockProducts.length
        }
      };
    } catch (err) {
      console.warn('Gemini Q&A call failed, using grounded local assistant:', err.message);
    }
  }

  // Local grounded assistant fallback
  const localResult = localAssistantAnswer(question, lang, context);
  return {
    source: 'local_grounded_engine',
    answer: localResult.answer,
    contextMetrics: localResult.metrics
  };
}

module.exports = {
  getFinancialContext,
  answerBusinessQuestion
};
