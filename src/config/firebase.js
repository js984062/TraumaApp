// src/config/firebase.js
import { initializeApp } from "firebase/app";
// Cambiamos getAuth por initializeAuth para configurar el almacenamiento
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from "firebase/firestore";
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyAwNbCdTF3ZLMGP0uIdbKIjSO26Rn1dY8U",
  authDomain: "traumaapp-a29fd.firebaseapp.com",
  projectId: "traumaapp-a29fd",
  storageBucket: "traumaapp-a29fd.firebasestorage.app",
  messagingSenderId: "354311708720",
  appId: "1:354311708720:web:3d2d30fcb0ef3a7bb88df5"
};

const app = initializeApp(firebaseConfig);

// Configuración especial para React Native (Persistencia)
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

export const database = getFirestore(app);