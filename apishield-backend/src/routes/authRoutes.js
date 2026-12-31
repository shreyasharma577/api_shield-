const express = require("express");
const router = express.Router();

const { signup, login, googleLogin, logout, getMe } = require("../controllers/authController");
const requireLogin = require("../middleware/requireLogin");
const { loginLimit } = require("../middleware/limits");

router.post("/signup", loginLimit, signup);
router.post("/login", loginLimit, login);
router.post("/google", loginLimit, googleLogin);
router.post("/logout", logout);
router.get("/me", requireLogin, getMe);

module.exports = router;
