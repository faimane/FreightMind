import "express-session";

declare module "express-session" {
  interface SessionData {
    user?: {
      id: number;
      username: string;
      email?: string;
      firstName?: string;
      lastName?: string;
      fullName?: string;
      role?: string;
      isActive?: boolean;
      isVerified?: boolean;
      createdAt?: string;
      firebaseUid?: string;
    };
    googleOAuthState?: string;
  }
}