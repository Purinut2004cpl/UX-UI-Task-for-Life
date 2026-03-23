const Task = require('../models/taskModel');

// ฟังก์ชันสำหรับแสดงรายการงานทั้งหมด
exports.getTasks = (req, res) => {
  const taskModel = new Task();
  taskModel.loadTasksFromFile('./data/tasks.json');

  let tasks = taskModel.getAllTasks();

  const priorityOrder = { High: 1, Medium: 2, Low: 3 };

  tasks.sort((a, b) => {
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    return new Date(a.dueDate) - new Date(b.dueDate);
  });


  const activeTasks = tasks.filter(t => !t.completed);
  const completedTasks = tasks.filter(t => t.completed);

  res.render('taskList', { activeTasks, completedTasks });
};
// ฟังก์ชันสำหรับเพิ่ม task ใหม่
exports.addTask = (req, res) => {
  const { name, description, priority, dueDate } = req.body;  // รับข้อมูลจากฟอร์ม

  // ตรวจสอบว่าผู้ใช้มีการล็อกอินหรือไม่
  if (!req.session.user) {
    return res.redirect('/login'); // หากไม่ได้ล็อกอิน ให้ไปที่หน้า login
  }

  // สร้าง task ใหม่
  const newTask = {
    username: req.session.user.username,
    name: name,
    description: description,
    priority: priority,
    dueDate: req.body.dueDate,
    completed: false
  };

  // ใช้ Task model เพื่อเพิ่ม task
  const taskModel = new Task();
  taskModel.loadTasksFromFile('./data/tasks.json'); // โหลดงานจากไฟล์
  taskModel.addTask(newTask);  // เพิ่ม task ใหม่
  taskModel.saveTasksToFile('./data/tasks.json'); // บันทึกข้อมูลลงในไฟล์

  res.redirect('/taskList');  // หลังจากเพิ่ม task แล้ว รีไดเรกต์ไปที่หน้า taskList
};
exports.editTask = (req, res) => {
  const taskId = req.params.id;  // รับ ID ของ task ที่จะทำการแก้ไข
  const { name, description, priority, dueDate } = req.body;  // ข้อมูลใหม่ที่ต้องการแก้ไข

  const taskModel = new Task();
  taskModel.loadTasksFromFile('./data/tasks.json');  // โหลดงานจากไฟล์
  const task = taskModel.getTaskById(taskId);  // หางานจาก ID

  if (task && task.username === req.session.user.username) {  // ตรวจสอบว่า task นี้เป็นของผู้ใช้หรือไม่
    task.name = name || task.name;
    task.description = description || task.description;
    task.priority = priority || task.priority;
    task.dueDate = dueDate || task.dueDate;

    taskModel.saveTasksToFile('./data/tasks.json'); // บันทึกการเปลี่ยนแปลงลงในไฟล์
    res.redirect('/taskList');  // รีไดเรกต์ไปที่หน้ารายการงาน
  } else {
    res.status(403).send('Unauthorized action');  // ถ้าเป็น task ของผู้ใช้อื่น
  }
};

// ฟังก์ชันสำหรับลบ task แรกในรายการของผู้ใช้
exports.deleteFirstTask = (req, res) => {
  const taskModel = new Task();
  taskModel.loadTasksFromFile('./data/tasks.json'); // โหลดงานจากไฟล์

  const username = req.session.user.username; // ชื่อผู้ใช้ที่ล็อกอิน
  const userTasks = taskModel.getTasksByUsername(username); // ดึงงานของผู้ใช้

  if (userTasks.length > 0) {
    const firstTaskId = userTasks[0].id; // ID ของ task แรกของผู้ใช้
    const deletedTask = taskModel.tasks.deleteSelected(task => task.id === firstTaskId); // ลบ task แรกของผู้ใช้

    if (deletedTask) {
      taskModel.saveTasksToFile('./data/tasks.json'); // บันทึกการเปลี่ยนแปลงลงในไฟล์
      res.redirect('/taskList'); // รีไดเรกต์ไปที่หน้ารายการงาน
    } else {
      res.status(404).send('Task not found'); // หากไม่พบ task ที่จะลบ
    }
  } else {
    res.status(404).send('No tasks to delete'); // หากไม่มี task ของผู้ใช้
  }
};

// ฟังก์ชันสำหรับลบ task สุดท้ายในรายการของผู้ใช้
exports.deleteLastTask = (req, res) => {
  const taskModel = new Task();
  taskModel.loadTasksFromFile('./data/tasks.json'); // โหลดงานจากไฟล์

  const username = req.session.user.username; // ชื่อผู้ใช้ที่ล็อกอิน
  const userTasks = taskModel.getTasksByUsername(username); // ดึงงานของผู้ใช้

  if (userTasks.length > 0) {
    const lastTaskId = userTasks[userTasks.length - 1].id; // ID ของ task สุดท้ายของผู้ใช้
    const deletedTask = taskModel.tasks.deleteSelected(task => task.id === lastTaskId); // ลบ task สุดท้ายของผู้ใช้

    if (deletedTask) {
      taskModel.saveTasksToFile('./data/tasks.json'); // บันทึกการเปลี่ยนแปลงลงในไฟล์
      res.redirect('/taskList'); // รีไดเรกต์ไปที่หน้ารายการงาน
    } else {
      res.status(404).send('Task not found'); // หากไม่พบ task ที่จะลบ
    }
  } else {
    res.status(404).send('No tasks to delete'); // หากไม่มี task ของผู้ใช้
  }
};

// ฟังก์ชันสำหรับลบ task ที่เลือก
exports.deleteSelectedTask = (req, res) => {
  const taskId = req.body.taskId; // รับ ID ของ task ที่จะลบ
  const taskModel = new Task();
  taskModel.loadTasksFromFile('./data/tasks.json'); // โหลดงานจากไฟล์

  const deletedTask = taskModel.tasks.deleteSelected(task => task.id === parseInt(taskId)); // ลบ task ที่เลือก
  if (deletedTask) {
    taskModel.saveTasksToFile('./data/tasks.json'); // บันทึกการเปลี่ยนแปลงลงในไฟล์
    res.redirect('/taskList'); // รีไดเรกต์ไปที่หน้ารายการงาน
  } else {
    res.status(404).send('Task not found'); // หากไม่พบ task ที่จะลบ
  }
};

exports.searchTask = (req, res) => {
  const searchName = req.query.q;

  const taskModel = new Task();
  taskModel.loadTasksFromFile('./data/tasks.json');

  let tasks;

  if (searchName) {
    const user = req.session.user.username;
    tasks = taskModel.searchTaskByName(searchName, user);
  } else {
    tasks = taskModel.getAllTasks();
  }
  const activeTasks = tasks.filter(t => !t.completed);
  const completedTasks = tasks.filter(t => t.completed);

  res.render('taskList', { activeTasks, completedTasks });
};

exports.toggleTask = (req, res) => {
  const taskId = req.params.id;

  const taskModel = new Task();
  taskModel.loadTasksFromFile('./data/tasks.json');

  const task = taskModel.getTaskById(taskId);

  if (task) {
    task.completed = !task.completed;
    taskModel.saveTasksToFile('./data/tasks.json');
  }

  res.redirect('/taskList');
};

