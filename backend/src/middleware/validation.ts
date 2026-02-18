import { Request, Response, NextFunction } from 'express';
import { ValidationError } from './errorHandler';

/**
 * Validation middleware for task creation
 * Validates that title is required and status is valid
 */
export function validateTaskCreation(req: Request, res: Response, next: NextFunction): void {
  const { title, status } = req.body;
  const errors: string[] = [];

  // Validate title is required
  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    errors.push('Title is required and must be a non-empty string');
  }

  // Validate status if provided
  if (status !== undefined) {
    if (typeof status !== 'string') {
      errors.push('Status must be a string');
    } else if (status !== 'pending' && status !== 'completed') {
      errors.push('Status must be either "pending" or "completed"');
    }
  }

  // Validate description if provided
  if (req.body.description !== undefined && typeof req.body.description !== 'string') {
    errors.push('Description must be a string');
  }

  if (errors.length > 0) {
    next(new ValidationError('Invalid task data', errors));
    return;
  }

  next();
}

/**
 * Validation middleware for task updates
 * Validates that at least one field is provided and values are valid
 */
export function validateTaskUpdate(req: Request, res: Response, next: NextFunction): void {
  const { title, description, status } = req.body;
  const errors: string[] = [];

  // Check if at least one field is provided
  if (title === undefined && description === undefined && status === undefined) {
    next(new ValidationError('At least one field (title, description, or status) must be provided'));
    return;
  }

  // Validate title if provided
  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim().length === 0) {
      errors.push('Title must be a non-empty string');
    }
  }

  // Validate status if provided
  if (status !== undefined) {
    if (typeof status !== 'string') {
      errors.push('Status must be a string');
    } else if (status !== 'pending' && status !== 'completed') {
      errors.push('Status must be either "pending" or "completed"');
    }
  }

  // Validate description if provided
  if (description !== undefined && typeof description !== 'string') {
    errors.push('Description must be a string');
  }

  if (errors.length > 0) {
    next(new ValidationError('Invalid task update data', errors));
    return;
  }

  next();
}
