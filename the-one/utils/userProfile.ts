import type { User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { User, UserRole } from '../types';
import { initialsAvatar } from './avatar';

/**
 * Loads the Firestore profile for a signed-in Firebase user, creating it the
 * first time (Google / Apple sign-ups). Every social sign-in goes through here
 * so an Apple account gets exactly the same users/{uid} doc as a Google one.
 *
 * `nameHint` is the name the provider handed over outside the Firebase user —
 * Apple shares the name only on the very first sign-in, and never through
 * `displayName` in the JS SDK — so it is used when creating the doc.
 */
export async function ensureUserProfile(firebaseUser: FirebaseUser, nameHint?: string | null): Promise<{ user: User; created: boolean }> {
  const fullName = (nameHint || firebaseUser.displayName || '').trim();
  const [first, ...rest] = fullName.split(/\s+/).filter(Boolean);

  let userData: User = {
    id: firebaseUser.uid,
    firstName: first || 'User',
    lastName: rest.join(' '),
    // Apple may hand out a private relay address (…@privaterelay.appleid.com)
    // or none at all; store whatever we were given.
    email: firebaseUser.email || '',
    role: UserRole.CLIENT,
    avatar: firebaseUser.photoURL || initialsAvatar(first || 'User', rest.join(' ')),
    memberSince: new Date().getFullYear().toString(),
    level: 'Athlete',
  };

  let created = false;
  try {
    const userRef = doc(db, 'users', firebaseUser.uid);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      const data = userSnap.data();
      userData = { ...userData, ...data, role: data.role as UserRole };
    } else {
      await setDoc(userRef, userData);
      created = true;
    }
  } catch (err) {
    console.error('Error syncing user to Firestore:', err);
  }

  return { user: userData, created };
}
