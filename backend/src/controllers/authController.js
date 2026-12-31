const bcrypt = require("bcryptjs");
const { OAuth2Client } = require("google-auth-library");

const userModel = require("../models/userModel");
const workspaceModel = require("../models/workspaceModel");
const sendServerError = require("../utils/sendServerError");

const googleClient = new OAuth2Client();

const logInAndSend = (req, res, statusCode, user) => {
    req.session.regenerate((error) => {
        if (error) {
            return sendServerError(res, error);
        }

        req.session.userId = user.id;

        return res.status(statusCode).json({
            success: true,
            message: "Logged in",
            data: { id: user.id, username: user.username, name: user.name }
        });
    });
};


const signup = async (req, res) => {
    try {
        const { name, username, password } = req.body || {};
        if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid name (maximum 100 characters)"
            });
        }

        if (typeof username !== "string" || !/^[a-zA-Z0-9_]{3,50}$/.test(username)) {
            return res.status(400).json({
                success: false,
                message: "Username must be 3 to 50 letters, numbers or _"
            });
        }

        if (typeof password !== "string" || password.length < 8 || bcrypt.truncates(password)) {
            return res.status(400).json({
                success: false,
                message: "Password must be 8 to 72 characters"
            });
        }

        const oldUser = await userModel.getUserByUsername(username);

        if (oldUser) {
            return res.status(409).json({
                success: false,
                message: "This username is already taken"
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const userId = await userModel.createUser(username, passwordHash, name.trim());

        await workspaceModel.createWorkspace(userId, "My workspace");

        const user = await userModel.getUserById(userId);
        return logInAndSend(req, res, 201, user);

    } catch (error) {
        return sendServerError(res, error);
    }
};

const login = async (req, res) => {
    try {
        const { username, password } = req.body || {};

        if (typeof username !== "string" || typeof password !== "string") {
            return res.status(400).json({
                success: false,
                message: "Enter your username and password"
            });
        }

        const user = await userModel.getUserByUsername(username);

        const isCorrect = user && user.passwordHash
            && await bcrypt.compare(password, user.passwordHash);

        if (!isCorrect) {
            return res.status(401).json({
                success: false,
                message: "Wrong username or password"
            });
        }

        return logInAndSend(req, res, 200, user);

    } catch (error) {
        return sendServerError(res, error);
    }
};

const googleLogin = async (req, res) => {
    try {
        const { credential } = req.body || {};

        if (!process.env.GOOGLE_CLIENT_ID) {
            return res.status(503).json({
                success: false,
                message: "Google login is not set up yet"
            });
        }
        let googleUser;

        try {
            const ticket = await googleClient.verifyIdToken({
                idToken: credential,
                audience: process.env.GOOGLE_CLIENT_ID
            });
            googleUser = ticket.getPayload();
        } catch (error) {
            return res.status(401).json({
                success: false,
                message: "Google login failed"
            });
        }

        let user = await userModel.getUserByGoogleId(googleUser.sub);

        if (!user) {
            const name = (googleUser.name || "Google user").slice(0, 100);
            const userId = await userModel.createGoogleUser(googleUser.sub, name);
            await workspaceModel.createWorkspace(userId, "My workspace");
            user = await userModel.getUserById(userId);
        }

        return logInAndSend(req, res, 200, user);

    } catch (error) {
        return sendServerError(res, error);
    }
};
const logout = (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return sendServerError(res, error);
        }

        res.clearCookie("connect.sid");
        return res.status(204).end();
    });
};
const getMe = async (req, res) => {
    try {
        const user = await userModel.getUserById(req.session.userId);

        if (!user) {
            return res.status(401).json({ success: false, message: "Please log in first" });
        }

        const workspaces = await workspaceModel.getWorkspacesByUser(user.id);

        return res.status(200).json({
            success: true,
            data: { ...user, workspaceId: workspaces[0].id }
        });

    } catch (error) {
        return sendServerError(res, error);
    }
};

module.exports = { signup, login, googleLogin, logout, getMe };
