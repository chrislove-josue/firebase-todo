# Mini Todo-list React + Firebase

Projet d'entraînement : authentification + Firestore en temps réel.

## Ce que tu vas pratiquer
- Firebase Authentication (email/mot de passe)
- Firestore : lecture temps réel (`onSnapshot`), écriture, mise à jour, suppression
- Règles de sécurité Firestore (chaque utilisateur ne voit que ses propres tâches)

## Étapes pour faire tourner le projet

### 1. Créer un projet Firebase (gratuit)
1. Va sur https://console.firebase.google.com
2. "Ajouter un projet" → suis les étapes (tu peux désactiver Google Analytics, pas nécessaire ici)
3. Une fois le projet créé : "Ajouter une application" → choisis "Web" (icône `</>`)
4. Copie l'objet `firebaseConfig` qu'on te donne, et colle-le dans `src/firebase.js`

### 2. Activer Authentication
1. Dans le menu de gauche : **Build > Authentication**
2. Onglet "Sign-in method" → active "E-mail/Mot de passe"

### 3. Activer Firestore
1. Dans le menu de gauche : **Build > Firestore Database**
2. "Créer une base de données" → mode **test** pour commencer (on sécurisera juste après)

### 4. Règles de sécurité Firestore (important !)
Par défaut le mode test laisse tout ouvert pendant 30 jours. Remplace les règles par :

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /taches/{tacheId} {
      allow read, update, delete: if request.auth != null && request.auth.uid == resource.data.uid;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.uid;
    }
  }
}
```

Ça garantit qu'un utilisateur ne peut lire/modifier/supprimer QUE ses propres tâches.
C'est exactement le genre de règle qu'on te demandera de comprendre ou d'écrire en test technique.

### 5. Créer un index Firestore (probablement demandé)
La requête `where("uid", "==", ...) + orderBy("creeLe", "desc")` nécessite un index composite.
Au premier lancement, Firestore t'affichera une erreur dans la console du navigateur avec
un lien direct pour créer l'index automatiquement — clique dessus, ça prend 1 minute.

### 6. Installer et lancer

```bash
npm install firebase
npm run dev   # ou npm start selon ton setup (Vite / CRA)
```

## Points à bien maîtriser avant un test technique
- La différence entre `getDocs` (lecture ponctuelle) et `onSnapshot` (lecture temps réel)
- Toujours `unsubscribe()` un `onSnapshot` dans le `return` du `useEffect`
- Structurer les données Firestore en pensant "quelles requêtes je vais faire dessus"
  plutôt qu'en pensant "tables SQL normalisées"
- Ne jamais faire confiance au frontend pour la sécurité : toujours doubler
  la logique métier par des règles Firestore côté serveur
