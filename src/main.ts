import express from "express";
import { config } from "./types/env";
import authRoutes from "./routes/authRoutes";
import { errorHandler } from "./middlewares/errorHandler";

const app = express();

// Middleware: parse JSON
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);

// Global error handler (keep last)
app.use(errorHandler);

// Start server
app.listen(config.PORT, () => {
  console.log(`Server running at http://localhost:${config.PORT}`);
});
