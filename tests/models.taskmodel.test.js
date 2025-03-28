const fs = require('fs');
const Task = require('../models/taskModel');

jest.mock('fs');

describe('Task and LinkedList Class', () => {
  let taskManager;

  beforeEach(() => {
    taskManager = new Task();
    fs.readFileSync.mockReset();
    fs.writeFileSync.mockReset();
  });

  test('addTask and getAllTasks should work correctly', () => {
    taskManager.addTask({ name: 'Test Task', username: 'user1' });
    const allTasks = taskManager.getAllTasks();
    expect(allTasks.length).toBe(1);
    expect(allTasks[0].name).toBe('Test Task');
  });

  test('getTaskById should return correct task', () => {
    taskManager.addTask({ name: 'Task 1', username: 'user1' });
    taskManager.addTask({ name: 'Task 2', username: 'user2' });
    const task = taskManager.getTaskById(2);
    expect(task.name).toBe('Task 2');
  });

  test('getTasksByUsername should return filtered tasks', () => {
    taskManager.addTask({ name: 'A', username: 'alice' });
    taskManager.addTask({ name: 'B', username: 'bob' });
    taskManager.addTask({ name: 'C', username: 'alice' });
    const tasks = taskManager.getTasksByUsername('alice');
    expect(tasks.length).toBe(2);
  });

  test('searchTaskByName should return matching tasks for a user', () => {
    taskManager.addTask({ name: 'Buy milk', username: 'john' });
    taskManager.addTask({ name: 'Read book', username: 'john' });
    taskManager.addTask({ name: 'Milk project', username: 'doe' });
    const searchResults = taskManager.searchTaskByName('milk', 'john');
    expect(searchResults.length).toBe(1);
    expect(searchResults[0].name).toBe('Buy milk');
  });

  test('loadTasksFromFile should read and parse tasks', () => {
    const sampleTasks = JSON.stringify([
      { name: 'X', username: 'u1' },
      { name: 'Y', username: 'u2' }
    ]);
    fs.readFileSync.mockReturnValue(sampleTasks);
    taskManager.loadTasksFromFile('dummy.json');
    expect(taskManager.getAllTasks().length).toBe(2);
  });

  test('loadTasksFromFile should handle errors gracefully', () => {
    fs.readFileSync.mockImplementation(() => {
      throw new Error('File not found');
    });
    console.error = jest.fn();
    taskManager.loadTasksFromFile('badfile.json');
    expect(console.error).toHaveBeenCalled();
  });

  test('saveTasksToFile should write data to file', () => {
    taskManager.addTask({ name: 'Z', username: 'zorro' });
    taskManager.saveTasksToFile('save.json');
    expect(fs.writeFileSync).toHaveBeenCalled();
  });

  test('deleteFirst should remove first node', () => {
    taskManager.addTask({ name: '1', username: 'a' });
    taskManager.addTask({ name: '2', username: 'a' });
    const deleted = taskManager.tasks.deleteFirst();
    expect(deleted.name).toBe('1');
    expect(taskManager.getAllTasks().length).toBe(1);
  });

  test('deleteLast should remove last node', () => {
    taskManager.addTask({ name: '1', username: 'a' });
    taskManager.addTask({ name: '2', username: 'a' });
    const deleted = taskManager.tasks.deleteLast();
    expect(deleted.name).toBe('2');
    expect(taskManager.getAllTasks().length).toBe(1);
  });

  test('deleteSelected should delete matching node', () => {
    taskManager.addTask({ name: 'Alpha', username: 'x' });
    taskManager.addTask({ name: 'Beta', username: 'y' });
    const deleted = taskManager.tasks.deleteSelected(t => t.name === 'Beta');
    expect(deleted.name).toBe('Beta');
    expect(taskManager.getAllTasks().length).toBe(1);
  });

  test('deleteSelected should delete head if matching', () => {
    taskManager.addTask({ name: 'Alpha', username: 'x' });
    taskManager.addTask({ name: 'Beta', username: 'y' });
    const deleted = taskManager.tasks.deleteSelected(t => t.name === 'Alpha');
    expect(deleted.name).toBe('Alpha');
    expect(taskManager.getAllTasks().length).toBe(1);
  });

  test('LinkedList toArray and fromArray', () => {
    const list = new taskManager.tasks.constructor();
    list.fromArray([{ name: 'a' }, { name: 'b' }]);
    expect(list.toArray().length).toBe(2);
  });

  test('LinkedList find returns null if not found', () => {
    expect(taskManager.tasks.find(() => false)).toBe(null);
  });

  test('LinkedList filter returns empty array if no match', () => {
    expect(taskManager.tasks.filter(() => false)).toEqual([]);
  });

  test('deleteFirst, deleteLast, deleteSelected on empty list returns null', () => {
    const empty = new taskManager.tasks.constructor();
    expect(empty.deleteFirst()).toBeNull();
    expect(empty.deleteLast()).toBeNull();
    expect(empty.deleteSelected(() => true)).toBeNull();
  });

  test('deleteLast on single-element list', () => {
    const single = new taskManager.tasks.constructor();
    single.append({ name: 'Only' });
    const deleted = single.deleteLast();
    expect(deleted.name).toBe('Only');
    expect(single.toArray().length).toBe(0);
  });

  test('deleteLast should properly remove the last node from a list with multiple nodes', () => {
    const list = new taskManager.tasks.constructor();
    list.append({ name: 'one' });
    list.append({ name: 'two' });
    list.append({ name: 'three' }); // This triggers line 97
    const deleted = list.deleteLast();
    expect(deleted.name).toBe('three');
    expect(list.toArray().length).toBe(2);
  });
  
  test('deleteSelected should return null if no node matches condition', () => {
    const list = new taskManager.tasks.constructor();
    list.append({ name: 'apple' });
    list.append({ name: 'banana' });
    list.append({ name: 'carrot' });
    const deleted = list.deleteSelected(node => node.name === 'not-there'); // Triggers 122 & 124
    expect(deleted).toBeNull();
  });
  
});