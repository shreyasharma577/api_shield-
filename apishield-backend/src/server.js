const dotenv = require("dotenv");
dotenv.config({ quiet: true });

const app = require("./app");

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});

// Handle server errors
server.on("error", (error) => {
    console.error("Server startup error:", error.message);
});