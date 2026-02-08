import authService from '../services/auth.service.js';


class AuthController {
    async register(req, res) {
        try {
            const result = await authService.register(req.body);

            res.status(201).json({
                success: true,
                message: 'User registered successfully',
                user: result.user,
                tokens: result.tokens
            });
        } catch (error) {
            const statusCode = error.message.includes('already') ? 409 : 400;
            res.status(statusCode).json({
                success: false,
                message: error.message
            });
        }
    }

    /*
     POST /api/auth/login
     */
    async login(req, res) {
        try {
            const { email, password } = req.body;
            const result = await authService.login(email, password);

            res.status(200).json({
                success: true,
                message: 'Login successful',
                user: result.user,
                tokens: result.tokens
            });
        } catch (error) {
            res.status(401).json({
                success: false,
                message: error.message
            });
        }
    }

    /*
     POST /api/auth/refresh
     */
    async refreshToken(req, res) {
        try {
            const { refreshToken } = req.body;
            const tokens = await authService.refreshToken(refreshToken);

            res.status(200).json({
                success: true,
                tokens
            });
        } catch (error) {
            res.status(401).json({
                success: false,
                message: error.message
            });
        }
    }

    /*
     POST /api/auth/logout
     */
    async logout(req, res) {
        try {
            await authService.logout(req.userId);

            res.status(200).json({
                success: true,
                message: 'Logged out successfully'
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    /*
     GET /api/auth/me
     */
    async getCurrentUser(req, res) {
        try {
            const user = await authService.getCurrentUser(req.userId);

            res.status(200).json({
                success: true,
                user
            });
        } catch (error) {
            res.status(404).json({
                success: false,
                message: error.message
            });
        }
    }

    /*
     PUT /api/auth/profile
     */
    async updateProfile(req, res) {
        try {
            const user = await authService.updateProfile(req.userId, req.body);

            res.status(200).json({
                success: true,
                message: 'Profile updated successfully',
                user
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }

    /*
     PUT /api/auth/password
     */
    async changePassword(req, res) {
        try {
            const { oldPassword, newPassword } = req.body;
            const result = await authService.changePassword(req.userId, oldPassword, newPassword);

            res.status(200).json({
                success: true,
                message: result.message
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }
}

export default new AuthController();