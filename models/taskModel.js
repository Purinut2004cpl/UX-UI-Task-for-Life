const fs = require('fs');
const Encryption = require('../util');

util = new Encryption();

// Define a Node for the LinkedList
class Node {
  constructor(data) {
    this.data = data;
    this.next = null;
  }
}

// Define the LinkedList class
class LinkedList {
  constructor() {
    this.head = null;
    this.size = 0;
  }

  // Add a new node to the end of the list
  append(data) {
    const newNode = new Node(data);
    if (!this.head) {
      this.head = newNode;
    } else {
      let current = this.head;
      while (current.next) {
        current = current.next;
      }
      current.next = newNode;
    }
    this.size++;
  }

  // Find a node by a condition
  find(conditionFn) {
    let current = this.head;
    while (current) {
      if (conditionFn(current.data)) {
        return current.data;
      }
      current = current.next;
    }
    return null;
  }

  // Filter nodes by a condition
  filter(conditionFn) {
    const results = [];
    let current = this.head;
    while (current) {
      if (conditionFn(current.data)) {
        results.push(current.data);
      }
      current = current.next;
    }
    return results;
  }

  // Convert the LinkedList to an array
  toArray() {
    const result = [];
    let current = this.head;
    while (current) {
      result.push(current.data);
      current = current.next;
    }
    return result;
  }

  // Load data from an array
  fromArray(array) {
    array.forEach(item => this.append(item));
  }

  // Delete the first node
  deleteFirst() {
    if (!this.head) return null; // List is empty
    const deletedNode = this.head;
    this.head = this.head.next;
    this.size--;
    return deletedNode.data;
  }

  // Delete the last node
  deleteLast() {
    if (!this.head) return null; // List is empty
    if (!this.head.next) { // Only one node in the list
      const deletedNode = this.head;
      this.head = null;
      this.size--;
      return deletedNode.data;
    }
    let current = this.head;
    while (current.next && current.next.next) {
      current = current.next;
    }
    const deletedNode = current.next;
    current.next = null;
    this.size--;
    return deletedNode.data;
  }

  // Delete a node by a condition
  deleteSelected(conditionFn) {
    if (!this.head) return null; // List is empty
    if (conditionFn(this.head.data)) { // Check if the head matches
      const deletedNode = this.head;
      this.head = this.head.next;
      this.size--;
      return deletedNode.data;
    }
    let current = this.head;
    while (current.next) {
      if (conditionFn(current.next.data)) {
        const deletedNode = current.next;
        current.next = current.next.next;
        this.size--;
        return deletedNode.data;
      }
      current = current.next;
    }
    return null; // No matching node found
  }
}

class Task {
  constructor() {
    this.tasks = new LinkedList();
  }

  // Load tasks from a file
  loadTasksFromFile(filePath) {
    try {
      const data = fs.readFileSync(filePath, 'utf8');
      const tasksArray = JSON.parse(data);
      this.tasks.fromArray(tasksArray);
    } catch (err) {
      console.error('Error loading tasks from file:', err);
    }
  }

  // Get all tasks
  getAllTasks() {
    return this.tasks.toArray();
  }

  // Get task by ID
  getTaskById(taskId) {
    return this.tasks.find(task => task.id === parseInt(taskId));
  }

  // Get tasks by username
  getTasksByUsername(username) {
    return this.tasks.filter(task => task.username === username);
  }

  // Add a new task
  addTask(newTask) {
    newTask.id = this.tasks.size + 1; // Generate a new ID
    this.tasks.append(newTask);
  }

  // Save tasks to a file
  saveTasksToFile(filePath) {
    const tasksArray = this.tasks.toArray();
    fs.writeFileSync(filePath, JSON.stringify(tasksArray, null, 2), 'utf8');
  }

  // Search tasks by name
  searchTaskByName(taskName, user) {
    return this.tasks.filter(task => task.name.toLowerCase().includes(taskName.toLowerCase()) && task.username === user);
  }
}

module.exports = Task;