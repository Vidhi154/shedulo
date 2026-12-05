const express = require('express');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const crsMiddleware = require('./middleware/crsMiddleware');
const resourceRoutes = require("./routes/resourceRoutes");
const protect = require('./middleware/authMiddleware');
const adminProtect = require('./middleware/adminMiddleware');
const authRoutes = require('./routes/authRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const dashboardRoutes = require("./routes/dashboardRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
dotenv.config();
const app = express();
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'X-Requested-With', 'Authorization'],
}));

app.use(express.json());
app.use(cookieParser());
app.use("/api", crsMiddleware);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/resources", resourceRoutes);
app.use("/api/v1/bookings", bookingRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.get('/api/v1/admin/dashboard',protect,adminProtect, (req, res) => {
  res.send({
    message : 'welcome admin!!'
  });
});
app.get('/api/v1/user/dashboard',protect, (req, res) => {
  res.send({
    message : 'welcome user!!'
  });
});

module.exports = app;