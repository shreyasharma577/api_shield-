const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const session = require("express-session");
const MySQLStore = require("express-mysql-session")(session);

const db = require("./config/db");

const app = express();

const isOnline = process.env.NODE_ENV === "production";

if (isOnline) {
    app.set("trust proxy", 1); // hosting sites put a proxy in front of our server
}

app.use(helmet()); // adds security headers to our own responses
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true // allows cookies to be sent between Vercel and Render
}));
app.use(express.json());

// Login sessions.
// After login, the browser keeps a cookie and MySQL remembers who it belongs to.
app.use(session({
    secret: process.env.SESSION_SECRET,
    store: new MySQLStore({}, db), // makes its own "sessions" table
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true, // JavaScript in the browser cannot read the cookie
        sameSite: isOnline ? "none" : "lax", // "none" lets Vercel & Render share cookies online
        secure: isOnline, // online, send the cookie only over HTTPS
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    }
}));

// Routes
app.get("/api/health", (req, res) => {
    return res.status(200).json({ success: true, message: "Server is awake" });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/workspaces", require("./routes/workspaceRoutes"));
app.use("/api/endpoints", require("./routes/endpointRoutes"));

// No route matched
app.use((req, res) => {
    return res.status(404).json({ success: false, message: "Route not found" });
});

app.use((error, req, res, next) => {
    if (error.type === "entity.parse.failed") {
        return res.status(400).json({ success: false, message: "The JSON you sent is not valid" });
    }

    console.log(error);
    return res.status(500).json({ success: false, message: "Something went wrong" });
});

module.exports = app;