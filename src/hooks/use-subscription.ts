
'use client';

import { useMemo } from 'react';
import { doc } from 'firebase/firestore';
import { useDoc, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import type { User as DasterdlyUser } from '@/types/user';

/**
 * A hook to get the real-time status of the current user, including subscription and game stats.
 * @returns An object with the user's status.
 */
export function useUserStatus() {
  const { user } = useUser();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userData, isLoading: isUserDocLoading } = useDoc<DasterdlyUser>(userDocRef);

  const status = useMemo(() => {
    if (!userData) {
      return {
        isPro: false,
        trialActive: false,
        trialEnds: null,
        isLoading: true,
        level: 1,
        experiencePoints: 0,
      };
    }

    const now = new Date();
    const trialEndsDate = userData.trialEnds instanceof Date ? userData.trialEnds : new Date(userData.trialEnds);
    const trialActive = trialEndsDate > now;

    return {
      isPro: userData.isPro,
      trialActive: trialActive && !userData.isPro,
      trialEnds: trialEndsDate,
      isLoading: false,
      level: userData.level,
      experiencePoints: userData.experiencePoints,
    };
  }, [userData]);

  return status;
}
