/// <reference path="../types/express.d.ts" />
import { Request, Response, NextFunction } from 'express';
import { taskService } from '../services/task.service';
import { NotFoundError } from '../middleware/errorHandler';

/**
 * Get all tasks for the authenticated user with pagination, filtering, and search
 */
export async function getTasks(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.userId;
    
    // Parse query parameters
    const page = req.query.page ? parseInt(req.query.page as string) : undefined;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
    const status = req.query.status as string | undefined;
    const search = req.query.search as string | undefined;

    const result = await taskService.findAll(userId, {
      page,
      limit,
      status,
      search
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * Get a single task by ID
 */
export async function getTask(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.userId;
    const taskId = req.params.id;

    const task = await taskService.findById(userId, taskId);

    if (!task) {
      throw new NotFoundError('Task not found');
    }

    res.json(task);
  } catch (error) {
    next(error);
  }
}

/**
 * Create a new task
 */
export async function createTask(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.userId;
    const { title, description, status } = req.body;

    const task = await taskService.create(userId, {
      title,
      description,
      status
    });

    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
}

/**
 * Update a task
 */
export async function updateTask(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.userId;
    const taskId = req.params.id;
    const { title, description, status } = req.body;

    const task = await taskService.update(userId, taskId, {
      title,
      description,
      status
    });

    if (!task) {
      throw new NotFoundError('Task not found');
    }

    res.json(task);
  } catch (error) {
    next(error);
  }
}

/**
 * Delete a task
 */
export async function deleteTask(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.userId;
    const taskId = req.params.id;

    const deleted = await taskService.delete(userId, taskId);

    if (!deleted) {
      throw new NotFoundError('Task not found');
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

/**
 * Toggle task status
 */
export async function toggleTask(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.userId;
    const taskId = req.params.id;

    const task = await taskService.toggle(userId, taskId);

    if (!task) {
      throw new NotFoundError('Task not found');
    }

    res.json(task);
  } catch (error) {
    next(error);
  }
}
