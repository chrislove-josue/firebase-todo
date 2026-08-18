# Guide Firebase en 3 jours — de zéro à opérationnel

Objectif : être capable de développer, sécuriser et déboguer une app React + Firebase en autonomie, avec les réflexes attendus dans un contexte professionnel (maintenance, évolutions, correction de bugs).

Chaque jour = théorie courte + pratique immédiate. Ne saute pas la pratique, c'est elle qui fixe les notions.

---

## JOUR 1 — Les fondations

### 1. Comprendre l'écosystème Firebase (30 min)

Firebase = un ensemble de services backend prêts à l'emploi (BaaS - Backend as a Service). Pour un dev React, les briques essentielles sont :

| Service | Rôle |
|---|---|
| Authentication | Gestion des comptes utilisateurs |
| Firestore | Base de données NoSQL en temps réel |
| Storage | Stockage de fichiers (images, PDF...) |
| Hosting | Hébergement de l'app |
| Cloud Functions | Code serveur déclenché par des événements |
| Security Rules | Règles d'accès aux données (Firestore/Storage) |

**Différence clé avec un backend classique** : pas de serveur à toi à gérer. Le SDK Firebase communique directement depuis le navigateur avec les serveurs Google — donc **toute la sécurité repose sur les Security Rules**, pas sur ton code React (qui est visible par n'importe qui via l'inspecteur du navigateur).

### 2. Authentication en profondeur (1h30)

Concepts à maîtriser :
- `createUserWithEmailAndPassword` / `signInWithEmailAndPassword`
- `onAuthStateChanged` : écoute permanente de l'état de connexion
- `signOut`
- `sendPasswordResetEmail`
- Fournisseurs tiers : `GoogleAuthProvider`, `signInWithPopup`

```javascript
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";

const provider = new GoogleAuthProvider();
await signInWithPopup(auth, provider);
```

**Le `user.uid`** est la clé de voûte de tout le reste : c'est l'identifiant unique qui te sert à filtrer les données appartenant à chaque utilisateur dans Firestore.

**Exercice pratique** : Dans ton projet todo-list, ajoute la connexion Google en plus de l'email/mot de passe.

### 3. Firestore — les bases (2h)

Structure : **Collections > Documents > Champs**. Un document peut aussi contenir des **sous-collections**.

```
utilisateurs (collection)
  └── uid123 (document)
        ├── nom: "Nestor"
        └── taches (sous-collection)
              └── tache456 (document)
                    ├── titre: "..."
                    └── fait: false
```

Opérations CRUD à connaître par cœur :

```javascript
import { collection, addDoc, getDoc, getDocs, doc, setDoc, updateDoc, deleteDoc } from "firebase/firestore";

// Créer avec ID auto-généré
await addDoc(collection(db, "taches"), { titre: "..." });

// Créer avec ID choisi par toi
await setDoc(doc(db, "taches", "monId"), { titre: "..." });

// Lire un document précis
const snap = await getDoc(doc(db, "taches", "monId"));
if (snap.exists()) console.log(snap.data());

// Lire toute une collection
const snap = await getDocs(collection(db, "taches"));

// Modifier un document (fusion partielle, ne remplace pas tout)
await updateDoc(doc(db, "taches", "monId"), { fait: true });

// Supprimer
await deleteDoc(doc(db, "taches", "monId"));
```

**Piège classique** : `setDoc` sans option remplace TOUT le document. Pour fusionner : `setDoc(ref, data, { merge: true })`.

### 4. Firestore en temps réel (1h)

C'est le gros argument de vente de Firestore par rapport à une base classique.

```javascript
import { onSnapshot } from "firebase/firestore";

const unsubscribe = onSnapshot(collection(db, "taches"), (snapshot) => {
  const donnees = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  setTaches(donnees);
});

// TOUJOURS nettoyer dans le useEffect
useEffect(() => {
  const unsubscribe = onSnapshot(...);
  return () => unsubscribe();
}, []);
```

**Exercice pratique fin de jour 1** : Reprends ta todo-list et ajoute un champ `priorite` (basse/moyenne/haute) modifiable, avec mise à jour en temps réel visible sans recharger la page.

---

## JOUR 2 — Sécurité, requêtes et Storage

### 1. Security Rules (2h — LE sujet le plus souvent mal maîtrisé)

