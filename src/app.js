const express = require("express");
const path = require("path");

const { router: apiRouter } = require("./routes/api");
const { router: viewRouter } = require("./routes/views");

const app = express();

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static frontend
app.use(express.static(path.join(__dirname, "..", "public")));

// ===============================
// User Authentication (Mock / Demo)
// ===============================

// Simple in-memory user store (for learning only)
const users = [
  { username: "admin", password: "admin123" },
  { username: "user", password: "password123" }
];

// Validate login input
function validateLoginInput(username, password) {
  if (!username || !password) {
    return {
      valid: false,
      message: "Username and password are required"
    };
  }

  if (password.length < 6) {
    return {
      valid: false,
      message: "Password must be at least 6 characters long"
    };
  }

  return { valid: true };
}

// Authenticate user credentials
function authenticateUser(username, password) {
  return users.find((u) => u.username === username && u.password === password);
}

// Login endpoint (mock authentication)
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  const validation = validateLoginInput(username, password);
  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      message: validation.message
    });
  }

  const user = authenticateUser(username, password);
  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Invalid username or password"
    });
  }

  return res.json({
    success: true,
    message: "Login successful",
    user: { username: user.username }
  });
});

// Routes
app.use("/", viewRouter);
app.use("/api", apiRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Not Found" });
});

// Error handler (keep simple for learning)
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal Server Error" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
