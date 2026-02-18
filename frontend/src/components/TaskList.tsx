'use client';

import type { Task } from '@/types';

interface TaskListProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
}

export default function TaskList({
  tasks,
  onEdit,
  onDelete,
  onToggle,
}: TaskListProps) {
  
  if (tasks.length === 0) {
    return (
      <div className="bg-white dark:bg-zinc-800 rounded-lg shadow p-8 text-center">
        <p className="text-zinc-500 dark:text-zinc-400">
          No tasks found. Create your first task to get started!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <div
          key={task.id}
          className="bg-white dark:bg-zinc-800 rounded-lg shadow p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between gap-4">
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                
                <button
                  onClick={() => onToggle(task.id)}
                  className="shrink-0 w-5 h-5 rounded border-2 border-zinc-300 dark:border-zinc-600 flex items-center justify-center hover:border-blue-500 dark:hover:border-blue-400 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  aria-label={`Toggle task ${task.title}`}
                >
                  {task.status === 'completed' && (
                    <svg
                      className="w-4 h-4 text-blue-600 dark:text-blue-400"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </button>

                
                <h3
                  className={`text-lg font-medium ${
                    task.status === 'completed'
                      ? 'line-through text-zinc-500 dark:text-zinc-500'
                      : 'text-zinc-900 dark:text-zinc-50'
                  }`}
                >
                  {task.title}
                </h3>

                
                <span
                  className={`shrink-0 px-2 py-1 text-xs font-medium rounded-full ${
                    task.status === 'completed'
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                  }`}
                >
                  {task.status}
                </span>
              </div>

              
              {task.description && (
                <p className="text-sm text-zinc-600 dark:text-zinc-400 ml-8">
                  {task.description}
                </p>
              )}

              
              <p className="text-xs text-zinc-500 dark:text-zinc-500 mt-2 ml-8">
                Created: {new Date(task.createdAt).toLocaleDateString()}
              </p>
            </div>

            
            <div className="shrink-0 flex gap-2">
              <button
                onClick={() => onEdit(task)}
                className="px-3 py-1 text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                aria-label={`Edit task ${task.title}`}
              >
                Edit
              </button>
              <button
                onClick={() => onDelete(task.id)}
                className="px-3 py-1 text-sm font-medium text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                aria-label={`Delete task ${task.title}`}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
