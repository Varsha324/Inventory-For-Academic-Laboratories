const express = require("express");
const errorHandler = require("./middleware/errorHandler");
const connectDb = require("./config/dbConnections");
require("dotenv").config();
const cors = require("cors");

connectDb();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(
  cors({
    origin: "http://localhost:3000",
  })
);

// Routes
app.use("/api/components", require("./routes/componentRoutes"));
app.use("/api/requests", require("./routes/requestRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/queries", require("./routes/queryRoutes"));
// Error Handler
app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});