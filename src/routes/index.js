/*
  DEPRECATED — these routes are never mounted.

  server.js in this repository does not import this
  router; it is a leftover from an earlier Supabase
  integration. The production API lives in the
  emmanuel-jacob-backend repository. Do not deploy
  or extend this code — remove it once the backend
  repository is confirmed as the only API.
*/
import express from "express";
import { createClient } from "@supabase/supabase-js";
import authRoutes from "./auth.js";
import loanRoutes from "./loans.js";
import paymentRoutes from "./payments.js";
import supportRoutes from "./support.js";
import adminRoutes from "./admin.js";

const router = express.Router();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
);

// ==========================================
// AUTH ROUTES
// ==========================================
router.use("/auth", authRoutes);

// ==========================================
// LOAN ROUTES
// ==========================================
router.use("/loans", loanRoutes);

// ==========================================
// PAYMENT ROUTES
// ==========================================
router.use("/payments", paymentRoutes);

// ==========================================
// SUPPORT ROUTES
// ==========================================
router.use("/support", supportRoutes);

// ==========================================
// ADMIN ROUTES
// ==========================================
router.use("/admin", adminRoutes);

// ==========================================
// API HEALTH CHECK
// ==========================================
router.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "JAY C O B API UPDATED SUCCESSFULLY",
    status: "online",
    timestamp: new Date().toISOString()
  });
});

// ==========================================
// API ROOT
// ==========================================
router.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to JAY C O B Financial Services API",
    version: "1.0.0"
  });
});

// ==========================================
// DATABASE CONNECTION TEST
// ==========================================
router.get("/database-test", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("customers")
      .select("id")
      .limit(1);

    if (error) {
      return res.status(500).json({
        success: false,
        message: "Supabase connection failed",
        error: error.message
      });
    }

    res.json({
      success: true,
      message: "Supabase database connected successfully",
      database: "online",
      records_found: data.length
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Database connection error"
    });
  }
});

export default router;
