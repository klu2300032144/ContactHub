
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "5mb" }));

const authRoutes = require("./routes/authRoutes");
const contactRoutes = require("./routes/contactRoutes");

app.get("/", (req, res) => {
  res.send("Contact Management API is running!");
});

app.use("/api/auth", authRoutes);
app.use("/api/contacts", contactRoutes);

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully!");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log("Auth routes loaded at /api/auth");
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
  });
