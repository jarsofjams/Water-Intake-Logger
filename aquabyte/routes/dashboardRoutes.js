const express = require('express');
const DashboardController = require('../controllers/DashboardController');

const router = express.Router();

// Middleware to protect routes
const requireAuth = (req, res, next) => {
  if (!req.session.user) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized'
    });
  }
  next();
};

// Get dashboard data
router.get('/', requireAuth, DashboardController.index);

// Update daily goal
router.post('/goal', requireAuth, DashboardController.updateGoal);

module.exports = router;
