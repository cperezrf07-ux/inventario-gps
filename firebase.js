
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCb7m0OTyPOW4PdUyQoYPkDAJEqfIuPhyo",
  authDomain: "inventario-gps-74c15.firebaseapp.com",
  projectId: "inventario-gps-74c15",
  storageBucket: "inventario-gps-74c15.firebasestorage.app",
  messagingSenderId: "1099187218294",
  appId: "1:1099187218294:web:b66c3ca7c3032a7674bc57"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
