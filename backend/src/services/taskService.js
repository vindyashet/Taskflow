const Task = require('../models/Task');
const { dbConfig } = require('../config/db');
const { readData, writeData } = require('../utils/dbFallback');

const taskService = {
  find: async (userId, filters = {}) => {
    const { search, status } = filters;
    
    if (dbConfig.isFallback) {
      const data = readData();
      let userTasks = data.tasks.filter(t => t.user === userId);
      
      // Filter by status
      if (status && status !== 'All') {
        userTasks = userTasks.filter(t => t.status === status);
      }
      
      // Filter by search query
      if (search) {
        const query = search.toLowerCase();
        userTasks = userTasks.filter(t => 
          t.title.toLowerCase().includes(query) || 
          (t.description && t.description.toLowerCase().includes(query))
        );
      }
      
      // Sort by createdAt descending
      return userTasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    // Mongoose implementation
    const query = { user: userId };
    
    if (status && status !== 'All') {
      query.status = status;
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    return await Task.find(query).sort({ createdAt: -1 });
  },

  findById: async (id) => {
    if (dbConfig.isFallback) {
      const data = readData();
      const task = data.tasks.find(t => t.id === id);
      return task ? { ...task } : null;
    }
    return await Task.findById(id);
  },

  create: async (taskData) => {
    if (dbConfig.isFallback) {
      const data = readData();
      const newTask = {
        id: 'tsk_' + Math.random().toString(36).substr(2, 9),
        user: taskData.user,
        title: taskData.title,
        description: taskData.description || '',
        status: taskData.status || 'Pending',
        dueDate: taskData.dueDate || null,
        createdAt: new Date().toISOString()
      };
      data.tasks.push(newTask);
      writeData(data);
      return newTask;
    }

    const task = new Task({
      user: taskData.user,
      title: taskData.title,
      description: taskData.description,
      status: taskData.status,
      dueDate: taskData.dueDate
    });
    return await task.save();
  },

  update: async (id, updateData) => {
    if (dbConfig.isFallback) {
      const data = readData();
      const taskIndex = data.tasks.findIndex(t => t.id === id);
      if (taskIndex === -1) return null;

      const updatedTask = {
        ...data.tasks[taskIndex],
        ...updateData
      };
      // Keep ID and User original
      updatedTask.id = id;
      updatedTask.user = data.tasks[taskIndex].user;
      
      data.tasks[taskIndex] = updatedTask;
      writeData(data);
      return updatedTask;
    }

    return await Task.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true }
    );
  },

  delete: async (id) => {
    if (dbConfig.isFallback) {
      const data = readData();
      const taskIndex = data.tasks.findIndex(t => t.id === id);
      if (taskIndex === -1) return null;

      const deletedTask = data.tasks[taskIndex];
      data.tasks.splice(taskIndex, 1);
      writeData(data);
      return deletedTask;
    }

    return await Task.findByIdAndDelete(id);
  }
};

module.exports = taskService;
