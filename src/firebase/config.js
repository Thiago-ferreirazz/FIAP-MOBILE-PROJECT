import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyDxG-k94JFIHwBUvia7xW6-ycR-TjoAgQs",
  authDomain: "fiap-mobile-app.firebaseapp.com",
  databaseURL: "https://fiap-mobile-app-default-rtdb.firebaseio.com",
  projectId: "fiap-mobile-app",
  storageBucket: "fiap-mobile-app.firebasestorage.app",
  messagingSenderId: "630889120533",
  appId: "1:630889120533:web:327b8b5e6dfc80f5965f1c"

};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

export { auth, db };
