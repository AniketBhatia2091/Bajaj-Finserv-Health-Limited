require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const app = express();

/* ── Security ──────────────────────────────────────── */
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Rate limit — 100 requests per 15 min per IP
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    is_success: false,
    official_email: process.env.EMAIL,
    error: "Too many requests, please try again later"
  }
}));

/* ── Routes ────────────────────────────────────────── */

// Root route — handles GET /
app.get("/", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: process.env.EMAIL,
    message: "Welcome to Bajaj Finserv Health Limited API",
    endpoints: {
      "GET /bfhl": "Returns operation code",
      "POST /bfhl": "Process data (fibonacci, prime, lcm, hcf, AI)",
      "GET /health": "Health check"
    }
  });
});

const bfhlRoute = require("./routes/bfhl");
app.use("/bfhl", bfhlRoute);

// GET /health — uptime check
app.get("/health", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: process.env.EMAIL
  });
});

/* ── Error Handling ────────────────────────────────── */

// Malformed JSON body
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      is_success: false,
      official_email: process.env.EMAIL,
      error: "Invalid JSON in request body"
    });
  }
  next(err);
});

// Catch-all server errors
app.use((err, req, res, next) => {
  res.status(500).json({
    is_success: false,
    official_email: process.env.EMAIL,
    error: "Internal server error"
  });
});

/* ── Start ─────────────────────────────────────────── */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
