// Centralized session types for FreightMind

declare global {
  namespace Express {
    interface Request {
      user?: SessionUser;
    }
  }
}

declare module 'express-session' {
  interface SessionData {
    user?: SessionUser;
  }
}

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