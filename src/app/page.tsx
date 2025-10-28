
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { Loader2 } from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';

export default function RootPage() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const { appState } = useAppState();

  useEffect(() => {
    if (!isUserLoading) {
      const hasSetupInfo = appState.fullBodyPhotoDataUri &&
                             appState.handPhotoDataUri &&
                             appState.occasion;

      if (user) {
        if (hasSetupInfo) {
          router.replace('/home');
        } else {
          router.replace('/setup');
        }
      } else {
        router.replace('/login');
      }
    }
  }, [user, isUserLoading, router, appState]);

  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
    </div>
  );
}
