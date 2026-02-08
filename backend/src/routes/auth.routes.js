import express from 'express';
import authController from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validateRegister, validateLogin, validateRefreshToken } from '../middlewares/validators.js';

const router = express.Router();


router.post('/register', validateRegister, authController.register);
router.post('/login', validateLogin, authController.login);
router.post('/refresh', validateRefreshToken, authController.refreshToken);


router.use(authenticate); // Все роуты ниже требуют токен

router.post('/logout', authController.logout);
router.get('/me', authController.getCurrentUser);
router.put('/profile', authController.updateProfile);
router.put('/password', authController.changePassword);

export default router;