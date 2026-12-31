const express = require("express");
const router = express.Router();

const { getEndpoint, updateEndpoint, deleteEndpoint } = require("../controllers/endpointController");
const { createCheck, getChecks } = require("../controllers/checkController");
const requireLogin = require("../middleware/requireLogin");
const { checkLimit } = require("../middleware/limits");

// Every route in this file needs login
router.use(requireLogin);

// :id = endpoint id
router.get("/:id", getEndpoint);
router.patch("/:id", updateEndpoint);
router.delete("/:id", deleteEndpoint);
router.post("/:id/checks", checkLimit, createCheck);
router.get("/:id/checks", getChecks);

module.exports = router;
