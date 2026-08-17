// TodoList.jsx
// CRUD complet avec Firestore :
// - CREATE : ajouterTache()
// - READ   : useEffect + onSnapshot (lecture temps réel)
// - UPDATE : basculerFait() (cocher/décocher) ET modifierTitre() (éditer le texte)
// - DELETE : supprimerTache()

import { useEffect, useState } from "react";
import {
  collection,
  addDoc,
  onSnapshot,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { db, auth } from "../firebase";
import { useAuth } from "../context/AuthContext";

export default function TodoList() {
  const { user } = useAuth();
  const [taches, setTaches] = useState([]);
  const [texte, setTexte] = useState("");

  // État pour savoir QUELLE tâche est en cours d'édition (son id, ou null si aucune)
  const [idEnEdition, setIdEnEdition] = useState(null);
  const [texteEdition, setTexteEdition] = useState("");

  // ---------- READ (temps réel) ----------
  useEffect(() => {
    const q = query(
      collection(db, "taches"),
      where("uid", "==", user.uid),
      orderBy("creeLe", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const donnees = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setTaches(donnees);
    });

    return () => unsubscribe(); // nettoyage du listener
  }, [user.uid]);

  // ---------- CREATE ----------
  const ajouterTache = async () => {
    if (!texte.trim()) return;
    await addDoc(collection(db, "taches"), {
      titre: texte.trim(),
      fait: false,
      uid: user.uid,
      creeLe: Date.now(),
    });
    setTexte("");
  };

  // ---------- UPDATE : cocher / décocher ----------
  const basculerFait = async (tache) => {
    await updateDoc(doc(db, "taches", tache.id), { fait: !tache.fait });
  };

  // ---------- UPDATE : modifier le titre ----------
  const commencerEdition = (tache) => {
    setIdEnEdition(tache.id);
    setTexteEdition(tache.titre);
  };

  const annulerEdition = () => {
    setIdEnEdition(null);
    setTexteEdition("");
  };

  const validerEdition = async (id) => {
    console.log("validerEdition appelée avec id =", id, "texte =", texteEdition);

    if (!texteEdition.trim()) {
      console.log("Annulé : texte vide");
      return;
    }

    try {
      await updateDoc(doc(db, "taches", id), { titre: texteEdition.trim() });
      console.log("Mise à jour réussie");
      setIdEnEdition(null);
      setTexteEdition("");
    } catch (err) {
      console.error("Erreur lors de la mise à jour :", err.code, err.message);
    }
  };

  // ---------- DELETE ----------
  const supprimerTache = async (id) => {
    await deleteDoc(doc(db, "taches", id));
  };

  return (
    <div style={{ maxWidth: 420, margin: "40px auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h2>Mes tâches</h2>
        <button onClick={() => auth.signOut()}>Déconnexion</button>
      </div>

      {/* CREATE */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <input
          value={texte}
          onChange={(e) => setTexte(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && ajouterTache()}
          placeholder="Nouvelle tâche"
          style={{ flex: 1 }}
        />
        <button onClick={ajouterTache}>Ajouter</button>
      </div>

      <ul style={{ listStyle: "none", padding: 0 }}>
        {taches.map((t) => (
          <li
            key={t.id}
            style={{
              display: "flex",
              gap: 8,
              alignItems: "center",
              marginBottom: 6,
            }}
          >
            {/* UPDATE (fait) */}
            <input
              type="checkbox"
              checked={t.fait}
              onChange={() => basculerFait(t)}
            />

            {idEnEdition === t.id ? (
              // Mode édition du titre
              <>
                <input
                  value={texteEdition}
                  onChange={(e) => setTexteEdition(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") validerEdition(t.id);
                    if (e.key === "Escape") annulerEdition();
                  }}
                  autoFocus
                  style={{ flex: 1 }}
                />
                <button onClick={() => validerEdition(t.id)}>✅</button>
                <button onClick={annulerEdition}>✖️</button>
              </>
            ) : (
              // Mode affichage normal
              <>
                <span
                  style={{
                    flex: 1,
                    textDecoration: t.fait ? "line-through" : "none",
                  }}
                >
                  {t.titre}
                </span>
                <button onClick={() => commencerEdition(t)}>✏️</button>
                <button onClick={() => supprimerTache(t.id)}>🗑</button>
              </>
            )}
          </li>
        ))}
      </ul>

      {taches.length === 0 && (
        <p style={{ color: "#888" }}>Aucune tâche pour l'instant.</p>
      )}
    </div>
  );
}