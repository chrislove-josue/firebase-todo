const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

initializeApp();

const MAX_TACHES = 20;

exports.verifierLimite = onDocumentCreated("taches/{tacheId}", async (event) => {
  const data = event.data.data();
  const uid = data.uid;

  const snap = await getFirestore()
    .collection("taches")
    .where("uid", "==", uid)
    .get();

  if (snap.size > MAX_TACHES) {
    await event.data.ref.delete();
    console.log(`Limite atteinte (${MAX_TACHES}) pour l'utilisateur ${uid}`);
  }
});
