import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-analytics.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { doc, waitForPendingWrites, addDoc, collection, orderBy, serverTimestamp, onSnapshot, query, setDoc, getDoc, getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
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

const messagesMap = new Map()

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
      await addDoc(chatRef, {
        uid: auth.currentUser.uid,
        username: username,
        text: textToSend,
        timestamp: serverTimestamp()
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

function rerender() {
  const messages = JSON.parse(localStorage.getItem("messagesCache"));
  console.log(messages)
  const chatHistory = document.querySelector(".chat-history");
  if (document.querySelector(".loading-text")) {
    document.querySelector(".loading-text").remove();
  }
  chatHistory.replaceChildren()
  for (let key in messages) {
    const data = messages[key]
    const messageText = data.message;
    const uidText = data.username;
    if (uidText && messageText) {
      const messageDiv = document.createElement("div");
      messageDiv.classList.add("message-wrapper");
      
      const messageTag = document.createElement("p");
      messageTag.classList.add("message-div");
      messageTag.textContent = `${uidText}: ${messageText}`;
      
      messageDiv.appendChild(messageTag);
      chatHistory.appendChild(messageDiv);
    }
  };
  chatHistory.scrollTop = chatHistory.scrollHeight;
}

function dataSnapshot() {
  const chatRef = collection(db, "chatroom")
  const q = query(chatRef, orderBy("timestamp"));
  onSnapshot(q, async (snapshot) => {
    if (!snapshot.metadata.hasPendingWrites) {
      let count = 0;
      for (let key in snapshot.docs) {
        const data = snapshot.docs[key].data()
        const messageText = data.text;
        const uidText = data.username;
        if (uidText && messageText) {
          messagesMap.set(count, {
            username: uidText,
            message: messageText
          });
          count++
        };
      }
    };
    const mapObject = Object.fromEntries(messagesMap);
    localStorage.setItem("messagesCache", JSON.stringify(mapObject));
    rerender();
  });
}

function captureUsername() {
  const usernameDiv = document.querySelector(".username-div");
  usernameDiv.style.display = "flex";
  document.querySelector(".continue-button").addEventListener("click", async () => {
    const usernameInput = document.querySelector(".username-input").value;
    // Check if input is valid
    if (usernameInput.length > 0 && !usernameInput.includes(" ")) {
      const userDoc = doc(db, "users", auth.currentUser.uid);
      localStorage.setItem("username", usernameInput);
      await setDoc(userDoc, {
        username: usernameInput,
        uid: auth.currentUser.uid
      });
      document.querySelector(".wrapper").inert = false;
      usernameDiv.remove();
      // Enable syncing and input
      dataSnapshot();
      enableInputSend();
    } else {
      const warning = document.createElement("p");
      warning.style.color = "red";
      warning.classList.add("warning")
      warning.textContent = "Invalid input (no spaces and at least one character)"
      warning.style.fontSize = "0.75rem"
      warning.marginBottom = "10px"
      if (!document.querySelector(".warning")) {
        document.querySelector(".username-text").insertAdjacentElement("beforebegin", warning)
      }
    }
  });
};

function checkIfSignedIn() {
  onAuthStateChanged(auth, async (user) => {
    // If signed in
    if (user) {
      const userDbData = await getDoc(doc(db, "users", auth.currentUser.uid));
      // If they are saved to db
      if (userDbData.data()) {
        document.querySelector(".wrapper").inert = false;
        // Enable syncing and input
        dataSnapshot();
        enableInputSend();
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

function networkCheck() {
  if (!navigator.onLine) {
    rerender();
    document.querySelector(".wrapper").inert = false;
  } else {
    checkIfSignedIn();
  };
}

function init() {
  networkCheck()
  window.setInterval(() => {
    networkCheck()
  }, 1000)
};
init();