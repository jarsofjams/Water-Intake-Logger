const UserModel = require('../models/UserModel');
const LogModel = require('../models/LogModel');

class DashboardController {
  static async index(req, res) {
    try {
      if (!req.session.user) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized'
        });
      }
      
      // Get user data
      const user = await UserModel.findById(req.session.user.id);
      
      // Get today's summary
      const todayTotal = await LogModel.getTodayTotal(req.session.user.id);
      const userGoal = req.session.user.dailyGoal || 2000;
      const progress = Math.min((todayTotal / userGoal) * 100, 100);
      
      res.json({
        success: true,
        data: {
          user: {
            username: user.username,
            dailyGoal: user.dailyGoal
          },
          todaySummary: {
            totalIntake: todayTotal,
            goal: userGoal,
            progress: Math.round(progress),
            goalReached: todayTotal >= userGoal
          }
        }
      });
      
    } catch (error) {
      console.error('Dashboard error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async updateGoal(req, res) {
    try {
      if (!req.session.user) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized'
        });
      }
      
      const { dailyGoal } = req.body;
      
      if (!dailyGoal || dailyGoal < 1000 || dailyGoal > 4000) {
        return res.status(400).json({
          success: false,
          message: 'Daily goal must be between 1000 and 4000 ml'
        });
      }
      
      // Update user goal
      await UserModel.updateGoal(req.session.user.id, dailyGoal);
      
      // Update session
      req.session.user.dailyGoal = dailyGoal;
      
      res.json({
        success: true,
        message: 'Goal updated successfully',
        data: { dailyGoal }
      });
      
    } catch (error) {
      console.error('Update goal error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}

module.exports = DashboardController;
