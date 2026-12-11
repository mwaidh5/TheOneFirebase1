import { useEffect, useRef } from 'react';
import type { User } from '../types';
import { ENROLLMENT_EVENT, purchaseMode, readEnrolledCourseIds, startPurchaseRecovery } from '../utils/purchases';

/**
 * In the app, enrollments are written by the server after a store purchase.
 * This re-reads them when a purchase is granted (buy, restore, or a recovered
 * purchase) so the screen updates, and starts purchase recovery once.
 */
export function useEnrollmentSync(currentUser: User | null | undefined, onUserUpdate?: (user: User) => void): void {
  const userRef = useRef(currentUser);
  userRef.current = currentUser;
  const updateRef = useRef(onUserUpdate);
  updateRef.current = onUserUpdate;

  useEffect(() => {
    if (purchaseMode() !== 'store' || !currentUser?.id) return;
    startPurchaseRecovery();
    const refresh = async () => {
      const user = userRef.current;
      if (!user) return;
      const ids = await readEnrolledCourseIds(user.id);
      const latest = userRef.current;
      if (ids && latest && latest.id === user.id) updateRef.current?.({ ...latest, enrolledCourseIds: ids });
    };
    window.addEventListener(ENROLLMENT_EVENT, refresh);
    return () => window.removeEventListener(ENROLLMENT_EVENT, refresh);
  }, [currentUser?.id]);
}
