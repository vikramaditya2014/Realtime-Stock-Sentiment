// Firebase client and adminless setup for Next.js client components
import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

let app: FirebaseApp | undefined;

export type FirebaseConfig = {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
};

export function initFirebase(config: FirebaseConfig) {
  if (!getApps().length) {
    app = initializeApp(config);
  }
  return app!;
}

export function getFirebaseAuth() {
  if (!app) throw new Error('Firebase not initialized');
  return getAuth(app);
}

export function getFirebaseDB() {
  if (!app) throw new Error('Firebase not initialized');
  return getFirestore(app);
}

export async function googleSignIn() {
  const auth = getFirebaseAuth();
  const provider = new GoogleAuthProvider();
  await signInWithPopup(auth, provider);
}

export async function logout() {
  const auth = getFirebaseAuth();
  await signOut(auth);
}

export function watchAuth(callback: (user: User | null) => void) {
  const auth = getFirebaseAuth();
  return onAuthStateChanged(auth, callback);
}