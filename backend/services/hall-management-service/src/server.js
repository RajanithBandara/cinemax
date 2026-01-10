const http = require("http");
const app = require("./app");

function startServer() {
  const PORT = process.env.PORT || 4003;

  const server = http.createServer(app);

  server.listen(PORT, () => {
    console.log(`Hall Management Service running on port ${PORT}`);
  });

  // Graceful shutdown
  process.on("SIGINT", async () => {
    console.log("Shutting down...");
    server.close(() => process.exit(0));
  });
}

module.exports = { startServer };
