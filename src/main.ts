import express from "express";
import { config } from "./config/env";
import authRoutes from "./routes/authRoutes";
import { errorHandler } from "./middlewares/errorHandler";
import kycRoutes from "./routes/kycRoutes";
const app = express();

// Middleware: parse JSON
app.use(express.json());

// Routes
const adminPath = "/admin";
app.use(`${config.API_URL}${adminPath}`, authRoutes);

app.get("/", (req, res) => {
  res.send(`Welcome to the Training Management System`);
});
app.use(`${config.API_URL}${adminPath}`, kycRoutes);

// Global error handler (keep last)
app.use(errorHandler);

// Start server
app.listen(config.PORT, () => {
  console.log(`Server running at ${config.BASE_URL}:${config.PORT}`);
});
