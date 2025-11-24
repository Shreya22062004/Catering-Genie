// Import the functions you need from the SDKs you need

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-firestore.js";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyC3hNN8XMNbJPF_RMnYActL4EVePVztbmg",
  authDomain: "catering-reservation-3b8ea.firebaseapp.com",
  projectId: "catering-reservation-3b8ea",
  storageBucket: "catering-reservation-3b8ea.firebasestorage.app",
  messagingSenderId: "365091548016",
  appId: "1:365091548016:web:02647a0eee93c6aa943db5",
  measurementId: "G-001Z748BCX"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);