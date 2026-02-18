import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import { validateTaskCreation, validateTaskUpdate } from '../middleware/validation';
import {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  toggleTask
} from '../controllers/task.controller';

const router = Router();

router.use(authenticateToken);
router.get('/', getTasks);
router.post('/', validateTaskCreation, createTask);
router.get('/:id', getTask);
router.patch('/:id', validateTaskUpdate, updateTask);
router.delete('/:id', deleteTask);
router.patch('/:id/toggle', toggleTask);

export default router;
