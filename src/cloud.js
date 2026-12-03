/* Word Gym cloud layer: Google sign-in (Firebase Auth) + per-user progress and a shared word bank (Cloud Firestore).
   Built into cloud.bundle.js with `npm run build`. index.html talks to it only through window.WG. */
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signInWithRedirect, signOut } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, getDoc, setDoc, collection, onSnapshot, serverTimestamp, deleteDoc } from 'firebase/firestore';

const cfg = window.FIREBASE_CONFIG;
const WG = (window.WG = { ready: false, configured: !!(cfg && cfg.apiKey && cfg.projectId) });

if (WG.configured) {
  const app = initializeApp(cfg);
  const auth = getAuth(app);
  let db;
  try { db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) }); }
  catch (e) { db = initializeFirestore(app, {}); }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  const keyId = (w) => encodeURIComponent(String(w).trim().toLowerCase()).slice(0, 700);

  Object.assign(WG, {
    onUser(cb) { return onAuthStateChanged(auth, (u) => cb(u ? { uid: u.uid, name: u.displayName || u.email || 'You', email: u.email || '', photo: u.photoURL || '' } : null)); },
    async signIn() {
      try { await signInWithPopup(auth, provider); }
      catch (e) {
        if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) return signInWithRedirect(auth, provider);
        if (e && (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request')) return;
        throw e;
      }
    },
    signOut() { return signOut(auth); },
    /* Personal progress: one document per account at users/{uid}. */
    async loadProgress(uid) { const s = await getDoc(doc(db, 'users', uid)); return s.exists() ? s.data() : null; },
    saveProgress(uid, data) { return setDoc(doc(db, 'users', uid), data); },
    /* Shared bank: bank/{word}. Everyone signed in reads it; anyone can add a word; only its author can change it. */
    watchBank(cb, onErr) {
      return onSnapshot(collection(db, 'bank'), (snap) => {
        const out = {};
        snap.forEach((d) => { const x = d.data(); if (x && x.w && x.vi) out[String(x.w).toLowerCase()] = { w: String(x.w).toLowerCase(), vi: x.vi, ex: x.ex || '', d: x.d, by: x.byName || '', uid: x.by || '' }; });
        cb(out);
      }, onErr);
    },
    /* Public progress summary at stats/{uid}: readable by every signed-in learner (Progress > people / compare). */
    saveStats(uid, data) { return setDoc(doc(db, 'stats', uid), data); },
    watchStats(cb, onErr) {
      return onSnapshot(collection(db, 'stats'), (snap) => { const out = {}; snap.forEach((d) => { out[d.id] = d.data(); }); cb(out); }, onErr);
    },
    /* Words waiting for a Vietnamese meaning: pending/{word}. Anyone signed in can submit; an admin fills the meaning and moves it to the bank. */
    watchPending(cb, onErr) {
      return onSnapshot(collection(db, 'pending'), (snap) => { const out = []; snap.forEach((d) => { const x = d.data(); if (x && x.w) out.push({ id: d.id, w: String(x.w).toLowerCase(), d: x.d || 'everyday', ex: x.ex || '', by: x.byName || '', at: x.at && x.at.toMillis ? x.at.toMillis() : 0 }); }); cb(out); }, onErr);
    },
    async addPending(list) {
      const u = auth.currentUser; if (!u) throw new Error('not signed in');
      const res = await Promise.allSettled(list.map((x) => setDoc(doc(db, 'pending', keyId(x.w)), {
        w: String(x.w).trim().toLowerCase(), d: x.d || 'everyday', ex: String(x.ex || '').slice(0, 300), by: u.uid, byName: (u.displayName || '').slice(0, 80), at: serverTimestamp(),
      })));
      return res.filter((r) => r.status === 'fulfilled').length;
    },
    async removePending(words) {
      const res = await Promise.allSettled(words.map((w) => deleteDoc(doc(db, 'pending', keyId(w)))));
      return res.filter((r) => r.status === 'fulfilled').length;
    },
    async addWords(list) {
      const u = auth.currentUser; if (!u) throw new Error('not signed in');
      const res = await Promise.allSettled(list.map((x) => setDoc(doc(db, 'bank', keyId(x.w)), {
        w: String(x.w).trim().toLowerCase(), vi: String(x.vi).trim().slice(0, 120), d: x.d, ex: String(x.ex || '').slice(0, 300),
        by: u.uid, byName: (u.displayName || '').slice(0, 80), at: serverTimestamp(),
      })));
      return res.filter((r) => r.status === 'fulfilled').length;
    },
  });
}
WG.ready = true;
window.dispatchEvent(new Event('wg-ready'));
