import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: 'AIzaSyCTX33ibYVGa_Dl3CD50j0g-4baYoSGD_A',
  authDomain: 'stockwise-b91fc.firebaseapp.com',
  projectId: 'stockwise-b91fc',
  storageBucket: 'stockwise-b91fc.firebasestorage.app',
  messagingSenderId: '238160153578',
  appId: '1:238160153578:web:fc3140c9278a277230c093',
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
export const db = getFirestore(app);