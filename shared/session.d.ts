import "express-session";
import { SessionUser } from "../server/types/session";

declare module "express-session" {
  interface SessionData {
    user?: SessionUser;
    googleOAuthState?: string;
  }
}