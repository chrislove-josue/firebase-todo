// Login.jsx
// Formulaire de connexion / inscription avec email et mot de passe.
// On utilise un état "mode" pour éviter le piège classique : cliquer sur
// "Créer un compte" en pensant se connecter, ce qui crée un NOUVEL utilisateur
// (donc un nouvel uid) et fait "disparaître" les données de l'ancien compte.

import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth } from "../firebase";

export default function Login() {
  const [mode, setMode] = useState("connexion"); // "connexion" | "inscription" | "reinitialisation"
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState(""); // message de succès (ex: email envoyé)
  const [chargement, setChargement] = useState(false);

  const gererSoumission = async (e) => {
    e.preventDefault();
    setErreur("");
    setMessage("");
    setChargement(true);
    try {
      if (mode === "connexion") {
        await signInWithEmailAndPassword(auth, email, motDePasse);
      } else if (mode === "inscription") {
        await createUserWithEmailAndPassword(auth, email, motDePasse);
      } else if (mode === "reinitialisation") {
        // Envoie un email contenant un lien pour choisir un nouveau mot de passe.
        // Ce lien est généré et géré entièrement par Firebase (page hébergée par défaut).
        await sendPasswordResetEmail(auth, email);
        setMessage(
          "Email envoyé. Vérifie ta boîte de réception (et tes spams) pour réinitialiser ton mot de passe."
        );
      }
      // Pas besoin de rediriger manuellement pour la connexion/inscription :
      // AuthContext détecte automatiquement le changement via onAuthStateChanged
    } catch (err) {
      setErreur(traduireErreur(err.code));
    } finally {
      setChargement(false);
    }
  };

  const titres = {
    connexion: "Connexion",
    inscription: "Créer un compte",
    reinitialisation: "Mot de passe oublié",
  };

  return (
    <div style={{ maxWidth: 320, margin: "40px auto" }}>
      <h2>{titres[mode]}</h2>

      <form onSubmit={gererSoumission}>
        <input
          type="email"
          placeholder="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ display: "block", width: "100%", marginBottom: 8 }}
        />

        {/* Le mot de passe n'a pas de sens en mode réinitialisation :
            on demande juste l'email pour recevoir le lien */}
        {mode !== "reinitialisation" && (
          <input
            type="password"
            placeholder="mot de passe"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            required
            style={{ display: "block", width: "100%", marginBottom: 8 }}
          />
        )}

        {erreur && <p style={{ color: "red" }}>{erreur}</p>}
        {message && <p style={{ color: "green" }}>{message}</p>}

        <button type="submit" disabled={chargement} style={{ width: "100%" }}>
          {chargement
            ? "..."
            : mode === "connexion"
            ? "Se connecter"
            : mode === "inscription"
            ? "Créer mon compte"
            : "Envoyer le lien de réinitialisation"}
        </button>
      </form>

      <p style={{ marginTop: 12 }}>
        {mode === "connexion" && (
          <>
            Pas encore de compte ?{" "}
            <button onClick={() => setMode("inscription")}>
              Créer un compte
            </button>
            <br />
            <button
              onClick={() => setMode("reinitialisation")}
              style={{ marginTop: 8 }}
            >
              Mot de passe oublié ?
            </button>
          </>
        )}
        {mode === "inscription" && (
          <>
            Déjà un compte ?{" "}
            <button onClick={() => setMode("connexion")}>Se connecter</button>
          </>
        )}
        {mode === "reinitialisation" && (
          <button onClick={() => setMode("connexion")}>
            ← Retour à la connexion
          </button>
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
    case "auth/too-many-requests":
      return "Trop de tentatives. Réessaie dans quelques minutes.";
    default:
      return "Une erreur est survenue. Réessaie.";
  }
}