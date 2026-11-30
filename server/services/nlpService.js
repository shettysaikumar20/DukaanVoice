const { GoogleGenerativeAI } = require('@google/generative-ai');

// Indian number & currency words mapping for Hindi/Telugu/English spoken numbers
const numberWords = {
  'ek': 1, 'do': 2, 'teen': 3, 'char': 4, 'paanch': 5, 'panch': 5,
  'chhe': 6, 'saat': 7, 'aath': 8, 'nau': 9, 'das': 10,
  'sau': 100, 'ek sau': 100, 'do sau': 200, 'teen sau': 300, 'char sau': 400, 'paanch sau': 500,
  'hazaar': 1000, 'hazar': 1000, 'ek hazaar': 1000, 'do hazaar': 2000,
  'okati': 1, 'rendu': 2, 'moodu': 3, 'naalugu': 4, 'aidu': 5,
  'aaru': 6, 'yedu': 7, 'enimidi': 8, 'tommidi': 9, 'padi': 10,
  'vanda': 100, 'veye': 1000
};

/**
 * Robust regex & keyword-based fallback parser for Indian Kirana voice commands.
 * Handles Hindi, Hinglish, Telugu, and English.
 */
function localRuleBasedParser(text, customers = [], products = []) {
  const clean = text.trim();
  const lower = clean.toLowerCase();

  let type = 'sale'; // default
  let amount = 0;
  let customerName = null;
  let customerId = null;
  let productName = null;
  let productId = null;
  let quantity = 1;
  let category = 'General';
  let description = '';

  // 1. Amount Extraction
  // Look for ₹500, Rs 500, Rs. 500, 500 rupaye, 500 rs, 500 bucks, 500 rupayalu
  const amountMatch = lower.match(/(?:(?:rs\.?|inr|₹)\s*(\d+(?:\.\d+)?))|(?:(\d+(?:\.\d+)?)\s*(?:rupaye|rupees|rupayalu|rs\.?|bucks|₹|\/-)?)/i);
  if (amountMatch) {
    amount = parseFloat(amountMatch[1] || amountMatch[2]);
  } else {
    // Try simple number match
    const simpleNum = lower.match(/\b\d+(\.\d+)?\b/);
    if (simpleNum) {
      amount = parseFloat(simpleNum[0]);
    } else {
      // Look for Hindi/Telugu number words
      for (const [word, val] of Object.entries(numberWords)) {
        if (lower.includes(word)) {
          amount = val;
          break;
        }
      }
    }
  }

  // 2. Customer Name Matching
  // First match against existing DB customers
  for (const c of customers) {
    const custRegex = new RegExp(`\\b${c.name.toLowerCase()}\\b`, 'i');
    if (custRegex.test(lower)) {
      customerName = c.name;
      customerId = c.id;
      break;
    }
  }

  // If no existing customer matched, try to extract common Indian name pattern
  if (!customerName) {
    const namePattern = lower.match(/(?:se|ne|ko|ki|garu|bhai|ji|uncle|behen)?\s*([a-z]+)\s*(?:ne|se|ko|garu|bhai|ji|uncle)?\s*(?:\d+|udhaar|appu|repay|wapas)/i);
    if (namePattern && namePattern[1]) {
      const candidate = namePattern[1].trim();
      const skipWords = ['aaj', 'kal', 'eeroju', 'ninna', 'total', 'cash', 'upi', 'credit', 'dukaan', 'counter', 'milk', 'sugar', 'rice', 'oil'];
      if (!skipWords.includes(candidate) && candidate.length > 2) {
        customerName = candidate.charAt(0).toUpperCase() + candidate.slice(1);
      }
    }
  }

  // 3. Product Matching
  for (const p of products) {
    const pKeywords = p.name.toLowerCase().split(/[\s(/)]+/).filter(w => w.length > 2);
    for (const kw of pKeywords) {
      if (lower.includes(kw)) {
        productName = p.name;
        productId = p.id;
        category = p.category || 'Groceries';
        break;
      }
    }
    if (productName) break;
  }

  // Generic product keywords
  if (!productName) {
    if (lower.includes('milk') || lower.includes('doodh') || lower.includes('paalu')) {
      productName = 'Milk';
      category = 'Dairy';
    } else if (lower.includes('rice') || lower.includes('chawal') || lower.includes('biyyam')) {
      productName = 'Rice';
      category = 'Grains';
    } else if (lower.includes('sugar') || lower.includes('cheeni') || lower.includes('panchadara')) {
      productName = 'Sugar';
      category = 'Groceries';
    } else if (lower.includes('oil') || lower.includes('tel') || lower.includes('noone')) {
      productName = 'Cooking Oil';
      category = 'Cooking Oil';
    } else if (lower.includes('biscuit') || lower.includes('parle') || lower.includes('namkeen')) {
      productName = 'Biscuits / Snacks';
      category = 'Snacks';
    } else if (lower.includes('chai') || lower.includes('tea') || lower.includes('samosa') || lower.includes('coffee')) {
      productName = 'Tea & Snacks';
      category = 'Tea & Snacks';
    } else if (lower.includes('bijli') || lower.includes('bill') || lower.includes('current')) {
      productName = 'Electricity Bill';
      category = 'Utilities';
    }
  }

  // 4. Quantity detection
  const qtyMatch = lower.match(/(\d+)\s*(?:packet|pkt|kg|kilo|litre|ltr|piece|bag|bottle|dabbe)/i);
  if (qtyMatch) {
    quantity = parseFloat(qtyMatch[1]);
  }

  // 5. Transaction Type Determination
  // Repayment indicators:
  if (
    lower.includes('wapas') || lower.includes('chukaya') || lower.includes('tirigi') ||
    lower.includes('repaid') || lower.includes('repayment') || lower.includes('jama kiya') ||
    lower.includes('clear kiya') || lower.includes('settled') || lower.includes('repay')
  ) {
    type = 'repayment';
    category = 'Credit Repayment';
    description = customerName
      ? `${customerName} credit repayment`
      : 'Customer credit repayment';
  }
  // Credit given:
  else if (
    lower.includes('udhaar') || lower.includes('udhar') || lower.includes('appu') ||
    lower.includes('credit') || lower.includes('khate') || lower.includes('baaki') ||
    lower.includes('debt')
  ) {
    type = 'udhaar';
    category = category || 'Customer Credit';
    description = customerName
      ? `${customerName} credit purchase`
      : 'Credit given to customer';
  }
  // Expense indicators:
  else if (
    lower.includes('kharcha') || lower.includes('karchu') || lower.includes('expense') ||
    lower.includes('bijli') || lower.includes('bill') || lower.includes('petrol') ||
    lower.includes('bhada') || lower.includes('rent') || lower.includes('kiraya') ||
    (lower.includes('kharida') && !lower.includes('stock') && !lower.includes('mandi') && !lower.includes('wholesale')) ||
    lower.includes('tea') || lower.includes('coffee')
  ) {
    type = 'expense';
    category = category || 'Store Expense';
    description = productName ? `${productName} expense` : 'Store operating expense';
  }
  // Wholesale purchase / Stock restock:
  else if (
    lower.includes('stock') || lower.includes('wholesale') || lower.includes('mandi') ||
    lower.includes('supplier') || lower.includes('restock')
  ) {
    type = 'purchase';
    category = 'Inventory Purchase';
    description = productName ? `${productName} wholesale purchase` : 'Inventory restock purchase';
  }
  // Otherwise default to Sale:
  else {
    type = 'sale';
    description = productName
      ? `${productName} ${quantity > 1 ? quantity + ' qty ' : ''}sale`
      : 'Store counter sale';
  }

  // Payment mode detection
  let paymentMode = 'cash';
  if (type === 'udhaar') {
    paymentMode = 'credit';
  } else if (lower.includes('upi') || lower.includes('paytm') || lower.includes('phonepe') || lower.includes('gpay') || lower.includes('online') || lower.includes('qr')) {
    paymentMode = 'upi';
  } else if (lower.includes('bank') || lower.includes('cheque') || lower.includes('transfer')) {
    paymentMode = 'bank';
  }

  // Construct audio spoken feedback in clean English
  let audioText = '';
  if (type === 'sale') {
    audioText = `Sale of ₹${amount} recorded successfully.`;
  } else if (type === 'udhaar') {
    audioText = `₹${amount} credit recorded for ${customerName || 'customer'}.`;
  } else if (type === 'repayment') {
    audioText = `Repayment of ₹${amount} recorded for ${customerName || 'customer'}.`;
  } else if (type === 'expense') {
    audioText = `Expense of ₹${amount} recorded.`;
  } else {
    audioText = `Transaction of ₹${amount} saved successfully.`;
  }

  return {
    source: 'local_nlp_engine',
    confidence: 0.92,
    parsed: {
      type,
      amount,
      customer_id: customerId,
      customer_name: customerName,
      product_id: productId,
      product_name: productName,
      quantity,
      category,
      payment_mode: paymentMode,
      description,
      date: new Date().toISOString().slice(0, 10),
      voice_text: clean,
      audio_feedback: audioText
    }
  };
}

