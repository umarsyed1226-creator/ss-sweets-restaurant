import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCfV_9YyYukyCxpccGG4mhvjsrX9zLeuyU",
  authDomain: "ss-sweetss.firebaseapp.com",
  projectId: "ss-sweetss",
  storageBucket: "ss-sweetss.firebasestorage.app",
  messagingSenderId: "165364444737",
  appId: "1:165364444737:web:7fc8bb6c98ee152e5fa0c0",
  measurementId: "G-W694MRMBXP"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// Request profile and email scopes
googleProvider.addScope("profile");
googleProvider.addScope("email");

export { app, auth, db, googleProvider, signInWithPopup };
