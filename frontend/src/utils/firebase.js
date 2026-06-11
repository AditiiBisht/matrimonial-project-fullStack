import { initializeApp } from 'firebase/app';
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';

const firebaseConfig = {
    apiKey: "AIzaSyB8kPf48JYXO1HrXbF7Y-Fta1QFS2qkPsU",
    authDomain: "cafe-database-7b7f1.firebaseapp.com",
    databaseURL: "https://cafe-database-7b7f1-default-rtdb.firebaseio.com",
    projectId: "cafe-database-7b7f1",
    storageBucket: "cafe-database-7b7f1.firebasestorage.app",
    messagingSenderId: "693656128659",
    appId: "1:693656128659:web:85e8e46be68ead7e9a1166",
    measurementId: "G-5B9ME7KKE3"
  };

  const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

export { auth, RecaptchaVerifier, signInWithPhoneNumber };