const express = require('express');
const path = require('path');
const session = require('express-session');
const authController = require('./controllers/authController');
const taskController = require('./controllers/taskController');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: 'secretKey',
    resave: false,
    saveUninitialized: true,
  })
);

// Routes
app.get('/', (req, res) => {
  res.render('main', { session: req.session });
});

app.get('/register', (req, res) => {
  res.render('register', { session: req.session, error: null });
});
app.post('/register', authController.register);

app.get('/login', (req, res) => {
  res.render('login', { session: req.session, error: null });
});
app.post('/login', authController.login);

app.post('/logout', authController.logout);

app.get('/tasks', authController.authenticate, (req, res) => {
  res.render('tasks', { session: req.session });
});
app.post('/tasks', authController.authenticate, taskController.addTask);

app.get('/taskList', authController.authenticate, taskController.getTasks);

app.post('/task/edit/:id', authController.authenticate, taskController.editTask);
app.post('/task/delete', authController.authenticate, taskController.deleteSelectedTask);
app.post('/task/toggle/:id', authController.authenticate, taskController.toggleTask);

app.get('/search', authController.authenticate, taskController.searchTask);

app.get('/notification', authController.notification);

app.get('/forgot', (req, res) => {
  res.render('forgot', { session: req.session, message: null });
});
app.post('/forgot', authController.handleForgotPassword);

app.use(express.static('asset'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});