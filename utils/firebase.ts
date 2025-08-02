// utils/firebase.ts
import { initializeApp } from 'firebase/app';
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyA76U4Ss3peFuNMsfdat16BkPS0lpicSag",
  authDomain: "eunoia-fada.firebaseapp.com",
  projectId: "eunoia-fada",
  storageBucket: "eunoia-fada.firebasestorage.app",
  messagingSenderId: "1021972647228",
  appId: "1:1021972647228:web:2f24980ea83ec9e461e239",
  measurementId: "G-1QQ4JSX26K"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// const analytics = getAnalytics(app);
const db = getFirestore(app);
export { db };
