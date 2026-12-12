import {
  EmailAuthProvider, GoogleAuthProvider, createUserWithEmailAndPassword, linkWithCredential, linkWithPopup,
  signInWithCredential, signInWithEmailAndPassword, signInWithPopup, signOut,
} from 'firebase/auth';
import { clientAuth } from './firebase/client';

/** Guests keep their progress: the anonymous account is upgraded in place, same UID. */
export async function googleSignIn() {
  const auth = clientAuth();
  const provider = new GoogleAuthProvider();
  const cur = auth.currentUser;
  try {
    if (cur?.isAnonymous) await linkWithPopup(cur, provider);
    else await signInWithPopup(auth, provider);
  } catch (e) {
    // The Google account already has a PULSE account: switch to it. Guest progress is not merged yet.
    if ((e as { code?: string }).code === 'auth/credential-already-in-use') {
      const cred = GoogleAuthProvider.credentialFromError(e as never);
      if (cred) { await signInWithCredential(auth, cred); return; }
    }
    throw e;
  }
  await auth.currentUser?.getIdToken(true);
}

export async function emailAuth(mode: 'signup' | 'signin', email: string, password: string) {
  const auth = clientAuth();
  const cur = auth.currentUser;
  if (mode === 'signin') { await signInWithEmailAndPassword(auth, email, password); return; }
  if (cur?.isAnonymous) await linkWithCredential(cur, EmailAuthProvider.credential(email, password));
  else await createUserWithEmailAndPassword(auth, email, password);
  await auth.currentUser?.getIdToken(true);
}

export const signOutUser = () => signOut(clientAuth());

export function friendlyAuthError(e: unknown): string {
  const code = (e as { code?: string }).code ?? '';
  const map: Record<string, string> = {
    'auth/invalid-credential': 'Email or password is wrong.',
    'auth/wrong-password': 'Email or password is wrong.',
    'auth/user-not-found': 'No account with that email.',
    'auth/email-already-in-use': 'That email already has an account. Use Sign in instead.',
    'auth/weak-password': 'Use at least 6 characters.',
    'auth/invalid-email': 'That email address is not valid.',
    'auth/popup-closed-by-user': 'The sign-in window was closed.',
    'auth/operation-not-allowed': 'This sign-in method is not enabled in Firebase yet.',
  };
  return map[code] ?? 'Something went wrong. Try again.';
}
