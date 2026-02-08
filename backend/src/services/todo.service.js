import Todo from '../models/Todo.model.js';
import mongoose from 'mongoose';



class TodoService {

    async getAllTodos(userId, filters = {}) {
        const { completed, priority, search, sort = '-createdAt', limit = 50, page = 1 } = filters;

        const query = { user: userId };

        if (completed !== undefined) {
            query.completed = completed === 'true';
        }

        if (priority) {
            query.priority = priority;
        }

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (page - 1) * limit;

        const [todos, total] = await Promise.all([
            Todo.find(query)
                .sort(sort)
                .limit(Number(limit))
                .skip(skip),
            Todo.countDocuments(query)
        ]);

        const todosJSON = todos.map(todo => todo.toJSON());

        return {
            data: todosJSON,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        };
    }


    async getTodoById(userId, todoId) {
        if (!mongoose.Types.ObjectId.isValid(todoId)) {
            throw new Error('Invalid todo ID format');
        }

        const todo = await Todo.findOne({
            _id: todoId,
            user: userId
        });

        if (!todo) {
            throw new Error('Todo not found or access denied');
        }

        return todo;
    }


    async createTodo(userId, todoData) {
        if (!todoData.title || todoData.title.trim().length < 3) {
            throw new Error('Title must be at least 3 characters');
        }

        const todo = new Todo({
            ...todoData,
            user: userId
        });

        await todo.save();

        return todo;
    }


    async updateTodo(userId, todoId, updateData) {
        if (!mongoose.Types.ObjectId.isValid(todoId)) {
            throw new Error('Invalid todo ID format');
        }

        delete updateData.user;
        delete updateData.createdAt;
        delete updateData.updatedAt;

        const todo = await Todo.findOneAndUpdate(
            { _id: todoId, user: userId },
            { $set: updateData },
            { new: true, runValidators: true }
        );

        if (!todo) {
            throw new Error('Todo not found or access denied');
        }

        return todo;
    }


    async deleteTodo(userId, todoId) {
        if (!mongoose.Types.ObjectId.isValid(todoId)) {
            throw new Error('Invalid todo ID format');
        }

        const todo = await Todo.findOneAndDelete({
            _id: todoId,
            user: userId
        });

        if (!todo) {
            throw new Error('Todo not found or access denied');
        }

        return todo;
    }


    async toggleComplete(userId, todoId) {
        const todo = await this.getTodoById(userId, todoId);
        await todo.toggleComplete();
        return todo;
    }


    async bulkUpdate(userId, ids, updateData) {
        const session = await mongoose.startSession();

        try {
            session.startTransaction();

            delete updateData.user;

            const results = await Todo.updateMany(
                { _id: { $in: ids }, user: userId },
                { $set: updateData },
                { session, runValidators: true }
            );

            await session.commitTransaction();

            return {
                modifiedCount: results.modifiedCount,
                matchedCount: results.matchedCount
            };
        } catch (error) {
            await session.abortTransaction();
            throw error;
        } finally {
            session.endSession();
        }
    }


    async bulkDelete(userId, ids) {
        const session = await mongoose.startSession();

        try {
            session.startTransaction();

            const result = await Todo.deleteMany(
                { _id: { $in: ids }, user: userId },
                { session }
            );

            await session.commitTransaction();

            return { deletedCount: result.deletedCount };
        } catch (error) {
            await session.abortTransaction();
            throw error;
        } finally {
            session.endSession();
        }
    }


    async getStatistics(userId) {
        return await Todo.getUserStatistics(userId);
    }


    async getTodosByPriority(userId, priority) {
        return await Todo.findByUserAndPriority(userId, priority);
    }
}

export default new TodoService();