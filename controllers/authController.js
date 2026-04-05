const pool = require('../db');

// Show Register Page
exports.showRegisterPage = (req, res) => {
  res.render('register', { error: null });
};

// Show Login Page
exports.showLoginPage = (req, res) => {
  res.render('login', { error: null });
};

// Register
exports.register = async (req, res) => {
  const { username, password } = req.body;

  try {
    // เช็ค user ซ้ำ
    const existingUser = await pool.query(
      'SELECT * FROM users WHERE name = $1',
      [username]
    );

    if (existingUser.rows.length > 0) {
      return res.render('register', { error: 'User already exists' });
    }

    // เพิ่ม user
    const result = await pool.query(
      'INSERT INTO users(name, password) VALUES($1, $2) RETURNING *',
      [username, password]
    );

    res.redirect('/login');
  } catch (err) {
    console.error(err);
    res.render('register', { error: 'Error registering user' });
  }
};

// Login
exports.login = async (req, res) => {
  const { username, password } = req.body;

  try {
    const result = await pool.query(
      'SELECT * FROM users WHERE name = $1',
      [username]
    );

    const user = result.rows[0];

    if (!user || user.password !== password) {
      return res.render('login', { error: 'Invalid credentials' });
    }

    // เก็บ session
    req.session.user = {
      id: user.id,
      email: user.email,   // เผื่อใช้ใน taskModel
      username: user.name
    };

    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.render('login', { error: 'Login error' });
  }
};

// Logout
exports.logout = (req, res) => {
  req.session.destroy();
  res.redirect('/login');
};

// Authenticate
exports.authenticate = (req, res, next) => {
  if (!req.session.user) {
    return res.redirect('/login');
  }
  next();
};

// Forgot Page
exports.showForgotPage = (req, res) => {
  res.render('forgot', { message: null });
};

// Notification
exports.notification = (req, res) => {
  res.render('notification', {
    session: req.session,
    message: 'Welcome to the notification page!'
  });
};

// Forgot Password (mock)
exports.handleForgotPassword = (req, res) => {
  const { email } = req.body;

  console.log(`📧 Reset password link sent to: ${email}`);

  res.render('forgot', {
    message: `Reset password link has been sent to ${email}.`
  });
};