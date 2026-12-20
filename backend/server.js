
require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    const server = app.listen(PORT, () => {
      console.log("--------------------------------");
      console.log("       TASKFLOW BACKEND");
      console.log("--------------------------------");
      console.log(`Server running on port ${PORT}`);
      console.log(`API: http://localhost:${PORT}/api/health`);
      console.log("Database: Connected");
      console.log("--------------------------------");
    });

    const shutdown = () => {
      server.close(async () => {
        await require("mongoose").disconnect();
        process.exit(0);
      });
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);

  } catch (error) {
    console.error("Unable to start TaskFlow:", error.message);
    process.exit(1);
  }
};

startServer();
