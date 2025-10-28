
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { Loader2 } from 'lucide-react';

export default function RootPage() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();

  useEffect(() => {
    if (!isUserLoading) {
      // Check if user info is stored in session storage from the setup page
      const hasSetupInfo = sessionStorage.getItem("fullBodyPhotoDataUri") &&
                             sessionStorage.getItem("handPhotoDataUri") &&
                             sessionStorage.getItem("occasion");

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
  }, [user, isUserLoading, router]);

  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
    </div>
  );
}
