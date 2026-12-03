/* Firebase web config for Word Gym (project word-gym-f5b0e). These values are public by design;
   access is controlled by firestore.rules and the authorized domains in Firebase Authentication. */
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyBRPXxpVNdOmIUmUOUAdJmarOwJL7q5J30",
  authDomain: "word-gym-f5b0e.firebaseapp.com",
  projectId: "word-gym-f5b0e",
  storageBucket: "word-gym-f5b0e.firebasestorage.app",
  messagingSenderId: "889722204129",
  appId: "1:889722204129:web:2b09352ffc2eeaa987eca0"
};
/* Admins can fill meanings for words waiting in the queue and edit any shared word. Keep in sync with isAdmin() in firestore.rules. */
window.WG_ADMINS = ['hjotdKbt3GbjikJsSUG1s38UZ513'];
