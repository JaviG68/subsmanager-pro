import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, doc, addDoc, updateDoc, deleteDoc, onSnapshot, query, where } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

const isConfigured = firebaseConfig.apiKey && firebaseConfig.projectId;

let app = null;
let auth = null;
let db = null;

if (isConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (error) {
    console.error('Firebase initialization error:', error);
  }
}

export const firebaseService = {
  isConfigured,
  
  auth: {
    currentUser: auth?.currentUser || null,
    
    onAuthStateChanged: (callback) => {
      if (!auth) {
        callback(null);
        return () => {};
      }
      return onAuthStateChanged(auth, callback);
    },
    
    signInWithEmail: async (email, password) => {
      if (!auth) throw new Error('Firebase not configured');
      return signInWithEmailAndPassword(auth, email, password);
    },
    
    signUpWithEmail: async (email, password) => {
      if (!auth) throw new Error('Firebase not configured');
      return createUserWithEmailAndPassword(auth, email, password);
    },
    
    signInWithGoogle: async () => {
      if (!auth) throw new Error('Firebase not configured');
      const provider = new GoogleAuthProvider();
      return signInWithPopup(auth, provider);
    },
    
    signOut: async () => {
      if (!auth) return;
      return signOut(auth);
    },
  },

  firestore: {
    subscriptionsRef: (userId) => {
      if (!db) return null;
      return collection(db, 'artifacts', 'subsmanager-pro', 'users', userId, 'subscriptions');
    },

    subscribeToSubscriptions: (userId, callback) => {
      if (!db) {
        callback([]);
        return () => {};
      }
      const ref = collection(db, 'artifacts', 'subsmanager-pro', 'users', userId, 'subscriptions');
      return onSnapshot(ref, (snapshot) => {
        const subs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(subs);
      });
    },

    addSubscription: async (userId, data) => {
      if (!db) throw new Error('Firebase not configured');
      const ref = collection(db, 'artifacts', 'subsmanager-pro', 'users', userId, 'subscriptions');
      return addDoc(ref, data);
    },

    updateSubscription: async (userId, subId, data) => {
      if (!db) throw new Error('Firebase not configured');
      const ref = doc(db, 'artifacts', 'subsmanager-pro', 'users', userId, 'subscriptions', subId);
      return updateDoc(ref, data);
    },

    deleteSubscription: async (userId, subId) => {
      if (!db) throw new Error('Firebase not configured');
      const ref = doc(db, 'artifacts', 'subsmanager-pro', 'users', userId, 'subscriptions', subId);
      return deleteDoc(ref);
    },

    deleteAllSubscriptions: async (userId) => {
      if (!db) throw new Error('Firebase not configured');
      const ref = collection(db, 'artifacts', 'subsmanager-pro', 'users', userId, 'subscriptions');
      const snapshot = await onSnapshot(ref);
      const deletes = snapshot.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(deletes);
    },
  },
};

export default firebaseService;
