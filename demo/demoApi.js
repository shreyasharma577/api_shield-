const express = require("express");
const helmet = require("helmet");

const app = express();

// Fast and safe
app.get("/healthy", helmet(), (req, res) => {
    res.json({ message: "All good" });
});

// Waits 1.2 seconds before replying
app.get("/slow", (req, res) => {
    setTimeout(() => res.json({ message: "Sorry, I am slow" }), 1200);
});

// Always fails
app.get("/broken", (req, res) => {
    res.status(500).json({ message: "I am broken" });
});

// Works, but shows its server version
app.get("/insecure", (req, res) => {
    res.set("Server", "nginx/1.18.0");
    res.json({ message: "I am not safe" });
});

app.listen(4000, () => {
    console.log("Demo API running on http://localhost:4000");
});
