import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCjCcmijmPcb3JtP_K9DNdfxTuANpRZuaM",
  authDomain: "coursecraft-c3b11.firebaseapp.com",
  projectId: "coursecraft-c3b11",
  storageBucket: "coursecraft-c3b11.firebasestorage.app",
  messagingSenderId: "679572550030",
  appId: "1:679572550030:web:a2262b259bc1c0f1de34df"
};

const app = initializeApp(firebaseConfig);
console.log("Firebase initialized ✅");

export const auth = getAuth(app);