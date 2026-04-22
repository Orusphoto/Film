// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyD3fPSzyoayd2tuOlvAl9EnhDMGnYUk7m4",
  authDomain: "dvdr-c57ac.firebaseapp.com",
  projectId: "dvdr-c57ac",
  storageBucket: "dvdr-c57ac.firebasestorage.app",
  messagingSenderId: "57601684955",
  appId: "1:57601684955:web:1e4afcb47a6b1f949423fe",
  measurementId: "G-1ELZ8GZW59"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
// --- FONCTIONS ---

function ajouterDVD() {
    const input = document.getElementById('dvdInput');
    const nom = input.value.trim();

    if (nom !== "") {
        // Au lieu de push dans un tableau local, on envoie au serveur
        dvdRef.push({
            titre: nom,
            votesOui: 0,
            gagnant: null
        });
        input.value = "";
    }
}

function voter(id, personne, choix) {
    const itemRef = database.ref('dvds/' + id);

    // On récupère la donnée actuelle avant de voter
    itemRef.once('value', (snapshot) => {
        const dvd = snapshot.val();

        if (choix === 'oui') {
            if (dvd.votesOui >= 1) {
                alert(`🔒 Trop tard ! Pris par ${dvd.gagnant}`);
                return;
            }
            // Mise à jour sur le serveur
            itemRef.update({
                votesOui: 1,
                gagnant: personne
            });
        }
    });
}

// LA MAGIE : Ce code s'exécute tout seul dès que quelqu'un modifie la base !
dvdRef.on('value', (snapshot) => {
    const data = snapshot.val();
    afficherListe(data);
});

function afficherListe(data) {
    const liste = document.getElementById('listeDVD');
    liste.innerHTML = "";

    if (!data) return;

    // Firebase renvoie un objet, on le transforme en tableau pour trier
    const items = Object.keys(data).map(key => ({ id: key, ...data[key] }));

    items.reverse().forEach(dvd => {
        const li = document.createElement('li');
        li.className = "dvd-item";
        const ouiDesactive = dvd.votesOui >= 1 ? "disabled" : "";
        const badgeGagnant = dvd.gagnant ? `<span class="winner-tag">🏆 ${dvd.gagnant}</span>` : "";

        li.innerHTML = `
            <div class="dvd-header">
                <span class="dvd-title">${dvd.titre}</span>
                ${badgeGagnant}
            </div>
            <div class="vote-section">
                <div>
                    <span class="voter-name">Samuel</span>
                    <div class="btn-group">
                        <button class="vote-oui" ${ouiDesactive} onclick="voter('${dvd.id}', 'Samuel', 'oui')">OUI</button>
                        <button class="vote-non" onclick="voter('${dvd.id}', 'Samuel', 'non')">NON</button>
                    </div>
                </div>
                <div>
                    <span class="voter-name">Naomi</span>
                    <div class="btn-group">
                        <button class="vote-oui" ${ouiDesactive} onclick="voter('${dvd.id}', 'Naomi', 'oui')">OUI</button>
                        <button class="vote-non" onclick="voter('${dvd.id}', 'Naomi', 'non')">NON</button>
                    </div>
                </div>
            </div>
        `;
        liste.appendChild(li);
    });
}