Les règles Firestore s'écrivent dans la console (ou dans un fichier `firestore.rules`) et sont évaluées **côté serveur**, indépendamment de ton code React.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    match /taches/{tacheId} {
      // Lecture/modif/suppression : uniquement le propriétaire
      allow read, update, delete: if request.auth != null
                                    && request.auth.uid == resource.data.uid;

      // Création : uniquement si l'uid envoyé correspond à l'utilisateur connecté
      allow create: if request.auth != null
                     && request.auth.uid == request.resource.data.uid;
    }
  }
}
```

Vocabulaire à connaître :
- `resource.data` → les données déjà existantes dans la base (utile pour update/delete)
- `request.resource.data` → les données envoyées dans la requête (utile pour create)
- `request.auth` → null si pas connecté, sinon contient `uid`, `token`, etc.

**Erreur fréquente en entretien** : confondre `resource.data` et `request.resource.data`.

**Tester les règles sans tout casser** : utilise l'onglet **Rules Playground** dans la console Firebase, ou en local :

```bash
npm install -g firebase-tools
firebase emulators:start
```

**Exercice pratique** : Écris une règle qui empêche un utilisateur de créer plus de 50 tâches (indice : ce n'est PAS possible directement en Security Rules pur — comprendre cette limite est important. Ce genre de contrainte se fait via une Cloud Function).

### 2. Requêtes avancées Firestore (1h30)

```javascript
import { query, where, orderBy, limit, startAfter } from "firebase/firestore";

// Filtrer
const q = query(collection(db, "taches"), where("fait", "==", false));

// Trier
const q = query(collection(db, "taches"), orderBy("creeLe", "desc"));

// Combiner (nécessite souvent un INDEX COMPOSITE — Firestore te donne le lien pour le créer en cas d'erreur)
const q = query(
  collection(db, "taches"),
  where("uid", "==", user.uid),
  orderBy("creeLe", "desc"),
  limit(20)
);

// Pagination
const q2 = query(collection(db, "taches"), orderBy("creeLe"), startAfter(dernierDocVu), limit(20));
```

**Limite importante à connaître** : Firestore ne permet pas les requêtes type `LIKE %texte%` (recherche full-text). Pour ça, il faut soit dupliquer les données en tableaux de mots-clés, soit utiliser un service tiers (Algolia, Typesense).

### 3. Firebase Storage (1h)

```javascript
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";

// Upload
const storageRef = ref(storage, `avatars/${user.uid}/${fichier.name}`);
const resultat = await uploadBytes(storageRef, fichier);

// Récupérer l'URL publique
const url = await getDownloadURL(resultat.ref);

// Supprimer
await deleteObject(storageRef);
```

Règles Storage (même logique que Firestore, syntaxe légèrement différente) :

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /avatars/{userId}/{fichier} {
      allow read: if true; // avatars publics
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

**Exercice pratique fin de jour 2** : Ajoute une photo de profil à ton app (upload dans Storage + affichage de l'URL), et écris les Security Rules correspondantes pour Firestore ET Storage.

---

## JOUR 3 — Notions avancées et posture professionnelle

### 1. Cloud Functions (1h30 — souvent demandé pour "logique métier serveur")

Utile quand une action doit s'exécuter côté serveur (impossible à sécuriser côté client), par exemple : envoyer un email de bienvenue, valider une donnée sensible, agréger des statistiques.

```javascript
// functions/index.js
const { onDocumentCreated } = require("firebase-functions/v2/firestore");

