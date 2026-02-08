import { verifyToken, extractTokenFromHeader } from '../utils/jwt.js';
import User from '../models/User.model.js';


export const authenticate = async (req, res, next) => {
    try {
        // 1. Получаем токен из Authorization
        const authHeader = req.headers.authorization;
        const token = extractTokenFromHeader(authHeader);

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required. No token provided.'
            });
        }

        // 2. Верифицируем токен
        let decoded;
        try {
            decoded = verifyToken(token);
        } catch (error) {
            return res.status(401).json({
                success: false,
                message: error.message
            });
        }

        // 3. Проверяем тип токена
        if (decoded.type !== 'access') {
            return res.status(401).json({
                success: false,
                message: 'Invalid token type'
            });
        }

        // 4. Находим пользователя в БД
        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User not found'
            });
        }

        // 5. Добавляем пользователя в req для использования в контроллерах
        req.user = user;
        req.userId = user._id;

        next();
    } catch (error) {
        console.error('Authentication error:', error);
        res.status(500).json({
            success: false,
            message: 'Authentication failed'
        });
    }
};

/*
 Попытка аутентификации, но не требует токен
 Полезно для публичных эндпоинтов с дополнительными возможностями для авторизованных
 */
export const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        const token = extractTokenFromHeader(authHeader);

        if (token) {
            const decoded = verifyToken(token);
            if (decoded.type === 'access') {
                const user = await User.findById(decoded.userId);
                if (user) {
                    req.user = user;
                    req.userId = user._id;
                }
            }
        }

        next();
    } catch (error) {
        next();
    }
};