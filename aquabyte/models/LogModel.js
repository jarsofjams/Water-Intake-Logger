const fs = require('fs').promises;
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'db.json');

class LogModel {
  static async findByUserId(userId) {
    try {
      const data = await fs.readFile(DB_PATH, 'utf8');
      const db = JSON.parse(data);
      return db.logs.filter(log => log.userId === userId);
    } catch (error) {
      console.error('Error finding logs by user ID:', error);
      throw error;
    }
  }

  static async getTodayLogs(userId) {
    try {
      const data = await fs.readFile(DB_PATH, 'utf8');
      const db = JSON.parse(data);
      const today = new Date().toISOString().split('T')[0];
      return db.logs.filter(log => log.userId === userId && log.date === today);
    } catch (error) {
      console.error('Error getting today logs:', error);
      throw error;
    }
  }

  static async create(logData) {
    try {
      const data = await fs.readFile(DB_PATH, 'utf8');
      const db = JSON.parse(data);
      
      const newLog = {
        id: Date.now().toString(),
        ...logData,
        timestamp: new Date().toISOString()
      };
      
      db.logs.push(newLog);
      await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2));
      return newLog;
    } catch (error) {
      console.error('Error creating log:', error);
      throw error;
    }
  }

  static async update(id, updateData) {
    try {
      const data = await fs.readFile(DB_PATH, 'utf8');
      const db = JSON.parse(data);
      
      const logIndex = db.logs.findIndex(log => log.id === id);
      if (logIndex === -1) {
        throw new Error('Log not found');
      }
      
      db.logs[logIndex] = { ...db.logs[logIndex], ...updateData };
      await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2));
      return db.logs[logIndex];
    } catch (error) {
      console.error('Error updating log:', error);
      throw error;
    }
  }

  static async delete(id) {
    try {
      const data = await fs.readFile(DB_PATH, 'utf8');
      const db = JSON.parse(data);
      
      const logIndex = db.logs.findIndex(log => log.id === id);
      if (logIndex === -1) {
        throw new Error('Log not found');
      }
      
      db.logs.splice(logIndex, 1);
      await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2));
      return true;
    } catch (error) {
      console.error('Error deleting log:', error);
      throw error;
    }
  }

  static async getTodayTotal(userId) {
    try {
      const todayLogs = await this.getTodayLogs(userId);
      return todayLogs.reduce((total, log) => total + log.amount, 0);
    } catch (error) {
      console.error('Error getting today total:', error);
      throw error;
    }
  }

  static async getWeeklySummary(userId) {
    try {
      const data = await fs.readFile(DB_PATH, 'utf8');
      const db = JSON.parse(data);
      
      const userLogs = db.logs.filter(log => log.userId === userId);
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      const weekLogs = userLogs.filter(log => {
        const logDate = new Date(log.date);
        return logDate >= sevenDaysAgo;
      });
      
      const dailyTotals = {};
      weekLogs.forEach(log => {
        if (!dailyTotals[log.date]) {
          dailyTotals[log.date] = 0;
        }
        dailyTotals[log.date] += log.amount;
      });
      
      return {
        totalLogs: weekLogs.length,
        totalAmount: weekLogs.reduce((sum, log) => sum + log.amount, 0),
        dailyAverages: Object.values(dailyTotals),
        weekAverage: Object.values(dailyTotals).reduce((sum, total) => sum + total, 0) / 7
      };
    } catch (error) {
      console.error('Error getting weekly summary:', error);
      throw error;
    }
  }
}

module.exports = LogModel;
