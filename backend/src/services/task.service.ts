import prisma from '../utils/prisma';

export interface CreateTaskDto {
  title: string;
  description?: string;
  status?: 'pending' | 'completed';
}

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  status?: 'pending' | 'completed';
}

export interface TaskQueryOptions {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}

export interface PaginatedTasks {
  tasks: any[];
  total: number;
  page: number;
  totalPages: number;
}

export class TaskService {
  /**
   * Create a new task with user ownership
   */
  async create(userId: string, data: CreateTaskDto) {
    const task = await prisma.task.create({
      data: {
        title: data.title.trim(),
        description: data.description?.trim() || null,
        status: data.status || 'pending',
        userId
      }
    });

    return task;
  }

  /**
   * Find all tasks for a user with pagination, filtering, and search
   */
  async findAll(userId: string, options: TaskQueryOptions): Promise<PaginatedTasks> {
    const page = options.page || 1;
    const limit = options.limit || 10;
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {
      userId
    };

    // Add status filter if provided
    if (options.status) {
      where.status = options.status;
    }

    // Add search filter if provided
    if (options.search) {
      where.title = {
        contains: options.search,
        mode: 'insensitive'
      };
    }

    // Get total count and tasks
    const [total, tasks] = await Promise.all([
      prisma.task.count({ where }),
      prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc'
        }
      })
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      tasks,
      total,
      page,
      totalPages
    };
  }

  /**
   * Find a task by ID with ownership check
   * Returns null if task doesn't exist or user doesn't own it
   */
  async findById(userId: string, taskId: string) {
    const task = await prisma.task.findFirst({
      where: {
        id: taskId,
        userId
      }
    });

    return task;
  }

  /**
   * Update a task with ownership check
   * Returns null if task doesn't exist or user doesn't own it
   */
  async update(userId: string, taskId: string, data: UpdateTaskDto) {
    // First check if task exists and user owns it
    const existingTask = await this.findById(userId, taskId);
    if (!existingTask) {
      return null;
    }

    // Update the task
    const updateData: any = {};
    if (data.title !== undefined) {
      updateData.title = data.title.trim();
    }
    if (data.description !== undefined) {
      updateData.description = data.description.trim() || null;
    }
    if (data.status !== undefined) {
      updateData.status = data.status;
    }

    const task = await prisma.task.update({
      where: {
        id: taskId
      },
      data: updateData
    });

    return task;
  }

  /**
   * Delete a task with ownership check
   * Returns false if task doesn't exist or user doesn't own it
   */
  async delete(userId: string, taskId: string): Promise<boolean> {
    // First check if task exists and user owns it
    const existingTask = await this.findById(userId, taskId);
    if (!existingTask) {
      return false;
    }

    // Delete the task
    await prisma.task.delete({
      where: {
        id: taskId
      }
    });

    return true;
  }

  /**
   * Toggle task status with ownership check
   * Returns null if task doesn't exist or user doesn't own it
   */
  async toggle(userId: string, taskId: string) {
    // First check if task exists and user owns it
    const existingTask = await this.findById(userId, taskId);
    if (!existingTask) {
      return null;
    }

    // Toggle the status
    const newStatus = existingTask.status === 'pending' ? 'completed' : 'pending';

    const task = await prisma.task.update({
      where: {
        id: taskId
      },
      data: {
        status: newStatus
      }
    });

    return task;
  }
}

export const taskService = new TaskService();
