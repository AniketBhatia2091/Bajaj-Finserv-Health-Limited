require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const bfhlRoute = require("./routes/bfhl");

app.use("/bfhl", bfhlRoute);

app.get("/health", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: process.env.EMAIL
  });
});

app.use((err, req, res, next) => {
  res.status(500).json({
    is_success: false,
    official_email: process.env.EMAIL,
    error: "Internal server error"
  });
});

app.listen(3000, () => console.log("Server running on 3000"));
