const UserModel = require('../models/UserModel');
const bcrypt = require('bcryptjs');

class AuthController {
  static showLogin(req, res) {
    res.sendFile(path.join(__dirname, '../public/login.html'));
  }

  static async login(req, res) {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({
          success: false,
          message: 'Username and password are required'
        });
      }
      
      const user = await UserModel.findByUsername(username);
      
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid username or password'
        });
      }
      
      const passwordMatch = await bcrypt.compare(password, user.password);
      
      if (!passwordMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid username or password'
        });
      }
      
      // Store user in session
      req.session.user = {
        id: user.id,
        username: user.username,
        dailyGoal: user.dailyGoal || 2000
      };
      
      res.json({
        success: true,
        message: 'Login successful',
        data: {
          id: user.id,
          username: user.username,
          dailyGoal: user.dailyGoal || 2000
        }
      });
      
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static showSignup(req, res) {
    res.sendFile(path.join(__dirname, '../public/signup.html'));
  }

  static async signup(req, res) {
    try {
      const { username, password, birthday, gender, dailyGoal } = req.body;
      
      if (!username || !password || !birthday) {
        return res.status(400).json({
          success: false,
          message: 'Username, password, and birthday are required'
        });
      }
      
      if (username.length < 3) {
        return res.status(400).json({
          success: false,
          message: 'Username must be at least 3 characters'
        });
      }
      
      if (password.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'Password must be at least 6 characters'
        });
      }
      
      // Check if username already exists
      const existingUser = await UserModel.findByUsername(username);
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Username already exists'
        });
      }
      
      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);
      
      const userData = {
        username,
        password: hashedPassword,
        birthday,
        gender,
        dailyGoal: dailyGoal || (gender === 'women' ? 2000 : 2500)
      };
      
      const newUser = await UserModel.create(userData);
      
      // Store user in session
      req.session.user = {
        id: newUser.id,
        username: newUser.username,
        dailyGoal: newUser.dailyGoal
      };
      
      res.status(201).json({
        success: true,
        message: 'Account created successfully',
        data: {
          id: newUser.id,
          username: newUser.username,
          dailyGoal: newUser.dailyGoal
        }
      });
      
    } catch (error) {
      console.error('Signup error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static logout(req, res) {
    req.session.destroy((err) => {
      if (err) {
        console.error('Session destroy error:', err);
      }
    });
    
    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  }
}

module.exports = AuthController;
