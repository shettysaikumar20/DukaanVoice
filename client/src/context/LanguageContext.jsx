import React, { createContext, useContext, useState, useEffect } from 'react';

const translations = {
  en: {
    app_name: 'DukaanVoice',
    tagline: 'Speak Your Business. Manage It Smarter.',
    welcome: 'Welcome',
    shop_owner: 'Store Manager',
    
    // Navigation
    nav_voice: 'Voice',
    nav_records: 'Records',
    nav_store: 'Store',

    // Voice Page
    voice_title: 'Voice Bookkeeping',
    voice_subtitle: 'Tap the microphone and speak naturally to record sales, credit, expenses, or repayments.',
    mic_idle: 'Tap to Speak',
    mic_listening: 'Listening to your voice... Speak now!',
    mic_processing: 'Understanding transaction...',
    mic_stop: 'Stop & Parse',
    mic_instruction: 'Speak naturally in English, Hindi, or Telugu',
    mic_active: 'Mic Active',
    mic_sample_title: 'Or click any sample command to test:',
    sample_sale: 'Today sales were 500 rupees.',
    sample_udhaar: 'Ramesh took 200 rupees on credit.',
    sample_expense: 'Bought milk for 150 rupees today.',
    sample_repay: 'Suresh repaid his 300 rupees credit.',
    sample_oil: 'Sold 1 bottle mustard oil for 155 rupees.',
    
    // Today's Metrics
    today_sales: "Today's Sales",
    today_expenses: "Today's Expenses",
    estimated_profit: "Estimated Profit",
    total_credit: "Outstanding Credit (Udhaar)",
    total_records: "Total Records",

    // Transaction Details & Form
    detected_transaction: 'Detected Transaction',
    review_and_save: 'Review & Confirm Transaction',
    type: 'Transaction Type',
    type_sale: 'Sale',
    type_expense: 'Expense',
    type_udhaar: 'Credit Given (Udhaar)',
    type_repayment: 'Credit Repayment',
    type_purchase: 'Inventory Purchase',
    amount: 'Amount (₹)',
    customer: 'Customer Name',
    product: 'Product / Item',
    quantity: 'Quantity',
    category: 'Category',
    payment_mode: 'Payment Mode',
    date: 'Date',
    description: 'Description / Note',
    actions: 'Actions',
    confirm_and_save: 'Confirm & Save Transaction',
    cancel: 'Cancel',
    save: 'Save',

    // Records Page
    records_title: 'Store Records & Ledger',
    records_subtitle: 'Complete history of all sales, operating expenses, and customer credit balances.',
    all_transactions: 'All Transactions',
    customer_credit_khata: 'Customer Credit Ledger (Udhaar)',
    search_records: 'Search by customer, product, or note...',
    all_types: 'All Types',
    export_csv: 'Export CSV',
    new_record: '+ New Record',
    no_records: 'No transactions recorded yet.',
    no_records_hint: 'Go to the Voice tab and speak to record your first transaction!',
    no_credit_khata: 'No customer credit records.',
    no_credit_hint: 'When you record credit by voice (e.g., "Ramesh took 200 on credit"), customer accounts appear here automatically.',
    send_whatsapp_reminder: 'Send WhatsApp Reminder',
    view_ledger: 'View Ledger →',
    delete_record_confirm: 'Delete this transaction? Customer balances and inventory adjustments will be reversed.',

    // Store Page
    store_title: 'Store & Inventory',
    store_subtitle: 'Manage products catalog, selling prices, stock quantities, and store settings.',
    tab_products: 'Products & Stock',
    tab_settings: 'Store Profile & Settings',
    add_product: '+ Add New Product',
    product_name: 'Product Name',
    cost_price: 'Cost Price (₹)',
    selling_price: 'Selling Price (₹)',
    current_stock: 'Current Stock',
    adjust_stock: 'Adjust Stock (+/-)',
    low_stock: 'Low Stock',
    in_stock: 'In Stock',
    out_of_stock: 'Out of Stock',
    no_products: 'No products added yet.',
    no_products_hint: 'Click "+ Add New Product" to add items to your store.',

    // Settings
    store_details: 'Store Profile Details',
    store_name: 'Store Name',
    owner_name: 'Owner / Manager Name',
    phone_number: 'Mobile Number',
    language: 'Preferred Language',
    audio_confirmation: 'Voice Confirmation Audio',
    audio_confirmation_desc: 'Read back confirmation aloud after recording a transaction',
    gemini_api_key: 'Gemini AI API Key (Optional)',
    gemini_api_key_desc: 'Leave blank to use the high-precision built-in NLP engine',
    save_settings: 'Save Settings',

    // Modals & Messages
    save_success: 'Transaction saved successfully!',
    delete_success: 'Record deleted and balances updated!',
    mic_blocked_error: 'Microphone access is blocked. Please click the lock or camera icon in your browser address bar and choose "Allow".',
    parse_speech_btn: 'Parse Speech',
    recognized_speech: 'Recognized Speech Text (Editable):'
  },
  hi: {
    app_name: 'DukaanVoice',
    tagline: 'Speak Your Business. Manage It Smarter.',
    welcome: 'Welcome',
    shop_owner: 'Store Manager',
    nav_voice: 'Voice',
    nav_records: 'Records',
    nav_store: 'Store',
    voice_title: 'Voice Bookkeeping',
    voice_subtitle: 'Tap the microphone and speak naturally to record sales, credit, expenses, or repayments.',
    mic_idle: 'Tap to Speak',
    mic_listening: 'Listening... Speak now!',
    mic_processing: 'Understanding transaction...',
    mic_stop: 'Stop & Parse',
    mic_instruction: 'Speak naturally in English, Hindi, or Telugu',
    mic_active: 'Mic Active',
    mic_sample_title: 'Or click any sample command to test:',
    sample_sale: 'Today sales were 500 rupees.',
    sample_udhaar: 'Ramesh took 200 rupees on credit.',
    sample_expense: 'Bought milk for 150 rupees today.',
    sample_repay: 'Suresh repaid his 300 rupees credit.',
    sample_oil: 'Sold 1 bottle mustard oil for 155 rupees.',
    today_sales: "Today's Sales",
    today_expenses: "Today's Expenses",
    estimated_profit: "Estimated Profit",
    total_credit: "Outstanding Credit",
    total_records: "Total Records",
    detected_transaction: 'Detected Transaction',
    review_and_save: 'Review & Confirm Transaction',
    type: 'Transaction Type',
    type_sale: 'Sale',
    type_expense: 'Expense',
    type_udhaar: 'Credit Given (Udhaar)',
    type_repayment: 'Credit Repayment',
    type_purchase: 'Inventory Purchase',
    amount: 'Amount (₹)',
    customer: 'Customer Name',
    product: 'Product / Item',
    quantity: 'Quantity',
    category: 'Category',
    payment_mode: 'Payment Mode',
    date: 'Date',
    description: 'Description / Note',
    actions: 'Actions',
    confirm_and_save: 'Confirm & Save Transaction',
    cancel: 'Cancel',
    save: 'Save',
    records_title: 'Store Records & Ledger',
    records_subtitle: 'Complete history of all sales, operating expenses, and customer credit balances.',
    all_transactions: 'All Transactions',
    customer_credit_khata: 'Customer Credit Ledger',
    search_records: 'Search by customer, product, or note...',
    all_types: 'All Types',
    export_csv: 'Export CSV',
    new_record: '+ New Record',
    no_records: 'No transactions recorded yet.',
    no_records_hint: 'Go to the Voice tab and speak to record your first transaction!',
    no_credit_khata: 'No customer credit records.',
    no_credit_hint: 'When you record credit by voice, customer accounts appear here automatically.',
    send_whatsapp_reminder: 'Send WhatsApp Reminder',
    view_ledger: 'View Ledger →',
    delete_record_confirm: 'Delete this transaction? Customer balances and inventory adjustments will be reversed.',
    store_title: 'Store & Inventory',
    store_subtitle: 'Manage products catalog, selling prices, stock quantities, and store settings.',
    tab_products: 'Products & Stock',
    tab_settings: 'Store Profile & Settings',
    add_product: '+ Add New Product',
    product_name: 'Product Name',
    cost_price: 'Cost Price (₹)',
    selling_price: 'Selling Price (₹)',
    current_stock: 'Current Stock',
    adjust_stock: 'Adjust Stock (+/-)',
    low_stock: 'Low Stock',
    in_stock: 'In Stock',
    out_of_stock: 'Out of Stock',
    no_products: 'No products added yet.',
    no_products_hint: 'Click "+ Add New Product" to add items to your store.',
    store_details: 'Store Profile Details',
    store_name: 'Store Name',
    owner_name: 'Owner / Manager Name',
    phone_number: 'Mobile Number',
    language: 'Preferred Language',
    audio_confirmation: 'Voice Confirmation Audio',
    audio_confirmation_desc: 'Read back confirmation aloud after recording a transaction',
    gemini_api_key: 'Gemini AI API Key (Optional)',
    gemini_api_key_desc: 'Leave blank to use the high-precision built-in NLP engine',
    save_settings: 'Save Settings',
    save_success: 'Transaction saved successfully!',
    delete_success: 'Record deleted and balances updated!',
    mic_blocked_error: 'Microphone access is blocked. Please allow microphone permissions in your browser.',
    parse_speech_btn: 'Parse Speech',
    recognized_speech: 'Recognized Speech Text (Editable):'
  },
  te: {
    app_name: 'DukaanVoice',
    tagline: 'Speak Your Business. Manage It Smarter.',
    welcome: 'Welcome',
    shop_owner: 'Store Manager',
    nav_voice: 'Voice',
    nav_records: 'Records',
    nav_store: 'Store',
    voice_title: 'Voice Bookkeeping',
    voice_subtitle: 'Tap the microphone and speak naturally to record sales, credit, expenses, or repayments.',
    mic_idle: 'Tap to Speak',
    mic_listening: 'Listening... Speak now!',
    mic_processing: 'Understanding transaction...',
    mic_stop: 'Stop & Parse',
    mic_instruction: 'Speak naturally in English, Hindi, or Telugu',
    mic_active: 'Mic Active',
    mic_sample_title: 'Or click any sample command to test:',
    sample_sale: 'Today sales were 500 rupees.',
    sample_udhaar: 'Ramesh took 200 rupees on credit.',
    sample_expense: 'Bought milk for 150 rupees today.',
    sample_repay: 'Suresh repaid his 300 rupees credit.',
    sample_oil: 'Sold 1 bottle mustard oil for 155 rupees.',
    today_sales: "Today's Sales",
    today_expenses: "Today's Expenses",
    estimated_profit: "Estimated Profit",
    total_credit: "Outstanding Credit",
    total_records: "Total Records",
    detected_transaction: 'Detected Transaction',
    review_and_save: 'Review & Confirm Transaction',
    type: 'Transaction Type',
    type_sale: 'Sale',
    type_expense: 'Expense',
    type_udhaar: 'Credit Given (Udhaar)',
    type_repayment: 'Credit Repayment',
    type_purchase: 'Inventory Purchase',
    amount: 'Amount (₹)',
    customer: 'Customer Name',
    product: 'Product / Item',
    quantity: 'Quantity',
    category: 'Category',
    payment_mode: 'Payment Mode',
    date: 'Date',
    description: 'Description / Note',
    actions: 'Actions',
    confirm_and_save: 'Confirm & Save Transaction',
    cancel: 'Cancel',
    save: 'Save',
    records_title: 'Store Records & Ledger',
    records_subtitle: 'Complete history of all sales, operating expenses, and customer credit balances.',
    all_transactions: 'All Transactions',
    customer_credit_khata: 'Customer Credit Ledger',
    search_records: 'Search by customer, product, or note...',
    all_types: 'All Types',
    export_csv: 'Export CSV',
    new_record: '+ New Record',
    no_records: 'No transactions recorded yet.',
    no_records_hint: 'Go to the Voice tab and speak to record your first transaction!',
    no_credit_khata: 'No customer credit records.',
    no_credit_hint: 'When you record credit by voice, customer accounts appear here automatically.',
    send_whatsapp_reminder: 'Send WhatsApp Reminder',
    view_ledger: 'View Ledger →',
    delete_record_confirm: 'Delete this transaction? Customer balances and inventory adjustments will be reversed.',
    store_title: 'Store & Inventory',
    store_subtitle: 'Manage products catalog, selling prices, stock quantities, and store settings.',
    tab_products: 'Products & Stock',
    tab_settings: 'Store Profile & Settings',
    add_product: '+ Add New Product',
    product_name: 'Product Name',
    cost_price: 'Cost Price (₹)',
    selling_price: 'Selling Price (₹)',
    current_stock: 'Current Stock',
    adjust_stock: 'Adjust Stock (+/-)',
    low_stock: 'Low Stock',
    in_stock: 'In Stock',
    out_of_stock: 'Out of Stock',
    no_products: 'No products added yet.',
    no_products_hint: 'Click "+ Add New Product" to add items to your store.',
    store_details: 'Store Profile Details',
    store_name: 'Store Name',
    owner_name: 'Owner / Manager Name',
    phone_number: 'Mobile Number',
    language: 'Preferred Language',
    audio_confirmation: 'Voice Confirmation Audio',
    audio_confirmation_desc: 'Read back confirmation aloud after recording a transaction',
    gemini_api_key: 'Gemini AI API Key (Optional)',
    gemini_api_key_desc: 'Leave blank to use the high-precision built-in NLP engine',
    save_settings: 'Save Settings',
    save_success: 'Transaction saved successfully!',
    delete_success: 'Record deleted and balances updated!',
    mic_blocked_error: 'Microphone access is blocked. Please allow microphone permissions in your browser.',
    parse_speech_btn: 'Parse Speech',
    recognized_speech: 'Recognized Speech Text (Editable):'
  }
};

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  // Default and priority language is English
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('dukaanvoice_lang') || 'en';
  });

  const [voiceFeedbackEnabled, setVoiceFeedbackEnabled] = useState(() => {
    const val = localStorage.getItem('dukaanvoice_tts');
    return val !== null ? val === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem('dukaanvoice_lang', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('dukaanvoice_tts', voiceFeedbackEnabled);
  }, [voiceFeedbackEnabled]);

  const t = (key) => {
    const langDict = translations[language] || translations.en;
    return langDict[key] || translations.en[key] || key;
  };

  // Web Speech Synthesis (TTS) Helper
  const speakText = (text, forcedLang) => {
    if (!voiceFeedbackEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const targetLang = forcedLang || language;
      
      if (targetLang === 'hi') {
        utterance.lang = 'hi-IN';
      } else if (targetLang === 'te') {
        utterance.lang = 'te-IN';
      } else {
        utterance.lang = 'en-IN';
      }
      
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis error:', e);
    }
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        speakText,
        voiceFeedbackEnabled,
        setVoiceFeedbackEnabled,
        translations
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}
