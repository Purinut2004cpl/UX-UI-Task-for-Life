const pool = require('../db');

class Task {

  async getAllTasks() {
    const result = await pool.query('SELECT * FROM tasks');
    return result.rows;
  }

  async getTaskById(taskId) {
    const result = await pool.query(
      'SELECT * FROM tasks WHERE id = $1',
      [taskId]
    );
    return result.rows[0];
  }

  async getTasksByEmail(email) {
    const result = await pool.query(
      `SELECT t.* 
     FROM tasks t
     JOIN users u ON t.user_id = u.id
     WHERE u.email = $1
     ORDER BY t.deadline ASC`,
      [email]
    );
    return result.rows;
  }

  async addTask(newTask, user_id) {
    const result = await pool.query(
      `INSERT INTO tasks (title, description, status, priority, deadline, user_id)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
      [
        newTask.title,
        newTask.description,
        newTask.status || 'pending',
        newTask.priority,
        newTask.deadline,
        user_id
      ]
    );
    return result.rows[0];
  }


  async searchTaskByName(taskName, email) {
    const result = await pool.query(
      `SELECT t.*
     FROM tasks t
     JOIN users u ON t.user_id = u.id
     WHERE t.title ILIKE $1 AND u.email = $2`,
      [`%${taskName}%`, email]
    );
    return result.rows;
  }

  async deleteTask(taskId) {
    const result = await pool.query(
      'DELETE FROM tasks WHERE id = $1 RETURNING *',
      [taskId]
    );
    return result.rows[0];
  }
  async updateTask(taskId, updatedTask) {
    const result = await pool.query(
      `UPDATE tasks
     SET title = $1,
         description = $2,
         status = $3,
         priority = $4,
         deadline = $5
     WHERE id = $6
     RETURNING *`,
      [
        updatedTask.title,
        updatedTask.description,
        updatedTask.status,
        updatedTask.priority,
        updatedTask.deadline,
        taskId
      ]
    );
    return result.rows[0];
  }
  async deleteFirstTask(user_id) {
  const result = await pool.query(
    `DELETE FROM tasks
     WHERE id = (
       SELECT id FROM tasks
       WHERE user_id = $1
       ORDER BY created_at ASC, id ASC
       LIMIT 1
     )
     RETURNING *`,
    [user_id]
  );
  return result.rows[0];
}

async deleteLastTask(user_id) {
  const result = await pool.query(
    `DELETE FROM tasks
     WHERE id = (
       SELECT id FROM tasks
       WHERE user_id = $1
       ORDER BY created_at DESC, id DESC
       LIMIT 1
     )
     RETURNING *`,
    [user_id]
  );
  return result.rows[0];
}
}


module.exports = Task;