const Task = require('../models/taskModel');

// 📌 แสดงรายการ task
exports.getTasks = async (req, res) => {

  if (!req.session.user) {
    return res.redirect('/login');
  }
  const taskModel = new Task();
  const tasks = await taskModel.getTasksByEmail(req.session.user.email);

  const activeTasks = tasks.filter(t => t.status !== 'completed');
  const completedTasks = tasks.filter(t => t.status === 'completed');


  res.render('taskList', {
    activeTasks,
    completedTasks,
    tasks
  });
};

// 📌 เพิ่ม task
exports.addTask = async (req, res) => {
  const { name, description, priority, dueDate } = req.body;

  if (!req.session.user) {
    return res.redirect('/login');
  }

  const taskModel = new Task();

  await taskModel.addTask(
    {
      title: name,
      description: description,
      status: 'pending',
      priority: priority,
      deadline: dueDate
    },
    req.session.user.id
  );

  res.redirect('/taskList');
};

// 📌 แก้ task
exports.editTask = async (req, res) => {
  const taskId = req.params.id;
  const { name, description, priority, dueDate } = req.body;

  const taskModel = new Task();
  if (!req.session.user) {
    return res.redirect('/login');
  }

  const oldTask = await taskModel.getTaskById(taskId);

  await taskModel.updateTask(taskId, {
    title: name,
    description: description,
    status: oldTask.status,
    priority: priority,
    deadline: dueDate
  });

  res.redirect('/taskList');
};

// 📌 ลบ task (ใช้ตัวเดียวพอ)
exports.deleteSelectedTask = async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/login');
  }

  const taskId = req.body.taskId;
  const taskModel = new Task();

  const task = await taskModel.getTaskById(taskId);

  if (!task) {
    return res.status(404).send('Task not found');
  }

  if (task.user_id !== req.session.user.id) {
    return res.status(403).send('Unauthorized');
  }

  await taskModel.deleteTask(taskId);

  res.redirect('/taskList');
};

// 📌 search
exports.searchTask = async (req, res) => {
  const searchName = req.query.q;

  const taskModel = new Task();
  if (!req.session.user) {
    return res.redirect('/login');
  }
  let tasks;

  if (searchName) {
    tasks = await taskModel.searchTaskByName(
      searchName,
      req.session.user.email
    );
  } else {
    tasks = await taskModel.getTasksByEmail(
      req.session.user.email
    );
  }

  const activeTasks = tasks.filter(t => t.status !== 'completed');
  const completedTasks = tasks.filter(t => t.status === 'completed');

  res.render('taskList', {
    activeTasks,
    completedTasks,
    tasks
  });
};

// 📌 toggle status
exports.toggleTask = async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/login');
  }
  const taskId = req.params.id;
  const taskModel = new Task();

  const task = await taskModel.getTaskById(taskId);

  if (!task) {
    return res.status(404).send('Task not found');
  }

  const newStatus =
    task.status === 'completed' ? 'pending' : 'completed';

  await taskModel.updateTask(taskId, {
    title: task.title,
    description: task.description,
    status: newStatus,
    priority: task.priority,
    deadline: task.deadline
  });

  res.redirect('/taskList');
};