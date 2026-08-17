// AuthContext.jsx
// Pattern TRÈS courant en React + Firebase : un Context qui écoute l'état de connexion
// une seule fois, et le rend disponible partout via useAuth().

import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    // onAuthStateChanged s'exécute automatiquement :
    // - au chargement de l'app (pour savoir si l'utilisateur est déjà connecté)
    // - à chaque connexion / déconnexion
    const unsubscribe = onAuthStateChanged(auth, (utilisateurConnecte) => {
      setUser(utilisateurConnecte);
      setChargement(false);
    });

    // Nettoyage : très important, sinon le listener reste actif même
    // après le démontage du composant (fuite mémoire)
    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user }}>
      {/* On évite d'afficher l'app tant qu'on ne sait pas si l'user est connecté */}
      {!chargement && children}
    </AuthContext.Provider>
  );
}

// Petit hook pratique pour accéder au user n'importe où : const { user } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
