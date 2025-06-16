import { Request, Response, NextFunction } from 'express';

export interface AuthenticatedRequest extends Request {
  user: {
    claims: {
      sub: string;
      email?: string;
      first_name?: string;
      last_name?: string;
      profile_image_url?: string;
    };
    access_token: string;
    refresh_token?: string;
    expires_at: number;
  };
}

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  next();
};

export const requireDriver = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    // This middleware would check if the user has a driver profile
    // Implementation would depend on your specific requirements
    next();
  } catch (error) {
    res.status(403).json({ message: 'Driver access required' });
  }
};
