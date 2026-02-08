import todoService from '../services/todo.service.js';


class TodoController {
    /*
     GET /api/todos
     */
    async getAll(req, res) {
        try {
            const filters = {
                completed: req.query.completed,
                priority: req.query.priority,
                search: req.query.search,
                sort: req.query.sort,
                limit: req.query.limit,
                page: req.query.page
            };

            const result = await todoService.getAllTodos(req.userId, filters);

            res.status(200).json({
                success: true,
                ...result
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    /*
     GET /api/todos/:id
     */
    async getById(req, res) {
        try {
            const todo = await todoService.getTodoById(req.userId, req.params.id);

            res.status(200).json({
                success: true,
                data: todo
            });
        } catch (error) {
            const statusCode = error.message.includes('not found') ? 404 : 400;
            res.status(statusCode).json({
                success: false,
                message: error.message
            });
        }
    }

    /*
     POST /api/todos
     */
    async create(req, res) {
        try {
            const todo = await todoService.createTodo(req.userId, req.body);

            res.status(201).json({
                success: true,
                data: todo,
                message: 'Todo created successfully'
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }

    /*
     PUT /api/todos/:id
     */
    async update(req, res) {
        try {
            const todo = await todoService.updateTodo(req.userId, req.params.id, req.body);

            res.status(200).json({
                success: true,
                data: todo,
                message: 'Todo updated successfully'
            });
        } catch (error) {
            const statusCode = error.message.includes('not found') ? 404 : 400;
            res.status(statusCode).json({
                success: false,
                message: error.message
            });
        }
    }

    /*
     DELETE /api/todos/:id
     */
    async delete(req, res) {
        try {
            await todoService.deleteTodo(req.userId, req.params.id);

            res.status(200).json({
                success: true,
                message: 'Todo deleted successfully'
            });
        } catch (error) {
            const statusCode = error.message.includes('not found') ? 404 : 400;
            res.status(statusCode).json({
                success: false,
                message: error.message
            });
        }
    }

    /*
     PATCH /api/todos/:id/toggle
     */
    async toggleComplete(req, res) {
        try {
            const todo = await todoService.toggleComplete(req.userId, req.params.id);

            res.status(200).json({
                success: true,
                data: todo,
                message: 'Todo status toggled'
            });
        } catch (error) {
            const statusCode = error.message.includes('not found') ? 404 : 400;
            res.status(statusCode).json({
                success: false,
                message: error.message
            });
        }
    }

    /*
     PUT /api/todos/bulk
     */
    async bulkUpdate(req, res) {
        try {
            const { ids, updateData } = req.body;

            if (!ids || !Array.isArray(ids) || ids.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'IDs array is required'
                });
            }

            const result = await todoService.bulkUpdate(req.userId, ids, updateData);

            res.status(200).json({
                success: true,
                data: result,
                message: `${result.modifiedCount} todos updated`
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }

    /*
     DELETE /api/todos/bulk
     */
    async bulkDelete(req, res) {
        try {
            const { ids } = req.body;

            if (!ids || !Array.isArray(ids) || ids.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'IDs array is required'
                });
            }

            const result = await todoService.bulkDelete(req.userId, ids);

            res.status(200).json({
                success: true,
                data: result,
                message: `${result.deletedCount} todos deleted`
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }

    /*
     GET /api/todos/statistics
     */
    async getStatistics(req, res) {
        try {
            const stats = await todoService.getStatistics(req.userId);

            res.status(200).json({
                success: true,
                data: stats
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    /*
     GET /api/todos/priority/:priority
     */
    async getByPriority(req, res) {
        try {
            const todos = await todoService.getTodosByPriority(req.userId, req.params.priority);

            res.status(200).json({
                success: true,
                data: todos
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }
}

export default new TodoController();