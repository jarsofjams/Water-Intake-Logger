const LogModel = require('../models/LogModel');

class LogController {
  static async index(req, res) {
    try {
      if (!req.session.user) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized'
        });
      }
      
      const logs = await LogModel.findByUserId(req.session.user.id);
      res.json({
        success: true,
        data: logs
      });
    } catch (error) {
      console.error('Error getting logs:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async today(req, res) {
    try {
      if (!req.session.user) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized'
        });
      }
      
      const logs = await LogModel.getTodayLogs(req.session.user.id);
      res.json({
        success: true,
        data: logs
      });
    } catch (error) {
      console.error('Error getting today logs:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async create(req, res) {
    try {
      if (!req.session.user) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized'
        });
      }
      
      const { type, amount, customAmount, customTime } = req.body;
      
      // Validation
      if (!type || !amount) {
        return res.status(400).json({
          success: false,
          message: 'Type and amount are required'
        });
      }
      
      const validTypes = ['Water', 'Tea', 'Coffee', 'Soda'];
      if (!validTypes.includes(type)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid drink type'
        });
      }
      
      const logAmount = customAmount || amount;
      
      // Check if user would exceed goal
      const todayTotal = await LogModel.getTodayTotal(req.session.user.id);
      const userGoal = req.session.user.dailyGoal || 2000;
      
      if (todayTotal + logAmount > userGoal * 1.5) {
        return res.status(400).json({
          success: false,
          message: 'Adding this amount would exceed your daily goal by 50%'
        });
      }
      
      const now = new Date();
      const logData = {
        userId: req.session.user.id,
        type,
        amount: logAmount,
        date: now.toISOString().split('T')[0],
        time: customTime || now.toTimeString().slice(0, 5)
      };
      
      const newLog = await LogModel.create(logData);
      res.status(201).json({
        success: true,
        message: 'Log created successfully',
        data: newLog
      });
      
    } catch (error) {
      console.error('Error creating log:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async update(req, res) {
    try {
      if (!req.session.user) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized'
        });
      }
      
      const { id } = req.params;
      const { type, amount, time } = req.body;
      
      if (!type || !amount) {
        return res.status(400).json({
          success: false,
          message: 'Type and amount are required'
        });
      }
      
      const validTypes = ['Water', 'Tea', 'Coffee', 'Soda'];
      if (!validTypes.includes(type)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid drink type'
        });
      }
      
      const updateData = {
        type,
        amount: parseInt(amount),
        time
      };
      
      const updatedLog = await LogModel.update(id, updateData);
      res.json({
        success: true,
        message: 'Log updated successfully',
        data: updatedLog
      });
      
    } catch (error) {
      console.error('Error updating log:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async delete(req, res) {
    try {
      if (!req.session.user) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized'
        });
      }
      
      const { id } = req.params;
      
      await LogModel.delete(id);
      res.json({
        success: true,
        message: 'Log deleted successfully'
      });
      
    } catch (error) {
      console.error('Error deleting log:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}

module.exports = LogController;
