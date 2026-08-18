import { useState } from "react";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage, auth } from "../firebase";

export default function ProfilePhoto() {
  const [url, setUrl] = useState(null);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");

  const gererUpload = async (e) => {
    const fichier = e.target.files[0];
    if (!fichier) return;

    setChargement(true);
    setErreur("");
    try {
      const storageRef = ref(storage, `avatars/${auth.currentUser.uid}/${fichier.name}`);
      await uploadBytes(storageRef, fichier);
      const urlDownload = await getDownloadURL(storageRef);
      setUrl(urlDownload);
    } catch (err) {
      console.error("Erreur upload :", err.code, err.message);
      setErreur("Erreur lors de l'upload. Réessaie.");
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="flex items-center gap-4">
      {url && (
        <img
          src={url}
          alt="Photo de profil"
          className="h-12 w-12 rounded-full object-cover"
        />
      )}
      <label className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100">
        {chargement ? "Envoi..." : "Photo de profil"}
        <input
          type="file"
          accept="image/*"
          onChange={gererUpload}
          className="hidden"
        />
      </label>
      {erreur && (
        <p className="text-sm text-red-600">{erreur}</p>
      )}
    </div>
  );
}