/**
 * Main parse voice command function using Gemini API if key provided,
 * falling back gracefully to local Indian Kirana NLP engine.
 */
async function parseVoiceCommand(text, apiKey, customers = [], products = []) {
  if (!text || text.trim() === '') {
    throw new Error('No speech text provided');
  }

  const effectiveApiKey = apiKey || process.env.GEMINI_API_KEY;

  if (effectiveApiKey && effectiveApiKey.trim() !== '') {
    try {
      const genAI = new GoogleGenerativeAI(effectiveApiKey.trim());
      // Prefer gemini-1.5-flash or gemini-2.0-flash
      const model = genAI.getGenerativeModel({
        model: 'gemini-1.5-flash',
        generationConfig: { responseMimeType: 'application/json' }
      });

      const customerNames = customers.map(c => `${c.name} (id:${c.id})`).join(', ');
      const productNames = products.map(p => `${p.name} (id:${p.id})`).join(', ');

      const prompt = `
You are the AI assistant for "DukaanVoice", an Indian Kirana (grocery) shop bookkeeping app.
The shopkeeper spoke the following command (which may be in Hindi, Hinglish, English, or Telugu):
"${text}"

Known Customers in database: [${customerNames}]
Known Products in database: [${productNames}]

Extract transaction details into this EXACT JSON structure:
{
  "type": "sale" | "expense" | "udhaar" | "repayment" | "purchase",
  "amount": number (positive float, 0 if unable to detect),
  "customer_id": number or null,
  "customer_name": string or null,
  "product_id": number or null,
  "product_name": string or null,
  "quantity": number (default 1),
  "category": string (e.g. "Groceries", "Dairy", "Snacks", "Utilities", "Shop Expense", "Udhaar Settlement"),
  "payment_mode": "cash" | "upi" | "credit" | "bank",
  "description": string (short human readable description),
  "audio_feedback": string (brief friendly Hindi/English confirmation message to speak back to the shopkeeper)
}

Notes for Indian Kirana context:
- "udhaar liya", "khate me likho", "appu teesukunnadu" => type is "udhaar" (credit given to customer, payment_mode="credit")
- "udhaar wapas diya", "chukaya", "jama kiya", "appu tirigi ichadu" => type is "repayment" (customer clearing past credit)
- "sales hui", "becha", "bikri", "ammamu" => type is "sale"
- "kharida" (milk, chai, bijli) => type is "expense" (unless it's wholesale shop inventory restock => "purchase")
Match existing customer_id and product_id whenever possible.
Return ONLY the raw JSON object.
`;

      const result = await model.generateContent(prompt);
      const responseText = result.response.text();
      const parsedData = JSON.parse(responseText);

      return {
        source: 'gemini_ai',
        confidence: 0.98,
        parsed: {
          type: parsedData.type || 'sale',
          amount: parseFloat(parsedData.amount) || 0,
          customer_id: parsedData.customer_id || null,
          customer_name: parsedData.customer_name || null,
          product_id: parsedData.product_id || null,
          product_name: parsedData.product_name || null,
          quantity: parseFloat(parsedData.quantity) || 1,
          category: parsedData.category || 'General',
          payment_mode: parsedData.payment_mode || (parsedData.type === 'udhaar' ? 'credit' : 'cash'),
          description: parsedData.description || text,
          date: new Date().toISOString().slice(0, 10),
          voice_text: text,
          audio_feedback: parsedData.audio_feedback || `₹${parsedData.amount || 0} ka transaction record ho gaya.`
        }
      };
    } catch (err) {
      console.warn('Gemini API call failed or timed out, falling back to local NLP engine:', err.message);
      // Fall through to local parser
    }
  }

  // Local fallback engine
  return localRuleBasedParser(text, customers, products);
}

module.exports = {
  parseVoiceCommand,
  localRuleBasedParser
};
