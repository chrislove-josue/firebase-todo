// TodoList.jsx
// CRUD complet avec Firestore, stylé avec Tailwind.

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
  limit,
  startAfter,
} from "firebase/firestore";
import { db, auth } from "../firebase";
import { useAuth } from "../context/AuthContext";
import ProfilePhoto from "./ProfilePhoto";

export default function TodoList() {
  const { user } = useAuth();
  const [taches, setTaches] = useState([]);
  const [texte, setTexte] = useState("");
  const [idEnEdition, setIdEnEdition] = useState(null);
  const [texteEdition, setTexteEdition] = useState("");
  const [filtre, setFiltre] = useState("toutes"); // "toutes" | "actives" | "terminees"
  const [dernierDoc, setDernierDoc] = useState(null);
  const [plusDeTaches, setPlusDeTaches] = useState(false);
  const TAILLE_PAGE = 10;

  useEffect(() => {
    let q;
    if (filtre === "actives") {
      q = query(
        collection(db, "taches"),
        where("uid", "==", user.uid),
        where("fait", "==", false),
        orderBy("creeLe", "desc"),
        limit(TAILLE_PAGE)
      );
    } else if (filtre === "terminees") {
      q = query(
        collection(db, "taches"),
        where("uid", "==", user.uid),
        where("fait", "==", true),
        orderBy("creeLe", "desc"),
        limit(TAILLE_PAGE)
      );
    } else {
      q = query(
        collection(db, "taches"),
        where("uid", "==", user.uid),
        orderBy("creeLe", "desc"),
        limit(TAILLE_PAGE)
      );
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const donnees = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setTaches(donnees);
      setDernierDoc(snapshot.docs[snapshot.docs.length - 1] || null);
      setPlusDeTaches(snapshot.docs.length === TAILLE_PAGE);
    });

    return () => unsubscribe();
  }, [user.uid, filtre]);

  const chargerPlus = async () => {
    if (!dernierDoc) return;
    let q;
    if (filtre === "actives") {
      q = query(
        collection(db, "taches"),
        where("uid", "==", user.uid),
        where("fait", "==", false),
        orderBy("creeLe", "desc"),
        startAfter(dernierDoc),
        limit(TAILLE_PAGE)
      );
    } else if (filtre === "terminees") {
      q = query(
        collection(db, "taches"),
        where("uid", "==", user.uid),
        where("fait", "==", true),
        orderBy("creeLe", "desc"),
        startAfter(dernierDoc),
        limit(TAILLE_PAGE)
      );
    } else {
      q = query(
        collection(db, "taches"),
        where("uid", "==", user.uid),
        orderBy("creeLe", "desc"),
        startAfter(dernierDoc),
        limit(TAILLE_PAGE)
      );
    }

    const snapshot = await import("firebase/firestore").then((mod) =>
      mod.getDocs(q)
    );
    const nouvellesTaches = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setTaches((prev) => [...prev, ...nouvellesTaches]);
    setDernierDoc(snapshot.docs[snapshot.docs.length - 1] || null);
    setPlusDeTaches(snapshot.docs.length === TAILLE_PAGE);
  };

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

  const basculerFait = async (tache) => {
    await updateDoc(doc(db, "taches", tache.id), { fait: !tache.fait });
  };

  const commencerEdition = (tache) => {
    setIdEnEdition(tache.id);
    setTexteEdition(tache.titre);
  };

  const annulerEdition = () => {
    setIdEnEdition(null);
    setTexteEdition("");
  };

  const validerEdition = async (id) => {
    if (!texteEdition.trim()) return;
    try {
      await updateDoc(doc(db, "taches", id), { titre: texteEdition.trim() });
      setIdEnEdition(null);
      setTexteEdition("");
    } catch (err) {
      console.error("Erreur lors de la mise à jour :", err.code, err.message);
    }
  };

  const supprimerTache = async (id) => {
    await deleteDoc(doc(db, "taches", id));
  };

  const restantes = taches.filter((t) => !t.fait).length;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto w-full max-w-lg">
        {/* En-tête */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <ProfilePhoto />
            <div>
              <h1 className="text-xl font-semibold text-slate-900">
                Mes tâches
              </h1>
              <p className="text-sm text-slate-500">
                {restantes === 0
                  ? "Veuillez créer votre première tâche."
                  : `${restantes} tâche${restantes > 1 ? "s" : ""} restante${
                      restantes > 1 ? "s" : ""
                    }`}
              </p>
            </div>
          </div>
          <button
            onClick={() => auth.signOut()}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
          >
            Déconnexion
          </button>
        </div>

        {/* Filtres */}
        <div className="mb-4 flex gap-2">
          {["toutes", "actives", "terminees"].map((f) => (
            <button
              key={f}
              onClick={() => setFiltre(f)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                filtre === f
                  ? "bg-teal-700 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {f === "toutes" ? "Toutes" : f === "actives" ? "Actives" : "Terminées"}
            </button>
          ))}
        </div>

        {/* Ajout */}
        <div className="mb-5 flex gap-2">
          <input
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && ajouterTache()}
            placeholder="Ajouter une tâche..."
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
          />
          <button
            onClick={ajouterTache}
            className="rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-teal-800"
          >
            Ajouter
          </button>
        </div>

        {/* Liste */}
        {taches.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <p className="text-sm text-slate-500">
              Aucune tâche pour l'instant. Ajoute la première ci-dessus.
            </p>
          </div>
        ) : (
          <>
            <ul className="space-y-2">
              {taches.map((t) => (
                <li
                  key={t.id}
                  className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition hover:border-slate-300"
                >
                  <input
                    type="checkbox"
                    checked={t.fait}
                    onChange={() => basculerFait(t)}
                    className="h-4.5 w-4.5 shrink-0 rounded border-slate-300 text-teal-700 focus:ring-teal-600/30"
                  />

                  {idEnEdition === t.id ? (
                    <>
                      <input
                        value={texteEdition}
                        onChange={(e) => setTexteEdition(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") validerEdition(t.id);
                          if (e.key === "Escape") annulerEdition();
                        }}
                        autoFocus
                        className="flex-1 rounded-md border border-teal-500 px-2 py-1 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-teal-600/20"
                      />
                      <button
                        onClick={() => validerEdition(t.id)}
                        className="shrink-0 rounded-md bg-teal-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-800"
                      >
                        Valider
                      </button>
                      <button
                        onClick={annulerEdition}
                        className="shrink-0 rounded-md px-2.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100"
                      >
                        Annuler
                      </button>
                    </>
                  ) : (
                    <>
                      <span
                        className={`flex-1 text-sm ${
                          t.fait
                            ? "text-slate-400 line-through"
                            : "text-slate-800"
                        }`}
                      >
                        {t.titre}
                      </span>
                      <button
                        onClick={() => commencerEdition(t)}
                        className="shrink-0 rounded-md p-1.5 text-slate-400 opacity-0 transition hover:bg-slate-100 hover:text-slate-700 group-hover:opacity-100"
                        title="Modifier"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => supprimerTache(t.id)}
                        className="shrink-0 rounded-md p-1.5 text-slate-400 opacity-0 transition hover:bg-red-50 hover:text-red-600 group-hover:opacity-100"
                        title="Supprimer"
                      >
                        🗑
                      </button>
                    </>
                  )}
                </li>
              ))}
            </ul>
            {plusDeTaches && (
              <button
                onClick={chargerPlus}
                className="mt-4 w-full rounded-lg border border-slate-200 bg-white py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
              >
                Charger plus
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}