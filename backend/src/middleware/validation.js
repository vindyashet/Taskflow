const validateRegister = (req, res, next) => {
  const { username, email, password } = req.body;
  const errors = {};

  if (!username || typeof username !== 'string' || username.trim().length < 2) {
    errors.username = 'Username must be at least 2 characters long';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    errors.email = 'Please provide a valid email address';
  }

  if (!password || password.length < 6) {
    errors.password = 'Password must be at least 6 characters long';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = {};

  if (!email) {
    errors.email = 'Email is required';
  }

  if (!password) {
    errors.password = 'Password is required';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  next();
};

const validateTask = (req, res, next) => {
  const { title, status } = req.body;
  const errors = {};

  if (!title || typeof title !== 'string' || title.trim() === '') {
    errors.title = 'Task title is required';
  }

  if (status && !['Pending', 'In Progress', 'Completed'].includes(status)) {
    errors.status = 'Status must be Pending, In Progress, or Completed';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateTask,
};
