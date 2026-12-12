// index.js
const express = require("express");
const cors = require('cors');
const mongoose = require("mongoose");
const path = require("path");

// Routes
const taskRoutes = require("./routes/TaskRoutes");

const app = express();
const port = 5000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: ['http://127.0.0.1:5500'] }));

// API Routes
app.use("/api/tasks", taskRoutes);

app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, "../Frontend/404.html"));
});
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
  mongoose.connect("mongodb://127.0.0.1:27017/taskify_todo_list")
    .then(() => console.log(" MongoDB connected"))
    .catch(err => console.error("MongoDB connection error:", err));
});

module.exports = app;
