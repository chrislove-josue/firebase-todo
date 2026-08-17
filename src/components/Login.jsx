// Login.jsx
// Formulaire de connexion / inscription avec email et mot de passe.
// On utilise un état "mode" pour éviter le piège classique : cliquer sur
// "Créer un compte" en pensant se connecter, ce qui crée un NOUVEL utilisateur
// (donc un nouvel uid) et fait "disparaître" les données de l'ancien compte.

import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { auth } from "../firebase";

export default function Login() {
  const [mode, setMode] = useState("connexion"); // "connexion" ou "inscription"
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  const gererSoumission = async (e) => {
    e.preventDefault();
    setErreur("");
    setChargement(true);
    try {
      if (mode === "connexion") {
        await signInWithEmailAndPassword(auth, email, motDePasse);
      } else {
        await createUserWithEmailAndPassword(auth, email, motDePasse);
      }
      // Pas besoin de rediriger manuellement : AuthContext détecte
      // automatiquement le changement via onAuthStateChanged
    } catch (err) {
      setErreur(traduireErreur(err.code));
    } finally {
      setChargement(false);
    }
  };

  return (
    <div style={{ maxWidth: 320, margin: "40px auto" }}>
      <h2>{mode === "connexion" ? "Connexion" : "Créer un compte"}</h2>

      <form onSubmit={gererSoumission}>
        <input
          type="email"
          placeholder="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ display: "block", width: "100%", marginBottom: 8 }}
        />
        <input
          type="password"
          placeholder="mot de passe"
          value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
          required
          style={{ display: "block", width: "100%", marginBottom: 8 }}
        />
        {erreur && <p style={{ color: "red" }}>{erreur}</p>}
        <button type="submit" disabled={chargement} style={{ width: "100%" }}>
          {chargement
            ? "..."
            : mode === "connexion"
            ? "Se connecter"
            : "Créer mon compte"}
        </button>
      </form>

      <p style={{ marginTop: 12 }}>
        {mode === "connexion" ? (
          <>
            Pas encore de compte ?{" "}
            <button onClick={() => setMode("inscription")}>
              Créer un compte
            </button>
          </>
        ) : (
          <>
            Déjà un compte ?{" "}
            <button onClick={() => setMode("connexion")}>
              Se connecter
            </button>
          </>
        )}
      </p>
    </div>
  );
}

// Petite fonction pour rendre les messages d'erreur Firebase plus lisibles
function traduireErreur(code) {
  switch (code) {
    case "auth/invalid-email":
      return "Adresse email invalide.";
    case "auth/user-not-found":
      return "Aucun compte ne correspond à cet email.";
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Email ou mot de passe incorrect.";
    case "auth/email-already-in-use":
      return "Un compte existe déjà avec cet email. Connecte-toi plutôt.";
    case "auth/weak-password":
      return "Le mot de passe doit contenir au moins 6 caractères.";
    default:
      return "Une erreur est survenue. Réessaie.";
  }
}