// Login.jsx
// Formulaire de connexion / inscription / réinitialisation, stylé avec Tailwind.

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
  const [message, setMessage] = useState("");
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
        await sendPasswordResetEmail(auth, email);
        setMessage(
          "Email envoyé. Vérifie ta boîte de réception (et tes spams)."
        );
      }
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
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm">
        {/* En-tête */}
        <div className="mb-8 text-center">
          <h1 className="text-xl font-semibold text-slate-900">
            {titres[mode]}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {mode === "connexion" && "Accède à tes tâches"}
            {mode === "inscription" && "Quelques secondes suffisent"}
            {mode === "reinitialisation" &&
              "On t'envoie un lien pour repartir"}
          </p>
        </div>

        {/* Carte */}
        <form
          onSubmit={gererSoumission}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="toi@exemple.com"
            className="mb-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
          />

          {mode !== "reinitialisation" && (
            <>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Mot de passe
              </label>
              <input
                type="password"
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                required
                placeholder="••••••••"
                className="mb-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
              />
            </>
          )}

          {erreur && (
            <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {erreur}
            </p>
          )}
          {message && (
            <p className="mb-4 rounded-lg bg-teal-50 px-3 py-2 text-sm text-teal-700">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={chargement}
            className="w-full rounded-lg bg-teal-700 py-2.5 text-sm font-medium text-white transition hover:bg-teal-800 disabled:opacity-60"
          >
            {chargement
              ? "Un instant..."
              : mode === "connexion"
              ? "Se connecter"
              : mode === "inscription"
              ? "Créer mon compte"
              : "Envoyer le lien"}
          </button>
        </form>

        {/* Liens secondaires */}
        <div className="mt-4 text-center text-sm text-slate-600">
          {mode === "connexion" && (
            <div className="space-y-2">
              <p>
                Pas encore de compte ?{" "}
                <button
                  onClick={() => setMode("inscription")}
                  className="font-medium text-teal-700 hover:underline"
                >
                  Créer un compte
                </button>
              </p>
              <button
                onClick={() => setMode("reinitialisation")}
                className="text-slate-500 hover:text-slate-700 hover:underline"
              >
                Mot de passe oublié ?
              </button>
            </div>
          )}
          {mode === "inscription" && (
            <p>
              Déjà un compte ?{" "}
              <button
                onClick={() => setMode("connexion")}
                className="font-medium text-teal-700 hover:underline"
              >
                Se connecter
              </button>
            </p>
          )}
          {mode === "reinitialisation" && (
            <button
              onClick={() => setMode("connexion")}
              className="font-medium text-teal-700 hover:underline"
            >
              ← Retour à la connexion
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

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