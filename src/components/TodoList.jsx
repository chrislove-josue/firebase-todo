// TodoList.jsx
// Le coeur de l'exercice : lire/écrire dans Firestore, et écouter les changements
// en temps réel avec onSnapshot.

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

  useEffect(() => {
    // On ne récupère QUE les tâches de l'utilisateur connecté (where uid == user.uid)
    // C'est un pattern essentiel : filtrer les données par propriétaire.
    const q = query(
      collection(db, "taches"),
      where("uid", "==", user.uid),
      orderBy("creeLe", "desc")
    );

    // onSnapshot déclenche cette fonction à chaque ajout/modif/suppression
    // dans Firestore, sans qu'on ait à refetch manuellement.
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const donnees = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setTaches(donnees);
    });

    return () => unsubscribe(); // nettoyage du listener
  }, [user.uid]);

  const ajouterTache = async () => {
    if (!texte.trim()) return;
    await addDoc(collection(db, "taches"), {
      titre: texte,
      fait: false,
      uid: user.uid,       // on associe la tâche à son créateur
      creeLe: Date.now(),
    });
    setTexte("");
  };

  const basculerFait = async (tache) => {
    await updateDoc(doc(db, "taches", tache.id), { fait: !tache.fait });
  };

  const supprimerTache = async (id) => {
    await deleteDoc(doc(db, "taches", id));
  };

  return (
    <div style={{ maxWidth: 400, margin: "40px auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h2>Mes tâches</h2>
        <button onClick={() => auth.signOut()}>Déconnexion</button>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <input
          value={texte}
          onChange={(e) => setTexte(e.target.value)}
          placeholder="Nouvelle tâche"
        />
        <button onClick={ajouterTache}>Ajouter</button>
      </div>

      <ul style={{ listStyle: "none", padding: 0 }}>
        {taches.map((t) => (
          <li key={t.id} style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input
              type="checkbox"
              checked={t.fait}
              onChange={() => basculerFait(t)}
            />
            <span style={{ textDecoration: t.fait ? "line-through" : "none" }}>
              {t.titre}
            </span>
            <button onClick={() => supprimerTache(t.id)}>🗑</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
