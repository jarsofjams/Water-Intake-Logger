const fs = require('fs').promises;
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'db.json');

class UserModel {
  static async findByUsername(username) {
    try {
      const data = await fs.readFile(DB_PATH, 'utf8');
      const db = JSON.parse(data);
      return db.users.find(user => user.username === username);
    } catch (error) {
      console.error('Error finding user by username:', error);
      throw error;
    }
  }

  static async findById(id) {
    try {
      const data = await fs.readFile(DB_PATH, 'utf8');
      const db = JSON.parse(data);
      return db.users.find(user => user.id === id);
    } catch (error) {
      console.error('Error finding user by ID:', error);
      throw error;
    }
  }

  static async create(userData) {
    try {
      const data = await fs.readFile(DB_PATH, 'utf8');
      const db = JSON.parse(data);
      
      // Check if username already exists
      if (db.users.find(user => user.username === userData.username)) {
        throw new Error('Username already exists');
      }
      
      const newUser = {
        id: Date.now().toString(),
        ...userData,
        createdAt: new Date().toISOString()
      };
      
      db.users.push(newUser);
      
      await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2));
      return newUser;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  static async updateGoal(userId, goal) {
    try {
      const data = await fs.readFile(DB_PATH, 'utf8');
      const db = JSON.parse(data);
      
      const userIndex = db.users.findIndex(user => user.id === userId);
      if (userIndex === -1) {
        throw new Error('User not found');
      }
      
      db.users[userIndex].dailyGoal = goal;
      await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2));
      return db.users[userIndex];
    } catch (error) {
      console.error('Error updating user goal:', error);
      throw error;
    }
  }
}

module.exports = UserModel;
