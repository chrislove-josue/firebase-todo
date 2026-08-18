// firebase.js
// C'est ICI qu'on initialise la connexion entre ton app React et ton projet Firebase.
// Tu récupères ces valeurs dans la console Firebase :
// Console Firebase > Paramètres du projet > Général > "Vos applications" > icône Web

import { initializeApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getStorage, connectStorageEmulator } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBvm69tnHo4ZYwiOBT6JYeEfvJ7eI9i-ZA",
  authDomain: "auth-68eda.firebaseapp.com",
  projectId: "auth-68eda",
  storageBucket: "auth-68eda.firebasestorage.app",
  messagingSenderId: "1003065175730",
  appId: "1:1003065175730:web:c1b1450c1dbf117797a3ab",
  measurementId: "G-C0C17R6MS1"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

if (location.hostname === "localhost") {
  connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "localhost", 8080);
  connectStorageEmulator(storage, "localhost", 9199);
}