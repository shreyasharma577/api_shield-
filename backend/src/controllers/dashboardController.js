const workspaceModel = require("../models/workspaceModel");
const endpointModel = require("../models/endpointModel");
const findingModel = require("../models/findingModel");
const alertModel = require("../models/alertModel");
const dashboardModel = require("../models/dashboardModel");
const sendServerError = require("../utils/sendServerError");

// GET
const getSummary = async (req, res) => {
    try {
        const workspace = await workspaceModel.getWorkspaceForUser(req.params.wid, req.session.userId);

        if (!workspace) {
            return res.status(404).json({ success: false, message: "Workspace not found" });
        }

        const endpoints = await endpointModel.getEndpointsByWorkspace(workspace.id);
        const totals = await dashboardModel.getCheckTotals(workspace.id);

        const total = totals.totalChecks;
        const failed = totals.failedChecks || 0;

    
        const countStatus = (status) => {
            return endpoints.filter((endpoint) => endpoint.lastStatus === status).length;
        };

        return res.status(200).json({
            success: true,
            data: {
                totalEndpoints: endpoints.length,
                up: countStatus("UP"),
                slow: countStatus("DEGRADED"),
                down: countStatus("DOWN"),
                totalChecks: total,
                failedChecks: failed,
                // null means "no checks yet"
                successRate: total === 0 ? null : Math.round(((total - failed) / total) * 100),
                averageLatencyMs: totals.averageLatencyMs
            }
        });

    } catch (error) {
        return sendServerError(res, error);
    }
};

// GET 
const getTrends = async (req, res) => {
    try {
        const workspace = await workspaceModel.getWorkspaceForUser(req.params.wid, req.session.userId);

        if (!workspace) {
            return res.status(404).json({ success: false, message: "Workspace not found" });
        }

        const trends = await dashboardModel.getTrends(workspace.id);

        return res.status(200).json({ success: true, data: trends });

    } catch (error) {
        return sendServerError(res, error);
    }
};

// GET 
const getSecurity = async (req, res) => {
    try {
        const workspace = await workspaceModel.getWorkspaceForUser(req.params.wid, req.session.userId);

        if (!workspace) {
            return res.status(404).json({ success: false, message: "Workspace not found" });
        }

        const endpoints = await endpointModel.getEndpointsByWorkspace(workspace.id);
        const result = [];

        for (const endpoint of endpoints) {
            const findings = await findingModel.getFindingsByEndpoint(endpoint.id);

            result.push({
                endpointId: endpoint.id,
                name: endpoint.name,
                passed: findings.filter((finding) => finding.passed).length,
                total: findings.length,
                findings
            });
        }

        return res.status(200).json({ success: true, data: result });

    } catch (error) {
        return sendServerError(res, error);
    }
};

// GET
const getAlerts = async (req, res) => {
    try {
        const workspace = await workspaceModel.getWorkspaceForUser(req.params.wid, req.session.userId);

        if (!workspace) {
            return res.status(404).json({ success: false, message: "Workspace not found" });
        }

        let alerts = await alertModel.getAlertsByWorkspace(workspace.id);

        if (req.query.state === "open") {
            alerts = alerts.filter((alert) => alert.resolvedAt === null);
        } else if (req.query.state === "resolved") {
            alerts = alerts.filter((alert) => alert.resolvedAt !== null);
        }

        return res.status(200).json({ success: true, data: alerts });

    } catch (error) {
        return sendServerError(res, error);
    }
};

module.exports = { getSummary, getTrends, getSecurity, getAlerts };
