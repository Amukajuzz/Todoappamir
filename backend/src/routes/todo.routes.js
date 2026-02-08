import express from 'express';
import todoController from '../controllers/todo.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import {
    validateCreateTodo,
    validateUpdateTodo,
    validateIdParam,
    validateQueryParams,
    validateBulkOperation
} from '../middlewares/validators.js';

const router = express.Router();

router.use(authenticate);

router.get('/statistics', todoController.getStatistics);
router.get('/priority/:priority', todoController.getByPriority);

router.get('/', validateQueryParams, todoController.getAll);
router.get('/:id', validateIdParam, todoController.getById);
router.post('/', validateCreateTodo, todoController.create);
router.put('/:id', validateIdParam, validateUpdateTodo, todoController.update);
router.patch('/:id/toggle', validateIdParam, todoController.toggleComplete);
router.delete('/:id', validateIdParam, todoController.delete);

router.put('/bulk', validateBulkOperation, todoController.bulkUpdate);
router.delete('/bulk', validateBulkOperation, todoController.bulkDelete);

export default router;