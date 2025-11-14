import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { router as safetyRoutes } from "./routes/safetyRoutes.js";

// Initialize dotenv first
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Basic route for testing
app.get("/", (req, res) => {
  res.json({ 
    message: "🚗 Safety Routes API is running!",
    status: "OK",
    timestamp: new Date().toISOString(),
    port: PORT
  });
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ 
    status: "OK", 
    message: "Safety Route API is running",
    timestamp: new Date().toISOString(),
    port: PORT,
    environment: process.env.NODE_ENV || "development"
  });
});

// Use safety routes
app.use("/api", safetyRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    error: "Route not found",
    path: req.path,
    method: req.method,
    availableEndpoints: [
      "GET /",
      "GET /api/health", 
      "POST /api/routes",
      "POST /api/bike-routes",
      "GET /api/test"
    ]
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Error:", err.stack);
  res.status(500).json({ 
    error: "Something went wrong!",
    message: err.message 
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});