import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
    getAuth
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
    getFirestore
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyCzRgzk1Zwq_rZ5mnWvFCrYnrKfY1V43I4",
    authDomain: "cybernex-tech.firebaseapp.com",
    projectId: "cybernex-tech",
    messagingSenderId: "937323743420",
    appId: "1:937323743420:web:3e807a2b76a78cf610a8b9",
    measurementId: "G-8YJGGVFEWH"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);

console.log(
    "CyberNex_Tech Firebase connected"
);

export {
    app,
    auth,
    db
};