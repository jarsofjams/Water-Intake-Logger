const express = require('express');
const AuthController = require('../controllers/AuthController');

const router = express.Router();

// Show login page
router.get('/login', AuthController.showLogin);

// Process login
router.post('/login', AuthController.login);

// Show signup page
router.get('/signup', AuthController.showSignup);

// Process signup
router.post('/signup', AuthController.signup);

// Logout
router.post('/logout', AuthController.logout);

module.exports = router;
