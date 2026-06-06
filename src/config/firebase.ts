import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';

// Your web app's Firebase configuration
// Replace these with your actual keys from Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyCdEHwmxApNrW1VRbfI4XUJvLiLyUDqjxc",
  authDomain: "shoppingqr-94bb1.firebaseapp.com",
  projectId: "shoppingqr-94bb1",
  storageBucket: "shoppingqr-94bb1.firebasestorage.app",
  messagingSenderId: "51863543858",
  appId: "1:51863543858:web:005c4e223654f4bb2d9c2b",
  measurementId: "G-Q7224KXTZ6"
};

// Initialize Firebase safely
let app;
let authInstance: any = null;

try {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  authInstance = getAuth(app);
} catch (error) {
  console.warn("Firebase initialization error. Make sure to add valid keys in firebase.ts", error);
}

export const auth = authInstance;
export default app;
