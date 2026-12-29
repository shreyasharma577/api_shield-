const endpointModel = require("../models/endpointModel");
const checkModel = require("../models/checkModel");
const { runCheck } = require("../services/checkService");
const sendServerError = require("../utils/sendServerError");

// POST
const createCheck = async (req, res) => {
    try {
        const endpoint = await endpointModel.getEndpointForUser(req.params.id, req.session.userId);

        if (!endpoint) {
            return res.status(404).json({ success: false, message: "Endpoint not found" });
        }

        const check = await runCheck(endpoint);
        
        return res.status(201).json({
            success: true,
            message: "Check finished",
            data: check
        });

    } catch (error) {
        return sendServerError(res, error);
    }
};

// GET
const getChecks = async (req, res) => {
    try {
        const endpoint = await endpointModel.getEndpointForUser(req.params.id, req.session.userId);

        if (!endpoint) {
            return res.status(404).json({ success: false, message: "Endpoint not found" });
        }

       
        let limit = Number(req.query.limit);

        if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
            limit = 20;
        }

        const checks = await checkModel.getChecksByEndpoint(endpoint.id, limit);

        return res.status(200).json({ success: true, data: checks });

    } catch (error) {
        return sendServerError(res, error);
    }
};

module.exports = { createCheck, getChecks };
