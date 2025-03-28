const Task = require('../models/taskModel');

// ฟังก์ชันสำหรับแสดงรายการงานทั้งหมด
exports.getTasks = (req, res) => {
  const taskModel = new Task(); // สร้าง instance ของ Task
  taskModel.loadTasksFromFile('./data/tasks.json'); // โหลดงานจากไฟล์ (ถ้ามี)

  const tasks = taskModel.getAllTasks(); // ดึงข้อมูลงานทั้งหมด
  res.render('taskList', { tasks: tasks });
};
// ฟังก์ชันสำหรับเพิ่ม task ใหม่
exports.addTask = (req, res) => {
  const { name, description, priority } = req.body;  // รับข้อมูลจากฟอร์ม

  // ตรวจสอบว่าผู้ใช้มีการล็อกอินหรือไม่
  if (!req.session.user) {
    return res.redirect('/login'); // หากไม่ได้ล็อกอิน ให้ไปที่หน้า login
  }

  // สร้าง task ใหม่
  const newTask = {
    username: req.session.user.username,  // ผู้ใช้ที่ล็อกอิน
    name: name,
    description: description,
    priority: priority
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
  const { name, description, priority } = req.body;  // ข้อมูลใหม่ที่ต้องการแก้ไข

  const taskModel = new Task(); 
  taskModel.loadTasksFromFile('./data/tasks.json');  // โหลดงานจากไฟล์
  const task = taskModel.getTaskById(taskId);  // หางานจาก ID

  if (task && task.username === req.session.user.username) {  // ตรวจสอบว่า task นี้เป็นของผู้ใช้หรือไม่
    task.name = name || task.name;
    task.description = description || task.description;
    task.priority = priority || task.priority;
    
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
  const searchName = req.query.q; // Get the value of ?q=something
    if (searchName) {
      const taskModel = new Task();
      taskModel.loadTasksFromFile('./data/tasks.json'); // โหลดงานจากไฟล์
      const user = req.session.user.username;
      const foundtask = taskModel.searchTaskByName(searchName, user);
      res.render('taskList', { tasks: foundtask }); // รีไดเรกต์ไปที่หน้ารายการงาน
    } else {
      const taskModel = new Task();
      taskModel.loadTasksFromFile('./data/tasks.json'); // โหลดงานจากไฟล์
      const tasks = taskModel.getAllTasks(); // ดึงข้อมูลงานทั้งหมด
      res.render('taskList', { tasks: tasks }); // รีไดเรกต์ไปที่หน้ารายการงาน
    }
}