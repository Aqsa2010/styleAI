"use client";

import { useFirebase } from '@/firebase/provider';

// This is just a re-export of the useUser hook from the provider.
// This file can be used to add more user-related hooks in the future.
// For now, it keeps the project structure consistent.
export { useUser } from '@/firebase/provider';
