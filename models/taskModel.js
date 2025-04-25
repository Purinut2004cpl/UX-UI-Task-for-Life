const fs = require('fs');
const Encryption = require('../util');

const util = new Encryption(); 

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

  append(data) {
    console.time('LinkedList.append');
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
    console.timeEnd('LinkedList.append');
  }

  find(conditionFn) {
    console.time('LinkedList.find');
    let current = this.head;
    while (current) {
      if (conditionFn(current.data)) {
        console.timeEnd('LinkedList.find');
        return current.data;
      }
      current = current.next;
    }
    console.timeEnd('LinkedList.find');
    return null;
  }

  filter(conditionFn) {
    console.time('LinkedList.filter');
    const results = [];
    let current = this.head;
    while (current) {
      if (conditionFn(current.data)) {
        results.push(current.data);
      }
      current = current.next;
    }
    console.timeEnd('LinkedList.filter');
    return results;
  }

  toArray() {
    console.time('LinkedList.toArray');
    const result = [];
    let current = this.head;
    while (current) {
      result.push(current.data);
      current = current.next;
    }
    console.timeEnd('LinkedList.toArray');
    return result;
  }

  fromArray(array) {
    console.time('LinkedList.fromArray');
    array.forEach(item => this.append(item));
    console.timeEnd('LinkedList.fromArray');
  }

  deleteFirst() {
    console.time('LinkedList.deleteFirst');
    if (!this.head) {
      console.timeEnd('LinkedList.deleteFirst');
      return null;
    }
    const deletedNode = this.head;
    this.head = this.head.next;
    this.size--;
    console.timeEnd('LinkedList.deleteFirst');
    return deletedNode.data;
  }

  deleteLast() {
    console.time('LinkedList.deleteLast');
    if (!this.head) {
      console.timeEnd('LinkedList.deleteLast');
      return null;
    }
    if (!this.head.next) {
      const deletedNode = this.head;
      this.head = null;
      this.size--;
      console.timeEnd('LinkedList.deleteLast');
      return deletedNode.data;
    }
    let current = this.head;
    while (current.next && current.next.next) {
      current = current.next;
    }
    const deletedNode = current.next;
    current.next = null;
    this.size--;
    console.timeEnd('LinkedList.deleteLast');
    return deletedNode.data;
  }

  deleteSelected(conditionFn) {
    console.time('LinkedList.deleteSelected');
    if (!this.head) {
      console.timeEnd('LinkedList.deleteSelected');
      return null;
    }
    if (conditionFn(this.head.data)) {
      const deletedNode = this.head;
      this.head = this.head.next;
      this.size--;
      console.timeEnd('LinkedList.deleteSelected');
      return deletedNode.data;
    }
    let current = this.head;
    while (current.next) {
      if (conditionFn(current.next.data)) {
        const deletedNode = current.next;
        current.next = current.next.next;
        this.size--;
        console.timeEnd('LinkedList.deleteSelected');
        return deletedNode.data;
      }
      current = current.next;
    }
    console.timeEnd('LinkedList.deleteSelected');
    return null;
  }
}

class Task {
  constructor() {
    this.tasks = new LinkedList();
  }

  loadTasksFromFile(filePath) {
    console.time('Task.loadTasksFromFile');
    try {
      const data = fs.readFileSync(filePath, 'utf8');
      const tasksArray = JSON.parse(data);
      this.tasks.fromArray(tasksArray);
    } catch (err) {
      console.error('Error loading tasks from file:', err);
    }
    console.timeEnd('Task.loadTasksFromFile');
  }

  getAllTasks() {
    console.time('Task.getAllTasks');
    const result = this.tasks.toArray();
    console.timeEnd('Task.getAllTasks');
    return result;
  }

  getTaskById(taskId) {
    console.time('Task.getTaskById');
    const result = this.tasks.find(task => task.id === parseInt(taskId));
    console.timeEnd('Task.getTaskById');
    return result;
  }

  getTasksByUsername(username) {
    console.time('Task.getTasksByUsername');
    const result = this.tasks.filter(task => task.username === username);
    console.timeEnd('Task.getTasksByUsername');
    return result;
  }

  addTask(newTask) {
    console.time('Task.addTask');
    newTask.id = this.tasks.size + 1;
    this.tasks.append(newTask);
    console.timeEnd('Task.addTask');
  }

  saveTasksToFile(filePath) {
    console.time('Task.saveTasksToFile');
    const tasksArray = this.tasks.toArray();
    fs.writeFileSync(filePath, JSON.stringify(tasksArray, null, 2), 'utf8');
    console.timeEnd('Task.saveTasksToFile');
  }

  searchTaskByName(taskName, user) {
    console.time('Task.searchTaskByName');
    const result = this.tasks.filter(task =>
      task.name.toLowerCase().includes(taskName.toLowerCase()) &&
      task.username === user
    );
    console.timeEnd('Task.searchTaskByName');
    return result;
  }
}

module.exports = Task;
