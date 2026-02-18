'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import type { Task, CreateTaskDto, UpdateTaskDto, PaginatedTasks } from '@/types';
import FilterBar from '@/components/FilterBar';
import TaskForm from '@/components/TaskForm';
import TaskList from '@/components/TaskList';
import { showSuccess, showError, showConfirm } from '@/lib/notifications';

export default function DashboardPage() {
  const { isAuthenticated, isLoading, user, logout } = useAuth();
  const router = useRouter();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoadingTasks, setIsLoadingTasks] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/auth/login');
    }
  }, [isAuthenticated, isLoading, router]);

  const fetchTasks = async () => {
    try {
      setIsLoadingTasks(true);
      const result: PaginatedTasks = await apiClient.getTasks({
        page,
        limit: 10,
        status: statusFilter || undefined,
        search: searchTerm || undefined,
      });
      setTasks(result.tasks);
      setTotalPages(result.totalPages);
    } catch (err) {
      showError('Failed to load tasks');
      console.error('Error fetching tasks:', err);
    } finally {
      setIsLoadingTasks(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchTasks();
    }
  }, [isAuthenticated, statusFilter, searchTerm, page]);

  const handleStatusChange = (status: string) => {
    setStatusFilter(status);
    setPage(1);
  };

  const handleSearchChange = (search: string) => {
    setSearchTerm(search);
    setPage(1);
  };

  
  const handleCreateTask = async (data: CreateTaskDto) => {
    try {
      await apiClient.createTask(data);
      showSuccess('Task created successfully');
      setShowForm(false);
      fetchTasks();
    } catch (err) {
      showError('Failed to create task');
      console.error('Error creating task:', err);
    }
  };

  
  const handleUpdateTask = async (data: UpdateTaskDto) => {
    if (!editingTask) return;

    try {
      await apiClient.updateTask(editingTask.id, data);
      showSuccess('Task updated successfully');
      setEditingTask(undefined);
      setShowForm(false);
      fetchTasks();
    } catch (err) {
      showError('Failed to update task');
      console.error('Error updating task:', err);
    }
  };

  
  const handleDeleteTask = async (id: string) => {
    const confirmed = await showConfirm(
      'This action cannot be undone.',
      'Are you sure you want to delete this task?',
      'Yes, delete it',
      'Cancel'
    );

    if (!confirmed) {
      return;
    }

    try {
      await apiClient.deleteTask(id);
      showSuccess('Task deleted successfully');
      fetchTasks();
    } catch (err) {
      showError('Failed to delete task');
      console.error('Error deleting task:', err);
    }
  };

  
  const handleToggleTask = async (id: string) => {
    try {
      await apiClient.toggleTask(id);
      showSuccess('Task status updated');
      fetchTasks();
    } catch (err) {
      showError('Failed to toggle task status');
      console.error('Error toggling task:', err);
    }
  };

  
  const handleEditClick = (task: Task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  
  const handleFormCancel = () => {
    setShowForm(false);
    setEditingTask(undefined);
  };

  
  const handleFormSubmit = (data: CreateTaskDto | UpdateTaskDto) => {
    if (editingTask) {
      handleUpdateTask(data);
    } else {
      handleCreateTask(data as CreateTaskDto);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-zinc-600 dark:text-zinc-400">Loading...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900">
      <header className="bg-white dark:bg-zinc-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            Task Dashboard
          </h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-zinc-600 dark:text-zinc-400">
              {user?.email}
            </span>
            <button
              onClick={() => logout()}
              className="px-4 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-50"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        <FilterBar
          status={statusFilter}
          search={searchTerm}
          onStatusChange={handleStatusChange}
          onSearchChange={handleSearchChange}
        />

        
        {!showForm && (
          <div className="mb-6">
            <button
              onClick={() => setShowForm(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              + Create New Task
            </button>
          </div>
        )}

        
        {showForm && (
          <TaskForm
            task={editingTask}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
          />
        )}

        
        {isLoadingTasks ? (
          <div className="text-center py-8">
            <p className="text-zinc-600 dark:text-zinc-400">Loading tasks...</p>
          </div>
        ) : (
          <TaskList
            tasks={tasks}
            onEdit={handleEditClick}
            onDelete={handleDeleteTask}
            onToggle={handleToggleTask}
          />
        )}

        
        {totalPages > 1 && (
          <div className="mt-6 flex justify-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-600 rounded-md text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-sm text-zinc-600 dark:text-zinc-400">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-600 rounded-md text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
