import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { AuthenticationError } from './errorHandler';

/**
 * Authentication middleware that verifies JWT tokens
 * Extracts user info from token and attaches to request
 * Returns 401 for missing or invalid tokens
 */
export function authenticateToken(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : null;

  if (!token) {
    next(new AuthenticationError('Access token is required'));
    return;
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = payload;
    next();
  } catch (error) {
    next(new AuthenticationError('Invalid or expired access token'));
    return;
  }
}
