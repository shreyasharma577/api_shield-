const express = require("express");
const router = express.Router();

const { getWorkspaces, createWorkspace } = require("../controllers/workspaceController");
const { getEndpoints, createEndpoint } = require("../controllers/endpointController");
const { getSummary, getTrends, getSecurity, getAlerts } = require("../controllers/dashboardController");
const requireLogin = require("../middleware/requireLogin");

// Every route in this file needs login
router.use(requireLogin);

router.get("/", getWorkspaces);
router.post("/", createWorkspace);

// :wid = workspace id
router.get("/:wid/endpoints", getEndpoints);
router.post("/:wid/endpoints", createEndpoint);
router.get("/:wid/summary", getSummary);
router.get("/:wid/trends", getTrends);
router.get("/:wid/security", getSecurity);
router.get("/:wid/alerts", getAlerts);

module.exports = router;
