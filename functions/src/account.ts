import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue, type DocumentReference, type Firestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';

// Account deletion (App Store guideline 5.1.1(v), Google Play data deletion).
// The signed-in user deletes their own account and the data that is theirs;
// coaches' and other people's data is left alone.

if (!getApps().length) initializeApp();

const SUPPORT_TEAM = 'support-team';

type Bucket = ReturnType<ReturnType<typeof getStorage>['bucket']>;

/** Deletes every Storage object under `prefix`. Missing files are fine. */
async function deletePrefix(bucket: Bucket, prefix: string): Promise<void> {
  try {
    await bucket.deleteFiles({ prefix, force: true });
  } catch (err) {
    console.warn(`deleteMyAccount: could not delete storage prefix ${prefix}:`, (err as Error).message);
  }
}

/**
 * Storage object path from a Firebase download URL
 * (https://firebasestorage.googleapis.com/v0/b/<bucket>/o/<encoded path>?alt=media&token=…).
 */
function storagePathFromUrl(url: unknown): string | null {
  if (typeof url !== 'string') return null;
  const m = url.match(/\/o\/([^?#]+)/);
  if (!m) return null;
  try {
    return decodeURIComponent(m[1]);
  } catch {
    return null;
  }
}

async function deleteObject(bucket: Bucket, path: string): Promise<void> {
  try {
    await bucket.file(path).delete({ ignoreNotFound: true });
  } catch (err) {
    console.warn(`deleteMyAccount: could not delete ${path}:`, (err as Error).message);
  }
}

/**
 * Conversations:
 *  - Support threads (the user + the support team) belong to the user → deleted
 *    whole, with their attachments.
 *  - Threads with a coach: only the user's own messages and attachments are
 *    deleted; the coach keeps their side. The user's cached name/photo is
 *    removed so the thread shows "Deleted user". A thread left empty is deleted.
 */
async function deleteConversations(db: Firestore, bucket: Bucket, uid: string): Promise<number> {
  const snap = await db.collection('conversations').where('participants', 'array-contains', uid).get();
  for (const conv of snap.docs) {
    const data = conv.data();
    const participants: string[] = Array.isArray(data.participants) ? data.participants : [];
    const others = participants.filter((p) => p !== uid && p !== SUPPORT_TEAM);
    const isSupport = data.type === 'support' || others.length === 0;

    if (isSupport) {
      await deletePrefix(bucket, `chat/${conv.id}/`);
      await db.recursiveDelete(conv.ref);
      continue;
    }

    const mine = await conv.ref.collection('messages').where('senderId', '==', uid).get();
    const writer = db.bulkWriter();
    for (const msg of mine.docs) {
      const m = msg.data();
      for (const url of [m.imageUrl, m.videoUrl]) {
        const path = storagePathFromUrl(url);
        // Only files stored for this thread — never follow a link elsewhere.
        if (path && path.startsWith(`chat/${conv.id}/`)) await deleteObject(bucket, path);
      }
      writer.delete(msg.ref);
    }
    await writer.close();

    const latest = await conv.ref.collection('messages').orderBy('timestamp', 'desc').limit(1).get();
    if (latest.empty) {
      await deletePrefix(bucket, `chat/${conv.id}/`);
      await db.recursiveDelete(conv.ref);
      continue;
    }
    const last = latest.docs[0].data();
    await conv.ref.update({
      [`participantDetails.${uid}`]: FieldValue.delete(),
      [`unreadCounts.${uid}`]: FieldValue.delete(),
      lastMessage: typeof last.text === 'string' ? last.text : '',
      lastMessageTimestamp: last.timestamp ?? FieldValue.serverTimestamp(),
    });
  }
  return snap.size;
}

/** Custom program requests (incl. diagnostic photos/videos) are the athlete's own. */
async function deleteCustomRequests(db: Firestore, bucket: Bucket, uid: string): Promise<number> {
  const snap = await db.collection('custom_requests').where('athleteId', '==', uid).get();
  for (const req of snap.docs) {
    await deletePrefix(bucket, `diagnostics/${req.id}/`);
    await db.recursiveDelete(req.ref);
  }
  return snap.size;
}

/**
 * Activity log entries (sign-ins, purchases, finished workouts) are kept for
 * the business's records but stripped of anything that identifies the person.
 */
async function anonymiseLogs(db: Firestore, uid: string): Promise<number> {
  const snap = await db.collection('system_logs').where('userId', '==', uid).get();
  const writer = db.bulkWriter();
  for (const log of snap.docs) {
    const title = log.data().title;
    writer.update(log.ref, {
      userId: FieldValue.delete(),
      userName: 'Deleted user',
      userEmail: FieldValue.delete(),
      userAvatar: FieldValue.delete(),
      description: `${typeof title === 'string' ? title : 'Event'} (account deleted)`,
    });
  }
  await writer.close();
  return snap.size;
}

export const deleteMyAccount = onCall(
  {
    region: 'me-central1',
    timeoutSeconds: 300,
    memory: '512MiB',
  },
  async (request) => {
    const uid = request.auth?.uid;
    if (!uid) throw new HttpsError('unauthenticated', 'Must be signed in.');
    const confirm = (request.data as { confirm?: unknown } | undefined)?.confirm;
    if (confirm !== true) throw new HttpsError('invalid-argument', 'confirm must be true.');

    const db = getFirestore();
    const bucket = getStorage().bucket();
    const userRef: DocumentReference = db.collection('users').doc(uid);

    // Staff accounts own courses, libraries and other people's programs, so
    // they are removed by an administrator, not self-service.
    const userSnap = await userRef.get();
    const role = userSnap.exists ? userSnap.get('role') : undefined;
    if (role === 'Admin' || role === 'Coach' || role === 'Support') {
      throw new HttpsError('failed-precondition', 'Staff accounts are removed by an administrator.');
    }

    const conversations = await deleteConversations(db, bucket, uid);
    const requests = await deleteCustomRequests(db, bucket, uid);
    const logs = await anonymiseLogs(db, uid);

    // Profile photos uploaded from the Profile page: avatars/{uid}_{timestamp}.
    await deletePrefix(bucket, `avatars/${uid}_`);
    // Anything stored under a per-user folder.
    await deletePrefix(bucket, `users/${uid}/`);

    // users/{uid} and every subcollection (progress, vitals, hold_prs,
    // nutrition_log, custom_foods, grocery, workout_logs, …).
    await db.recursiveDelete(userRef);

    // Last: the sign-in itself. If the Auth user is already gone, that's fine.
    try {
      await getAuth().deleteUser(uid);
    } catch (err) {
      if ((err as { code?: string }).code !== 'auth/user-not-found') {
        console.error('deleteMyAccount: auth delete failed:', (err as Error).message);
        throw new HttpsError('internal', 'Your data was deleted but the sign-in could not be removed. Please try again.');
      }
    }

    console.log(`deleteMyAccount: deleted ${uid} (conversations ${conversations}, requests ${requests}, logs anonymised ${logs}).`);
    return { ok: true };
  }
);
