# Fish Audio Studio Web

Application web de synthèse vocale (TTS), montage multi-voix, mixage audio et doublage vidéo basée sur l'API **Fish Audio** (modèle gratuit par défaut : `s2.1-pro-free`).

Le serveur **Node.js** (`server.js`, zéro dépendance) sert l'interface web et fait office de proxy CORS (`/api/tts`) vers `api.fish.audio`.

---

## Déploiement & Accès

- **Backend / App complète (Render)** : [`https://fishaudio-studio.onrender.com`](https://fishaudio-studio.onrender.com)
  - Render exécute le serveur Node.js (`npm start`), héberge l'interface web et gère le proxy `POST /api/tts` ainsi que le health check `GET /health`.
- **Frontend via GitHub Pages** :
  - L'interface statique (`index.html` à la racine) peut être publiée sur GitHub Pages, tandis que Render continue d'exécuter le serveur/proxy backend (`https://fishaudio-studio.onrender.com`).

---

## Démarrage local

Prérequis : **Node.js >= 18** (aucune installation `npm install` nécessaire).

```bash
npm start
```

L'application est ensuite accessible sur `http://127.0.0.1:8765/index.html`.

Variables d'environnement optionnelles :
- `PORT` (défaut : `8765`)
- `HOST` (défaut : `0.0.0.0`)

---

## Configuration initiale

1. Renseignez votre **clé API Fish Audio** dans la barre de paramètres (stockée localement dans `localStorage`).
2. Vérifiez que le modèle est bien sur **`s2.1-pro-free`** (gratuit).
3. Ajoutez vos voix dans l'onglet **Bibliothèque de Voix** avec leur `reference_id` Fish Audio (`voices.json`).

---

## Fonctionnement des onglets

- **1. Bibliothèque de Voix** : ajout, édition, suppression, test audio immédiat et import/export `voices.json`.
- **2. Narration** : synthèse de texte simple ou long (découpe automatique par phrases), insertion de balises d'émotion (`[excited]`, `[chuckle]`, `[whisper]`, etc.), normalisation (`-1 dB`) et ajout de musique de fond (BGM).
- **3. Studio Discussion** : import de script brut (`NomVoix: Texte`), grille de répliques avec silence réglable (`ms`), appels API séquentiels et fusion audio en `.wav` ou `.mp3`.
- **4. Doublage Vidéo** : chargez une vidéo avec aperçu intégré, capturez vos timecodes en direct, réglez le volume de la piste originale (`0%` pour remplacer totalement les voix) et générez la piste doublée synchronisée (export `.webm` natif dans le navigateur).
- **5. Lab Audio & Effets DSP** : visualisation de la forme d'onde, préréglages DSP (*Podcast*, *Chaude*, *Radio*, *Cinéma*), égaliseur 3 bandes, vitesse, réverbération, compresseur, découpe des silences et mixage BGM.
