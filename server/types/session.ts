// Centralized session types for FreightMind

// Remove this declaration since it conflicts with shared/session.d.ts
// Express Request interface is extended in shared/session.d.ts

export interface SessionUser {
  id: number;
  username: string;
  email: string;
  fullName: string;
  role: string;
  companyName?: string | null;
  isTrial?: boolean;
  isSubscribed?: boolean;
  subscriptionStatus?: string | null;
  trialEndsAt?: string | null; // ISO string for session storage
  isActive?: boolean;
  isVerified?: boolean;
  createdAt?: string; // ISO string for session storage
  firebaseUid?: string | null;
  [key: string]: any; // Allow additional properties for extensibility
}