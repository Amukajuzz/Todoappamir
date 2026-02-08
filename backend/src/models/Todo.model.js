import mongoose from 'mongoose';



const todoSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Title is required'],
            trim: true,
            minlength: [3, 'Title must be at least 3 characters'],
            maxlength: [100, 'Title cannot exceed 100 characters']
        },
        description: {
            type: String,
            trim: true,
            maxlength: [500, 'Description cannot exceed 500 characters'],
            default: ''
        },
        completed: {
            type: Boolean,
            default: false
        },
        priority: {
            type: String,
            enum: {
                values: ['low', 'medium', 'high'],
                message: '{VALUE} is not a valid priority'
            },
            default: 'medium'
        },
        dueDate: {
            type: Date,
            validate: {
                validator: function(value) {
                    return !value || value >= new Date() || !this.isNew;
                },
                message: 'Due date must be in the future'
            }
        },
        tags: [{
            type: String,
            trim: true
        }],
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User', // Ссылка на модель User
            required: [true, 'User is required'],
            index: true // Индекс для быстрого поиска по пользователю
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

// Составной индекс: user + completed + createdAt
todoSchema.index({ user: 1, completed: 1, createdAt: -1 });
todoSchema.index({ user: 1, priority: 1 });

/*
 ВИРТУАЛЬНЫЕ ПОЛЯ
 */
todoSchema.virtual('isOverdue').get(function() {
    if (!this.dueDate || this.completed) return false;
    return this.dueDate < new Date();
});

/*
 МЕТОДЫ ЭКЗЕМПЛЯРА
 */
todoSchema.methods.toggleComplete = function() {
    this.completed = !this.completed;
    return this.save();
};

/*
СТАТИЧЕСКИЕ МЕТОДЫ
 */

// Получить статистику пользователя
todoSchema.statics.getUserStatistics = async function(userId) {
    const [stats] = await this.aggregate([
        { $match: { user: new mongoose.Types.ObjectId(userId) } },
        {
            $group: {
                _id: null,
                total: { $sum: 1 },
                completed: { $sum: { $cond: ['$completed', 1, 0] } },
                pending: { $sum: { $cond: ['$completed', 0, 1] } },
                high: { $sum: { $cond: [{ $eq: ['$priority', 'high'] }, 1, 0] } },
                medium: { $sum: { $cond: [{ $eq: ['$priority', 'medium'] }, 1, 0] } },
                low: { $sum: { $cond: [{ $eq: ['$priority', 'low'] }, 1, 0] } }
            }
        }
    ]);

    return stats || { total: 0, completed: 0, pending: 0, high: 0, medium: 0, low: 0 };
};

// Найти todos пользователя по приоритету
todoSchema.statics.findByUserAndPriority = function(userId, priority) {
    return this.find({ user: userId, priority }).sort({ createdAt: -1 });
};

/*
 MIDDLEWARE
 */
todoSchema.pre('save', function(next) {
    console.log(`Saving todo: ${this.title} for user: ${this.user}`);
    next();
});

// Настройка JSON вывода
todoSchema.set('toJSON', {
    virtuals: true,
    transform: function(doc, ret) {
        ret.id = ret._id;
        delete ret._id;
        return ret;
    }
});

const Todo = mongoose.model('Todo', todoSchema);

export default Todo;