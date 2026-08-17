// Login.jsx
// Formulaire simple pour créer un compte ou se connecter avec email/mot de passe.

import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { auth } from "../firebase";

export default function Login() {
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState("");

  const gererInscription = async () => {
    try {
      await createUserWithEmailAndPassword(auth, email, motDePasse);
      // Pas besoin de rediriger manuellement : AuthContext détecte
      // automatiquement le changement via onAuthStateChanged
    } catch (e) {
      setErreur(e.message);
    }
  };

  const gererConnexion = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, motDePasse);
    } catch (e) {
      setErreur(e.message);
    }
  };

  return (
    <div style={{ maxWidth: 320, margin: "40px auto" }}>
      <h2>Connexion</h2>
      <input
        type="email"
        placeholder="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{ display: "block", width: "100%", marginBottom: 8 }}
      />
      <input
        type="password"
        placeholder="mot de passe"
        value={motDePasse}
        onChange={(e) => setMotDePasse(e.target.value)}
        style={{ display: "block", width: "100%", marginBottom: 8 }}
      />
      {erreur && <p style={{ color: "red" }}>{erreur}</p>}
      <button onClick={gererConnexion}>Se connecter</button>
      <button onClick={gererInscription}>Créer un compte</button>
    </div>
  );
}
