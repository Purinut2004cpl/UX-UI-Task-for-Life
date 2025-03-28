const fs = require('fs');
const path = require('path');
const usersFile = path.join(__dirname, '../data/users.json');

// Show Register Page
exports.showRegisterPage = (req, res) => {
  res.render('register', { error: null });
};

// Show Login Page
exports.showLoginPage = (req, res) => {
  res.render('login', { error: null });
};

// Register a user
exports.register = (req, res) => {
  const { username, password } = req.body;
  const users = JSON.parse(fs.readFileSync(usersFile, 'utf-8'));

  const userExists = users.find(user => user.username === username);
  if (userExists) {
    return res.render('register', { error: 'User already exists' });
  }

  const newUser = { username, password };
  users.push(newUser);
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));

  res.redirect('/login');
};

// Login a user
exports.login = (req, res) => {
  const { username, password } = req.body;
  const users = JSON.parse(fs.readFileSync(usersFile, 'utf-8'));

  const user = users.find(user => user.username === username && user.password === password);
  if (!user) {
    return res.render('login', { error: 'Invalid credentials' });  // ส่งข้อความ error หากไม่พบข้อมูลผู้ใช้
  }

  // ตั้งค่า session ให้กับผู้ใช้
  req.session.user = { username: user.username };  // เก็บข้อมูลผู้ใช้ที่เข้าสู่ระบบลงใน session
  res.redirect('/');  // รีไดเรกต์ไปที่หน้าแรก หรือหน้าอื่น ๆ หลังจากล็อกอินสำเร็จ
};
// Logout a user
exports.logout = (req, res) => {
  req.session.destroy();  // ลบข้อมูล session
  res.redirect('/login');  // รีไดเรกต์ไปที่หน้า login
};

// Authenticate user ตรวจสอบว่า session.user มีอยู่หรือไม่
exports.authenticate = (req, res, next) => {
  if (!req.session.user) {
    return res.redirect('/login');
  }
  next();
};

// แสดงหน้า forgot.ejs
exports.showForgotPage = (req, res) => {
  res.render('forgot', { message: null });  // ไม่ต้องส่ง session ไปที่หน้า forgot
};
exports.notification = (req, res) => {
  // ส่ง session และข้อความไปที่หน้า notification
  res.render('notification', { session: req.session, message: 'Welcome to the notification page!' });
};


exports.handleForgotPassword = (req, res) => {
  const { email } = req.body;

  // ตัวอย่างการ mock การส่งลิงก์ reset (ควรเปลี่ยนเป็นการตรวจสอบอีเมลจริงในระบบ)
  console.log(`📧 Reset password link sent to: ${email}`);

  // ส่งข้อความไปยังหน้า forgot.ejs
  res.render('forgot', {
    message: `Reset password link has been sent to ${email}.`,
  });
};