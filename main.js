import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-analytics.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { doc, addDoc, Timestamp, where, collection, orderBy, serverTimestamp, onSnapshot, query, setDoc, getDoc, getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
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
  async function handleInput() {
    const textElement = document.querySelector(".message-content");
    const textToSend = textElement.value;
    if (textToSend.length > 0) {
      const timeSent = new Date().getTime()
      const chatRef = collection(db, "chatroom")
      textElement.value = "";
      const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid))
      const username = userDoc.data().username
      const ttlMs = 1000 * 60 * 60 * 6;
      const expiresAt = Timestamp.fromMillis(Date.now() + ttlMs);
      await addDoc(chatRef, {
        uid: auth.currentUser.uid,
        username: username,
        text: textToSend,
        expiresAt
      });
    };
  }
  document.querySelector(".inner-send-button").addEventListener("click", handleInput);
  document.querySelector(".message-content").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      handleInput();
    }
  });
};

function dataSnapshot() {
  const chatRef = collection(db, "chatroom")
  const q = query(
    collection(db, "chatroom"),
    where("expiresAt", ">", Timestamp.now()),
    orderBy("expiresAt", "asc")
  );
  const chatHistory = document.querySelector(".chat-history");
  onSnapshot(q, (snapshot) => {
    if (!snapshot.metadata.hasPendingWrites) {
      snapshot.docChanges().forEach((change) => {
        if (change.type === "added" || change.type === "modified") {
          const data = change.doc.data();
          const messageText = data.text;
          const uidText = data.username;
          if (uidText && messageText) {
            const messageDiv = document.createElement("div");
            messageDiv.classList.add("message-wrapper");
            
            const messageTag = document.createElement("p");
            messageTag.classList.add("message-div");
            messageTag.textContent = `${uidText}: ${messageText}`;
            
            if (document.querySelector(".loading-text")) {
              document.querySelector(".loading-text").remove();
            }
            
            messageDiv.appendChild(messageTag);
            chatHistory.appendChild(messageDiv);
            chatHistory.scrollTop = chatHistory.scrollHeight;
          };
        };
      });
    };
  });
}

function captureUsername() {
  const usernameDiv = document.querySelector(".username-div");
  usernameDiv.style.display = "flex";
  document.querySelector(".continue-button").addEventListener("click", async () => {
    const usernameInput = document.querySelector(".username-input").value;
    if (usernameInput.length > 0) {
      const userDoc = doc(db, "users", auth.currentUser.uid);
      await setDoc(userDoc, {
        username: usernameInput,
        uid: auth.currentUser.uid
      });
      document.querySelector(".wrapper").inert = false;
      usernameDiv.remove();
      dataSnapshot();
    };
  });
};

function checkIfSignedIn() {
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      const userDbData = await getDoc(doc(db, "users", auth.currentUser.uid));
      if (userDbData.data()) {
        document.querySelector(".wrapper").inert = false;
        dataSnapshot();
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
};
init();