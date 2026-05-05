const express = require('express');
const LogController = require('../controllers/LogController');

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

// Get all logs for user
router.get('/', requireAuth, LogController.index);

// Get today's logs
router.get('/today', requireAuth, LogController.today);

// Create new log
router.post('/', requireAuth, LogController.create);

// Update log
router.put('/:id', requireAuth, LogController.update);

// Delete log
router.delete('/:id', requireAuth, LogController.delete);

module.exports = router;
