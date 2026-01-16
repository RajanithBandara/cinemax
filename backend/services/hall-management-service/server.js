const http = require("http");
const app = require("./src/app");

const PORT = process.env.PORT || 4003;

const server = http.createServer(app);

server.listen(PORT, () => {
  console.log(`Hall Management Service running on port ${PORT}`);
});

// Graceful shutdown
const shutdown = () => {
  console.log("Shutting down gracefully...");
  server.close(() => {
    console.log("Server closed");
    process.exit(0);
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
