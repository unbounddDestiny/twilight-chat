import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-analytics.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { doc, setDoc, getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

const firebaseConfig = {
  apiKey: "AIzaSyBhRpd4is9okEWcyNlyw7WhS5fw32UHGgE",
  authDomain: "twilight-50c01.firebaseapp.com",
  projectId: "twilight-50c01",
  storageBucket: "twilight-50c01.firebasestorage.app",
  messagingSenderId: "622167679972",
  appId: "1:622167679972:web:a87b15c2b7bbfda7fe9df1",
  measurementId: "G-D3N8CHRYTM"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const analytics = getAnalytics(app);
const db = getFirestore(app);




function captureUsername() {
  document.querySelector(".continue-button").addEventListener("touchend", function(e) {
    const usernameInput = document.querySelector(".username-input");
    const usernamePreference = usernameInput.value;
    if (usernamePreference.length > 0) {
      const userDoc = doc(db, "users", auth.currentUser.uid)
      setDoc(userDoc, {
        username: usernamePreference,
        userId: auth.currentUser.uid
      })
        .then(() => {
          document.querySelector(".wrapper").inert = false;
          document.querySelector(".username-div").remove();
        });
    };
  });
}

function enableInputSend() {
  document.querySelector(".inner-send-button").addEventListener("touchend", function(e) {
    const textElement = document.querySelector(".message-content");
    const textToSend = textElement.value;
    textElement.value = "";
  });
};

async function anonSignin(username) {
  document.body.inert = true;
  try {
    await signInAnonymously(auth)
  } catch(error) {
    if (error.code === "auth/admin-restricted-operation") {
      console.error("Firebase: Sign-in disabled")
    };
  };
  onAuthStateChanged(auth, (user) => {
    if (user) {
      document.body.inert = false;
      captureUsername();
    };
  });
};
function init() {
  anonSignin();
  enableInputSend();
};
init();