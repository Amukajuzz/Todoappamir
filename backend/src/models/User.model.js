import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';


const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: [true, 'Username is required'],
            unique: true,
            trim: true,
            minlength: [3, 'Username must be at least 3 characters'],
            maxlength: [30, 'Username cannot exceed 30 characters'],
            match: [/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers and underscore']
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
        },
        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: [6, 'Password must be at least 6 characters'],
            select: false // Не возвращать пароль по умолчанию в запросах
        },
        avatar: {
            type: String,
            default: 'https://ui-avatars.com/api/?background=random'
        },
        refreshToken: {
            type: String,
            select: false
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

// Индексы для быстрого поиска
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });

/*
 MIDDLEWARE: Хеширование пароля перед сохранением
 Pre-save hook автоматически хеширует пароль
 */
userSchema.pre('save', async function(next) {
    // Хешируем только если пароль был изменен
    if (!this.isModified('password')) {
        return next();
    }

    try {
        // salt и хешируем пароль
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

/*
 МЕТОДЫ ЭКЗЕМПЛЯРА
 */

// Сравнение паролей при логине
userSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Генерация данных пользователя без пароля
userSchema.methods.toJSON = function() {
    const user = this.toObject();
    delete user.password;
    delete user.refreshToken;
    return user;
};

const User = mongoose.model('User', userSchema);

export default User;