import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const StoreContext = createContext();

export function StoreProvider({ children }) {
  const [storeSettings, setStoreSettings] = useState({
    store_name: 'Shree Ganesh Kirana Store',
    owner_name: 'Rajesh Kumar',
    phone: '9876543210',
    currency: 'INR',
    hasApiKey: false
  });
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  }, []);

  const triggerRefresh = useCallback(() => {
    setRefreshTrigger(prev => prev + 1);
  }, []);

  // Fetch settings and dashboard summary
  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        const [settingsRes, dashboardRes] = await Promise.all([
          fetch('/api/settings').then(r => r.json()),
          fetch('/api/analytics/dashboard').then(r => r.json())
        ]);

        if (isMounted) {
          if (settingsRes.success) {
            setStoreSettings(settingsRes.data);
          }
          if (dashboardRes.success) {
            setDashboardData(dashboardRes.data);
          }
        }
      } catch (err) {
        console.error('Failed to load initial store data:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadData();
    return () => { isMounted = false; };
  }, [refreshTrigger]);

  return (
    <StoreContext.Provider
      value={{
        storeSettings,
        setStoreSettings,
        dashboardData,
        loading,
        triggerRefresh,
        showToast,
        toast
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within StoreProvider');
  }
  return context;
}
