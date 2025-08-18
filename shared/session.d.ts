import "express-session";
import { SessionUser } from "../server/types/session";

declare module "express-session" {
  interface SessionData {
    userId?: number;
    userRole?: string;
    user?: SessionUser;
    googleOAuthState?: string;
  }
}