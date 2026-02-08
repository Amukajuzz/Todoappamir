import User from '../models/User.model.js';
import { generateTokenPair, verifyToken } from '../utils/jwt.js';


class AuthService {

    async register(userData) {
        const { username, email, password } = userData;

        const existingUser = await User.findOne({
            $or: [{ email }, { username }]
        });

        if (existingUser) {
            if (existingUser.email === email) {
                throw new Error('Email already registered');
            }
            if (existingUser.username === username) {
                throw new Error('Username already taken');
            }
        }

        const user = await User.create({
            username,
            email,
            password,
            avatar: `https://ui-avatars.com/api/?name=${username}&background=random`
        });

        const tokens = generateTokenPair(user._id);

        user.refreshToken = tokens.refreshToken;
        await user.save();

        return {
            user,
            tokens
        };
    }


    async login(email, password) {
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            throw new Error('Invalid email or password');
        }

        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            throw new Error('Invalid email or password');
        }

        const tokens = generateTokenPair(user._id);

        user.refreshToken = tokens.refreshToken;
        await user.save();

        user.password = undefined;

        return {
            user,
            tokens
        };
    }


    async refreshToken(refreshToken) {
        let decoded;
        try {
            decoded = verifyToken(refreshToken);
        } catch (error) {
            throw new Error('Invalid or expired refresh token');
        }

        if (decoded.type !== 'refresh') {
            throw new Error('Invalid token type');
        }

        const user = await User.findById(decoded.userId).select('+refreshToken');

        if (!user || user.refreshToken !== refreshToken) {
            throw new Error('Invalid refresh token');
        }

        const tokens = generateTokenPair(user._id);

        user.refreshToken = tokens.refreshToken;
        await user.save();

        return tokens;
    }


    async logout(userId) {
        await User.findByIdAndUpdate(userId, {
            $unset: { refreshToken: 1 }
        });

        return { message: 'Logged out successfully' };
    }


    async getCurrentUser(userId) {
        const user = await User.findById(userId);

        if (!user) {
            throw new Error('User not found');
        }

        return user;
    }


    async updateProfile(userId, updateData) {
        delete updateData.password;
        delete updateData.refreshToken;

        const user = await User.findByIdAndUpdate(
            userId,
            { $set: updateData },
            { new: true, runValidators: true }
        );

        if (!user) {
            throw new Error('User not found');
        }

        return user;
    }


    async changePassword(userId, oldPassword, newPassword) {
        const user = await User.findById(userId).select('+password');

        if (!user) {
            throw new Error('User not found');
        }

        const isPasswordValid = await user.comparePassword(oldPassword);

        if (!isPasswordValid) {
            throw new Error('Current password is incorrect');
        }

        user.password = newPassword;
        await user.save();

        return { message: 'Password changed successfully' };
    }
}

export default new AuthService();