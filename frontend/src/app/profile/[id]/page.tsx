'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

type StoredUser = {
  id?: string;
  _id?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
};

function getUserIdFromBrowser(): string | null {
  if (typeof window === 'undefined') return null;

  // 1) Preferred: the user object saved on login/signup
  const rawUser = window.localStorage.getItem('user');
  if (rawUser) {
    try {
      const u = JSON.parse(rawUser) as StoredUser;
      const id = u.id ?? u._id;
      if (typeof id === 'string' && id.length > 0) return id;
    } catch {
      // ignore parse errors
    }
  }

  // 2) Optional fallback: some apps store it separately
  const directId = window.localStorage.getItem('userId');
  if (directId) return directId;

  return null;
}

export default function ProfilePageUser() {
  const router = useRouter();
  const params = useParams<{ id: string }>();

  useEffect(() => {
    const loggedInId = getUserIdFromBrowser();

    // Not logged in (or storage cleared)
    if (!loggedInId) {
      router.replace('/signin');
      return;
    }

    // Security: if someone manually types /profile/<otherId>, force them back
    // to their own dashboard.
    const requestedId = params?.id;
    const requestedIsMe = !requestedId || requestedId === 'me';

    if (!requestedIsMe && requestedId !== loggedInId) {
      router.replace(`/profile/${loggedInId}/General`);
      return;
    }

    // Normal: always land on General
    router.replace(`/profile/${loggedInId}/General`);
  }, [params?.id, router]);

  return <div className="text-sm text-muted-foreground">Loading profile…</div>;
}