exports.nouvelleTache = onDocumentCreated("taches/{tacheId}", (event) => {
  const donnees = event.data.data();
  console.log(`Nouvelle tâche créée par ${donnees.uid}`);
  // ex: envoyer une notification, incrémenter un compteur, etc.
});
```

Déploiement :
```bash
firebase deploy --only functions
```

Tu n'as pas forcément besoin de maîtriser ça à fond pour un poste axé React/Firestore, mais **comprendre quand y recourir** (dès qu'une logique ne doit pas être manipulable côté client) est un vrai signal de séniorité en entretien.

### 2. Gestion des erreurs et retours utilisateurs propres (1h)

En contexte pro (maintenance d'appli existante), on te demandera souvent de corriger des bugs liés à une mauvaise gestion des erreurs. Réflexes à avoir :

```javascript
try {
  await signInWithEmailAndPassword(auth, email, motDePasse);
} catch (err) {
  // Ne JAMAIS afficher err.message brut à l'utilisateur (technique, en anglais, parfois confus)
  // Toujours mapper err.code vers un message clair
  console.error(err.code, err.message); // pour toi / les logs
  setErreur(traduireErreur(err.code));   // pour l'utilisateur
}
```

Gérer aussi les états de chargement (`loading`) et les cas "liste vide" — souvent oubliés mais très visibles en review de code.

### 3. Structuration des données : penser NoSQL (1h30)

Contrairement au SQL, en Firestore on **modélise en fonction des requêtes qu'on va faire**, pas en fonction de la "pureté" du modèle de données.

Trois stratégies possibles pour une relation "un utilisateur a plusieurs tâches" :

**A. Sous-collection** (bon défaut) :
```
utilisateurs/{uid}/taches/{tacheId}
```
✅ Pas besoin de champ `uid` dans chaque tâche, sécurité simple.
❌ Impossible de faire une requête "toutes les tâches tous utilisateurs confondus" facilement.

**B. Collection racine + champ uid** (ce qu'on a fait dans le projet) :
```
taches/{tacheId} → { uid: "...", titre: "..." }
```
✅ Flexible pour des requêtes transverses (ex: dashboard admin).
❌ Il faut penser à filtrer par `uid` partout, et bien sécuriser.

**C. Duplication de données** :
Si tu affiches souvent le nom de l'auteur à côté d'une tâche, il est courant de **dupliquer** `nomUtilisateur` directement dans le document tâche, plutôt que de faire une jointure (qui n'existe pas nativement en NoSQL). Le compromis : il faut mettre à jour partout si le nom change.

**Exercice pratique** : Réfléchis (sur papier) à comment tu modéliserais une appli de gestion de stock pour une entreprise : produits, catégories, mouvements de stock, utilisateurs avec rôles différents (admin/employé). Quelles collections, quels champs dupliqués, quelles Security Rules ?

### 4. Performance et bonnes pratiques (1h)

- **Limiter les lectures** : chaque `getDocs`/`onSnapshot` déclenché consomme du quota et coûte de l'argent en prod. Utilise `limit()`, la pagination, et évite les listeners inutiles.
- **Index composites** : Firestore te dit dans la console (erreur + lien direct) quand un index manque — ne les crée pas "au cas où", seulement quand demandé.
- **Éviter les listeners multiples redondants** sur les mêmes données dans plusieurs composants — centraliser dans un Context ou un hook custom.
- **`.env` pour la config Firebase** en vrai projet pro (pas de clé en dur dans le code versionné, même si l'apiKey Firebase n'est pas un secret critique en soi — c'est la Security Rule qui protège réellement).

### 5. Simulation de test technique (1h30)

Mets-toi en situation réelle : donne-toi 1h30 pour, à partir de ta todo-list actuelle, ajouter :
1. Une catégorisation des tâches (avec un `select`)
2. Un compteur "X tâches restantes" affiché en temps réel
3. Une Security Rule qui empêche de créer une tâche sans titre (`request.resource.data.titre.size() > 0`)
4. Un état de chargement propre pendant le fetch initial

C'est exactement le type d'exercice qu'une agence donne pour un test technique — bien plus révélateur qu'un exercice from scratch.

---

## Checklist finale avant ton entretien/test technique

- [ ] Je sais expliquer la différence entre `getDocs` et `onSnapshot`
- [ ] Je sais écrire une Security Rule basique de filtrage par `uid`
- [ ] Je sais pourquoi il faut toujours `unsubscribe()` un listener
- [ ] Je sais expliquer pourquoi la sécurité ne repose jamais sur le code React
- [ ] Je sais ce qu'est un index composite et pourquoi Firestore en a besoin
- [ ] Je sais dans quel cas utiliser une Cloud Function plutôt qu'une Security Rule
- [ ] Je sais gérer proprement les erreurs Firebase (codes → messages utilisateur)
- [ ] J'ai un projet fonctionnel à montrer (ta todo-list) que je peux expliquer ligne par ligne

## Ressources officielles à garder sous la main

- Documentation Firestore : https://firebase.google.com/docs/firestore
- Référence Security Rules : https://firebase.google.com/docs/rules
- Documentation Auth : https://firebase.google.com/docs/auth
- Firebase Emulator Suite (tester en local sans toucher à la prod) : https://firebase.google.com/docs/emulator-suite
