import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-analytics.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { doc, addDoc, collection, orderBy, serverTimestamp, onSnapshot, query, setDoc, getDoc, getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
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


function enableInputSend() {
  document.querySelector(".inner-send-button").addEventListener("click", async function(e) {
    const textElement = document.querySelector(".message-content");
    const textToSend = textElement.value;
    if (textToSend.length > 0) {
      const timeSent = new Date().getTime()
      const chatRef = collection(db, "chatroom")
      await addDoc(chatRef, {
        uid: auth.currentUser.uid,
        text: textToSend,
        timestamp: serverTimestamp()
      });
      textElement.value = "";
    };
  });
};

function captureUsername() {
  const usernameDiv = document.querySelector(".username-div");
  usernameDiv.style.display = "flex";
  document.querySelector(".continue-button").addEventListener("click", async () => {
    const usernameInput = document.querySelector(".username-input").value;
    if (usernameInput.length > 0) {
      const userDoc = doc(db, "users", auth.currentUser.uid);
      await setDoc(userDoc, {
        username: usernameInput,
      });
      document.querySelector(".wrapper").inert = false;
      usernameDiv.remove();
    };
  });
};

function checkIfSignedIn() {
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      const userDbData = await getDoc(doc(db, "users", auth.currentUser.uid));
      if (userDbData.data()) {
        document.querySelector(".wrapper").inert = false;
      } else if (auth.currentUser.uid) {
        captureUsername();
      };
    } else {
      try {
        await signInAnonymously(auth);
      } catch (firebaseError) {
        if (firebaseError.code === "auth/admin-restricted-operation") {
          console.error("Firebase: Sign-in Disabled")
        } else {
          console.error("Unknown error")
        };
      };
    };
  });
};

function init() {
  checkIfSignedIn();
  enableInputSend();
  const chatRef = collection(db, "chatroom")
  const q = query(chatRef, orderBy("timestamp"))
  onSnapshot(q, (snapshot) => {
    const messages = [];
    console.log(snapshot)
    snapshot.forEach((doc) => {
      // doc.data() extracts the actual information from the cloud document
      console.log(doc.metadata.hasPendingWrites)
      messages.push({ id: doc.id, ...doc.data() });
    });
    
    console.log("Current messages: ", messages);
  });
};
init();