import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDfLDSC-Q7-0Ni7myAhBcse-Gl2RNTJLbg",
  authDomain: "tangkapbintangpt3.firebaseapp.com",
  projectId: "tangkapbintangpt3",
  storageBucket: "tangkapbintangpt3.firebasestorage.app",
  messagingSenderId: "875681393277",
  appId: "1:875681393277:web:519e7429a638784d97df14"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export { app, db, auth };
