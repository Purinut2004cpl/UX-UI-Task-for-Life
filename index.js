const express = require('express');
const path = require('path');
const session = require('express-session');
const authController = require('./controllers/authController');
const taskController = require('./controllers/taskController');
const Task = require('./models/taskModel');
const fs = require('fs');


// Initialize Express app
const app = express();

// Set EJS as the templating engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware to parse request body
app.use(express.urlencoded({ extended: true }));

// Session middleware
app.use(
  session({
    secret: 'secretKey',
    resave: false,
    saveUninitialized: true,
  })
);

// Routes
app.get('/', (req, res) => {
  res.render('main', { session: req.session });  // ส่ง session ไปยัง EJS
});

app.get('/register', (req, res) => {
  res.render('register', { session: req.session, error: null });
});
app.post('/register', authController.register);

app.get('/login', (req, res) => {
  res.render('login', { session: req.session, error: null });  // ส่ง session และ error ไปที่ EJS
});
app.post('/login', authController.login);

app.get('/tasks', authController.authenticate, (req, res) => {
  res.render('tasks', { session: req.session });
});
app.post('/tasks', authController.authenticate, taskController.addTask);

app.post('/logout', authController.logout);

app.get('/forgot', (req, res) => {
  res.render('forgot', { session: req.session, message: null });
});
app.post('/forgot', authController.handleForgotPassword);

app.get('/taskList', authController.authenticate, (req, res) => {
  const taskModel = new Task();  // สร้าง instance ของ Task
  taskModel.loadTasksFromFile('./data/tasks.json');  // โหลดงานจากไฟล์
  const tasks = taskModel.getTasksByUsername(req.session.user.username);  // กรองข้อมูลโดยใช้ชื่อผู้ใช้
  res.render('taskList', { session: req.session, tasks: tasks });  // ส่ง tasks ไปที่ taskList.ejs
});

app.post('/tasks', authController.authenticate, taskController.addTask); // เพิ่ม task ใหม่
app.post('/task/edit/:id', authController.authenticate, taskController.editTask); // แก้ไข task ที่มีอยู่

app.get('/notification', authController.notification);

//delete
app.post('/task/deleteFirst', authController.authenticate, taskController.deleteFirstTask);
app.post('/task/deleteLast', authController.authenticate, taskController.deleteLastTask);
app.post('/task/delete', authController.authenticate, taskController.deleteSelectedTask);

//search
app.get('/search', authController.authenticate, taskController.searchTask);
//ทำให้ /asset/... ถูกเรียกผ่าน browser ได้
app.use(express.static('asset'));

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

app.post('/task/toggle/:id', taskController.toggleTask);
