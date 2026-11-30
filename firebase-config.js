// Firebase configuration for Maratontrener Dashboard
// These keys were safely extracted directly from your Android configuration.

const firebaseConfig = {
    apiKey: "AIzaSyDGea1aIuyzQakdkEYB1hAqSIU64vbOSzw",
    authDomain: "the-rum-runner.firebaseapp.com",
    databaseURL: "https://the-rum-runner-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "the-rum-runner",
    storageBucket: "the-rum-runner.firebasestorage.app",
    messagingSenderId: "1082247622225",
    
    // IMPORTANT: Web App ID - Plug in your web app ID here once registered in Firebase Console!
    // Format: "1:1082247622225:web:xxxxxxxxxxxxxxxxx"
    appId: "1:1082247622225:web:13af5b00220e0b8f0f1270"
};

// Initialize Firebase if the SDK is loaded
let db = null;
let auth = null;
let firebaseInitError = null;

if (typeof firebase !== 'undefined') {
    try {
        firebase.initializeApp(firebaseConfig);
        db = firebase.database();
        if (typeof firebase.auth === 'function') {
            auth = firebase.auth();
        }
        console.log("🔥 Firebase Database & Auth initialized successfully!");
    } catch (e) {
        firebaseInitError = e.message;
        console.error("Firebase initialization failed:", e);
    }
} else {
    firebaseInitError = "SDK failed to load (run a local server)";
    console.warn("Firebase SDK not loaded. Dashboard will run in simulated demo mode.");
}

// ----------------------------------------------------
// FIREBASE AUTHENTICATION HELPERS
// ----------------------------------------------------

async function firebaseSignInWithGoogle() {
    if (!firebase || !firebase.auth) throw new Error("Firebase Auth is not available.");
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.addScope('profile');
    provider.addScope('email');
    try {
        const result = await firebase.auth().signInWithPopup(provider);
        return result.user;
    } catch (err) {
        if (err.code === 'auth/popup-blocked' || err.code === 'auth/popup-closed-by-user') {
            console.warn("Popup blocked or closed, falling back to redirect...");
            return await firebase.auth().signInWithRedirect(provider);
        }
        throw err;
    }
}

async function firebaseSignInWithEmail(email) {
    if (!firebase || !firebase.auth) throw new Error("Firebase Auth is not available.");
    const currentOrigin = (window.location.origin && !window.location.origin.includes('localhost')) 
        ? window.location.origin + window.location.pathname
        : window.location.href;

    const actionCodeSettings = {
        url: currentOrigin,
        handleCodeInApp: true
    };
    await firebase.auth().sendSignInLinkToEmail(email, actionCodeSettings);
    window.localStorage.setItem('emailForSignIn', email);
    return true;
}

async function firebaseSignOut() {
    if (firebase && firebase.auth) {
        await firebase.auth().signOut();
    }
    localStorage.removeItem('maratontrener_userId');
    window.location.reload();
}

function checkFirebaseEmailLinkSignIn() {
    if (firebase && firebase.auth && firebase.auth().isSignInWithEmailLink(window.location.href)) {
        let email = window.localStorage.getItem('emailForSignIn');
        if (!email) {
            email = window.prompt('Please confirm your email address to complete sign in:');
        }
        if (email) {
            firebase.auth().signInWithEmailLink(email, window.location.href)
                .then((result) => {
                    window.localStorage.removeItem('emailForSignIn');
                    console.log("Successfully signed in with email link:", result.user);
                    if (window.history && window.history.replaceState) {
                        window.history.replaceState({}, document.title, window.location.pathname);
                    }
                })
                .catch((error) => {
                    console.error("Error signing in with email link:", error);
                    alert("Email Sign-In Error: " + error.message);
                });
        }
    }
}
