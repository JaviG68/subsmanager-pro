import { useState, useEffect, useCallback, useMemo } from 'react';
import { firebaseService } from '../services/firebase';
import { getMonthlyAmount, isUpcoming } from '../models/subscription';

const STORAGE_KEY = 'subsmanager_subscriptions';

export const useSubscriptions = (user) => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const isFirebaseConnected = user && firebaseService.isConfigured && user.uid !== 'demo-user';

  useEffect(() => {
    if (isFirebaseConnected) {
      setLoading(true);
      const unsubscribe = firebaseService.firestore.subscribeToSubscriptions(
        user.uid,
        async (subs) => {
          if (subs.length === 0) {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
              try {
                const localSubs = JSON.parse(stored);
                if (localSubs.length > 0) {
                  for (const sub of localSubs) {
                    await firebaseService.firestore.addSubscription(user.uid, sub);
                  }
                  localStorage.removeItem(STORAGE_KEY);
                }
              } catch (e) {
                console.error('Error migrating local data:', e);
              }
            }
          }
          setSubscriptions(subs);
          setLoading(false);
        }
      );
      return () => unsubscribe();
    } else {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          setSubscriptions(JSON.parse(stored));
        } catch (e) {
          console.error('Error parsing stored subscriptions:', e);
        }
      }
      setLoading(false);
    }
  }, [user, isFirebaseConnected]);

  useEffect(() => {
    if (!isFirebaseConnected && !loading) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(subscriptions));
    }
  }, [subscriptions, isFirebaseConnected, loading]);

  const addSubscription = useCallback(async (data) => {
    const newSub = { ...data, createdAt: new Date().toISOString() };
    
    if (isFirebaseConnected) {
      await firebaseService.firestore.addSubscription(user.uid, newSub);
    } else {
      const id = Math.random().toString(36).substring(2, 15);
      setSubscriptions(prev => [...prev, { ...newSub, id }]);
    }
  }, [user, isFirebaseConnected]);

  const updateSubscription = useCallback(async (id, data) => {
    const updatedData = { ...data, updatedAt: new Date().toISOString() };
    if (isFirebaseConnected) {
      await firebaseService.firestore.updateSubscription(user.uid, id, updatedData);
    } else {
      setSubscriptions(prev => prev.map(sub => 
        sub.id === id ? { ...sub, ...updatedData } : sub
      ));
    }
  }, [user, isFirebaseConnected]);

  const deleteSubscription = useCallback(async (id) => {
    if (isFirebaseConnected) {
      await firebaseService.firestore.deleteSubscription(user.uid, id);
    } else {
      setSubscriptions(prev => prev.filter(sub => sub.id !== id));
    }
  }, [user, isFirebaseConnected]);

  const deleteAllSubscriptions = useCallback(async () => {
    if (isFirebaseConnected) {
      const ref = firebaseService.firestore.subscriptionsRef(user.uid);
      // Implement bulk delete for firebase
      for (const sub of subscriptions) {
        await firebaseService.firestore.deleteSubscription(user.uid, sub.id);
      }
    } else {
      setSubscriptions([]);
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [user, isFirebaseConnected, subscriptions]);

  const importSubscriptions = useCallback(async (newSubs) => {
    if (isFirebaseConnected) {
      for (const sub of newSubs) {
        await firebaseService.firestore.addSubscription(user.uid, sub);
      }
    } else {
      const imported = newSubs.map(sub => ({
        ...sub,
        id: Math.random().toString(36).substring(2, 15),
      }));
      setSubscriptions(prev => [...prev, ...imported]);
    }
  }, [user, isFirebaseConnected]);

  const metrics = useMemo(() => {
    const monthly = subscriptions.reduce((acc, s) => acc + getMonthlyAmount(s), 0);
    const yearly = monthly * 12;
    
    const upcoming = subscriptions
      .filter(s => isUpcoming(s, 7))
      .sort((a, b) => new Date(a.nextDate) - new Date(b.nextDate));
    
    return {
      monthly: Math.round(monthly * 100) / 100,
      yearly: Math.round(yearly * 100) / 100,
      count: subscriptions.length,
      upcomingCount: upcoming.length,
      upcoming,
    };
  }, [subscriptions]);

  const byCategory = useMemo(() => {
    return subscriptions.reduce((acc, s) => {
      const monthly = getMonthlyAmount(s);
      acc[s.category] = (acc[s.category] || 0) + monthly;
      return acc;
    }, {});
  }, [subscriptions]);

  const byCategoryYearly = useMemo(() => {
    return subscriptions.reduce((acc, s) => {
      const monthly = getMonthlyAmount(s);
      acc[s.category] = (acc[s.category] || 0) + (monthly * 12);
      return acc;
    }, {});
  }, [subscriptions]);

  return {
    subscriptions,
    loading,
    error,
    metrics,
    byCategory,
    byCategoryYearly,
    addSubscription,
    updateSubscription,
    deleteSubscription,
    deleteAllSubscriptions,
    importSubscriptions,
  };
};

export default useSubscriptions;
