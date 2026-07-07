const taskService = require('../services/taskService');

const taskController = {
  getTasks: async (req, res) => {
    try {
      const { search, status } = req.query;
      const tasks = await taskService.find(req.user.id, { search, status });
      res.status(200).json(tasks);
    } catch (error) {
      console.error('Get Tasks Error:', error);
      res.status(500).json({ message: 'Internal server error retrieving tasks' });
    }
  },

  createTask: async (req, res) => {
    try {
      const { title, description, status, dueDate } = req.body;
      
      const newTask = await taskService.create({
        user: req.user.id,
        title,
        description,
        status,
        dueDate
      });

      res.status(201).json(newTask);
    } catch (error) {
      console.error('Create Task Error:', error);
      res.status(500).json({ message: 'Internal server error creating task' });
    }
  },

  updateTask: async (req, res) => {
    try {
      const { id } = req.params;
      const { title, description, status, dueDate } = req.body;

      // Find task first
      const task = await taskService.findById(id);
      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }

      // Check ownership
      const taskOwnerId = task.user.toString();
      if (taskOwnerId !== req.user.id) {
        return res.status(403).json({ message: 'Access denied: You do not own this task' });
      }

      // Update task
      const updatedTask = await taskService.update(id, {
        title: title !== undefined ? title.trim() : task.title,
        description: description !== undefined ? description.trim() : task.description,
        status: status || task.status,
        dueDate: dueDate !== undefined ? dueDate : task.dueDate
      });

      res.status(200).json(updatedTask);
    } catch (error) {
      console.error('Update Task Error:', error);
      res.status(500).json({ message: 'Internal server error updating task' });
    }
  },

  deleteTask: async (req, res) => {
    try {
      const { id } = req.params;

      // Find task first
      const task = await taskService.findById(id);
      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }

      // Check ownership
      const taskOwnerId = task.user.toString();
      if (taskOwnerId !== req.user.id) {
        return res.status(403).json({ message: 'Access denied: You do not own this task' });
      }

      // Delete task
      await taskService.delete(id);
      res.status(200).json({ message: 'Task deleted successfully', taskId: id });
    } catch (error) {
      console.error('Delete Task Error:', error);
      res.status(500).json({ message: 'Internal server error deleting task' });
    }
  }
};

module.exports = taskController;
