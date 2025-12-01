'use client';

import { useMemo } from 'react';
import { doc } from 'firebase/firestore';
import { useDoc, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import type { User as DasterdlyUser } from '@/types/user';

/**
 * A hook to get the real-time subscription status of the current user.
 * @returns An object with the user's subscription status.
 */
export function useSubscription() {
  const { user } = useUser();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userData } = useDoc<DasterdlyUser>(userDocRef);

  const status = useMemo(() => {
    if (!userData) {
      return {
        isPro: false,
        trialActive: false,
        trialEnds: null,
        isLoading: true,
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
    };
  }, [userData]);

  return status;
}
