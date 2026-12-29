const { rateLimit } = require("express-rate-limit");


const loginLimit = rateLimit({
    windowMs: 15 * 60 * 1000, 
    limit: 20,
    message: { success: false, message: "Too many tries. Please wait 15 minutes." }
});

const checkLimit = rateLimit({
    windowMs: 60 * 1000, 
    limit: 30,
    message: { success: false, message: "Too many checks. Please wait a minute." }
});

module.exports = { loginLimit, checkLimit };
