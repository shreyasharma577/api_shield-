const workspaceModel = require("../models/workspaceModel");
const sendServerError = require("../utils/sendServerError");

// GET
const getWorkspaces = async (req, res) => {
    try {
        const workspaces = await workspaceModel.getWorkspacesByUser(req.session.userId);

        return res.status(200).json({ success: true, data: workspaces });

    } catch (error) {
        return sendServerError(res, error);
    }
};

// POST
const createWorkspace = async (req, res) => {
    try {
        const { name } = req.body || {};

        if (typeof name !== "string" || !name.trim() || name.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Enter a name of up to 100 characters"
            });
        }

        const id = await workspaceModel.createWorkspace(req.session.userId, name.trim());

        return res.status(201).json({
            success: true,
            message: "Workspace created",
            data: { id, name: name.trim() }
        });

    } catch (error) {
        return sendServerError(res, error);
    }
};

module.exports = { getWorkspaces, createWorkspace };
