import { PrismaClient, User } from '@prisma/client';
import { hashPassword, comparePassword } from '../utils/password';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import prisma from '../utils/prisma';
import { ValidationError, AuthenticationError, NotFoundError } from '../middleware/errorHandler';

export interface RegisterDto {
  email: string;
  password: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: Omit<User, 'password'>;
}

export class AuthService {
  /**
   * Register a new user with email uniqueness check
   * Hashes password before storing
   * Returns user data without password
   */
  async register(data: RegisterDto): Promise<Omit<User, 'password'>> {
    const { email, password } = data;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      throw new ValidationError('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword
      }
    });

    // Return user without password
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  /**
   * Login user with credentials verification
   * Generates access and refresh tokens on success
   * Returns tokens and user data
   */
  async login(data: LoginDto): Promise<AuthResponse> {
    const { email, password } = data;

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      throw new AuthenticationError('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      throw new AuthenticationError('Invalid credentials');
    }

    // Generate tokens
    const tokenPayload = {
      userId: user.id,
      email: user.email
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Return tokens and user without password
    const { password: _, ...userWithoutPassword } = user;

    return {
      accessToken,
      refreshToken,
      user: userWithoutPassword
    };
  }

  /**
   * Refresh access token using refresh token
   * Returns new access token
   */
  async refresh(refreshToken: string): Promise<{ accessToken: string }> {
    try {
      // Verify refresh token
      const payload = verifyRefreshToken(refreshToken);

      // Generate new access token
      const accessToken = generateAccessToken({
        userId: payload.userId,
        email: payload.email
      });

      return { accessToken };
    } catch (error) {
      throw new AuthenticationError('Invalid or expired refresh token');
    }
  }

  /**
   * Logout user by invalidating tokens
   * Note: In a production system, you would typically maintain a token blacklist
   * or use a more sophisticated token invalidation mechanism
   */
  async logout(userId: string): Promise<void> {
    // In a simple implementation, logout is handled client-side by removing tokens
    // For a more robust solution, you could:
    // 1. Maintain a token blacklist in Redis
    // 2. Store refresh tokens in database and delete on logout
    // 3. Use short-lived tokens and rely on expiration
    
    // For now, this is a placeholder that confirms the user exists
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Logout is primarily handled client-side by removing tokens
    return;
  }
}

export default new AuthService();
