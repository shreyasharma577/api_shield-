const workspaceModel = require("../models/workspaceModel");
const endpointModel = require("../models/endpointModel");
const checkModel = require("../models/checkModel");
const findingModel = require("../models/findingModel");
const { getUrlError } = require("../services/urlService");
const sendServerError = require("../utils/sendServerError");

const isValidName = (name) => {
    return typeof name === "string" && name.trim() !== "" && name.length <= 100;
};

const isNumberBetween = (value, min, max) => {
    return Number.isInteger(value) && value >= min && value <= max;
};

// GET
const getEndpoints = async (req, res) => {
    try {
        const workspace = await workspaceModel.getWorkspaceForUser(req.params.wid, req.session.userId);

        if (!workspace) {
            return res.status(404).json({ success: false, message: "Workspace not found" });
        }

        const endpoints = await endpointModel.getEndpointsByWorkspace(workspace.id);

        for (const endpoint of endpoints) {
            const findings = await findingModel.getFindingsByEndpoint(endpoint.id);

            endpoint.recentChecks = await checkModel.getChecksByEndpoint(endpoint.id, 20);
            endpoint.securityPassed = findings.filter((finding) => finding.passed).length;
            endpoint.securityTotal = findings.length;
        }

        return res.status(200).json({ success: true, data: endpoints });

    } catch (error) {
        return sendServerError(res, error);
    }
};

const createEndpoint = async (req, res) => {
    try {
        const workspace = await workspaceModel.getWorkspaceForUser(req.params.wid, req.session.userId);

        if (!workspace) {
            return res.status(404).json({ success: false, message: "Workspace not found" });
        }

        const {
            name,
            url,
            method = "GET",
            expectedStatus = 200,
            latencyThresholdMs = 800,
            timeoutMs = 5000,
            authorized
        } = req.body || {};

        let mistake = null;

        if (!isValidName(name)) {
            mistake = "Enter a name of up to 100 characters";
        } else if (typeof url !== "string" || url.length > 500) {
            mistake = "Enter a URL of up to 500 characters";
        } else if (method !== "GET" && method !== "HEAD") {
            mistake = "Method must be GET or HEAD";
        } else if (!isNumberBetween(expectedStatus, 100, 599)) {
            mistake = "Expected status must be between 100 and 599";
        } else if (!isNumberBetween(latencyThresholdMs, 50, 10000)) {
            mistake = "Slow limit must be between 50 and 10000 ms";
        } else if (!isNumberBetween(timeoutMs, 500, 10000)) {
            mistake = "Timeout must be between 500 and 10000 ms";
        } else if (authorized !== true) {
            mistake = "Confirm that you own this API or have permission to test it";
        } else {
            mistake = await getUrlError(url);
        }

        if (mistake) {
            return res.status(400).json({ success: false, message: mistake });
        }

        const id = await endpointModel.createEndpoint(workspace.id, {
            name: name.trim(),
            url: new URL(url).href, // the clean form of the URL
            method,
            expectedStatus,
            latencyThresholdMs,
            timeoutMs
        });

        const endpoint = await endpointModel.getEndpointForUser(id, req.session.userId);

        return res.status(201).json({
            success: true,
            message: "Endpoint registered",
            data: endpoint
        });

    } catch (error) {
        return sendServerError(res, error);
    }
};

// GET
const getEndpoint = async (req, res) => {
    try {
        const endpoint = await endpointModel.getEndpointForUser(req.params.id, req.session.userId);

        if (!endpoint) {
            return res.status(404).json({ success: false, message: "Endpoint not found" });
        }

        endpoint.findings = await findingModel.getFindingsByEndpoint(endpoint.id);

        return res.status(200).json({ success: true, data: endpoint });

    } catch (error) {
        return sendServerError(res, error);
    }
};

// PATCH
const updateEndpoint = async (req, res) => {
    try {
        const endpoint = await endpointModel.getEndpointForUser(req.params.id, req.session.userId);

        if (!endpoint) {
            return res.status(404).json({ success: false, message: "Endpoint not found" });
        }

        const {
            name = endpoint.name,
            latencyThresholdMs = endpoint.latencyThresholdMs
        } = req.body || {};

        if (!isValidName(name)) {
            return res.status(400).json({
                success: false,
                message: "Enter a name of up to 100 characters"
            });
        }

        if (!isNumberBetween(latencyThresholdMs, 50, 10000)) {
            return res.status(400).json({
                success: false,
                message: "Slow limit must be between 50 and 10000 ms"
            });
        }

        await endpointModel.updateEndpoint(endpoint.id, name.trim(), latencyThresholdMs);

        const updated = await endpointModel.getEndpointForUser(endpoint.id, req.session.userId);

        return res.status(200).json({
            success: true,
            message: "Endpoint updated",
            data: updated
        });

    } catch (error) {
        return sendServerError(res, error);
    }
};

// DELETE
const deleteEndpoint = async (req, res) => {
    try {
        const endpoint = await endpointModel.getEndpointForUser(req.params.id, req.session.userId);

        if (!endpoint) {
            return res.status(404).json({ success: false, message: "Endpoint not found" });
        }

      
        await endpointModel.deleteEndpoint(endpoint.id);

        return res.status(204).end();

    } catch (error) {
        return sendServerError(res, error);
    }
};

module.exports = { getEndpoints, createEndpoint, getEndpoint, updateEndpoint, deleteEndpoint };
