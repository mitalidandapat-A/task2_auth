import express from "express";
import { config } from "./config/env";
import authRoutes from "./routes/authRoutes";
import { errorHandler } from "./middlewares/errorHandler";
import path from "path";
import cookieParser   from "cookie-parser"
const app = express();
app.use(cookieParser());
// Middleware: parse JSON
app.use(express.json());
app.use(express.urlencoded({extended:true}));
// Routes
const adminPath = "/admin";
app.use(`${config.API_URL}${adminPath}`, authRoutes);

app.get("/", (req, res) => {
  res.send(`Welcome to the Training Management System`);
});
app.use("/uploads", express.static(path.resolve(__dirname, "uploads")));

app.use(errorHandler);

// Start server
app.listen(config.PORT, () => {
  console.log(`Server running at ${config.BASE_URL}:${config.PORT}`);
});
