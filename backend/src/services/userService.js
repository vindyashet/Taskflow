const User = require('../models/User');
const { dbConfig } = require('../config/db');
const { readData, writeData } = require('../utils/dbFallback');

const userService = {
  findByEmail: async (email) => {
    const formattedEmail = email.toLowerCase().trim();
    if (dbConfig.isFallback) {
      const data = readData();
      const user = data.users.find(u => u.email.toLowerCase() === formattedEmail);
      return user ? { ...user } : null;
    }
    return await User.findOne({ email: formattedEmail });
  },

  findById: async (id) => {
    if (dbConfig.isFallback) {
      const data = readData();
      const user = data.users.find(u => u.id === id);
      if (user) {
        const userCopy = { ...user };
        delete userCopy.password;
        return userCopy;
      }
      return null;
    }
    return await User.findById(id).select('-password');
  },

  create: async (userData) => {
    if (dbConfig.isFallback) {
      const data = readData();
      const newUser = {
        id: 'usr_' + Math.random().toString(36).substr(2, 9),
        username: userData.username,
        email: userData.email.toLowerCase().trim(),
        password: userData.password,
        createdAt: new Date().toISOString()
      };
      data.users.push(newUser);
      writeData(data);
      const userCopy = { ...newUser };
      delete userCopy.password;
      return userCopy;
    }
    
    const user = new User({
      username: userData.username,
      email: userData.email,
      password: userData.password
    });
    await user.save();
    
    const userObj = user.toObject();
    delete userObj.password;
    return userObj;
  },

  update: async (id, updateData) => {
    if (dbConfig.isFallback) {
      const data = readData();
      const userIndex = data.users.findIndex(u => u.id === id);
      if (userIndex === -1) return null;
      
      const updatedUser = {
        ...data.users[userIndex],
        ...updateData
      };
      // Never allow updating password here, and keep id
      updatedUser.id = id;
      data.users[userIndex] = updatedUser;
      writeData(data);
      
      const userCopy = { ...updatedUser };
      delete userCopy.password;
      return userCopy;
    }

    return await User.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true }
    ).select('-password');
  }
};

module.exports = userService;
