const Task = require("../model/task.model");
const db = require("../model/db");

module.exports = {
  async list(projectId) {
    return await Task.findByProject(projectId);
  },

  async get(id) {
    return await Task.findById(id);
  },

  async create(payload) {
    const {
      project_id,
      name,
      deskripsi,
      priority,
      bobot,
      start_date,
      due_date,
      status,
      user_id,
    } = payload;

    await db.query(
      `INSERT INTO tasks 
      (project_id, name, deskripsi, priority, bobot, start_date, due_date, status, user_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        project_id,
        name,
        deskripsi,
        priority,
        bobot,
        start_date,
        due_date,
        status,
        user_id,
      ]
    );

    const [rows] = await db.query(
      "SELECT * FROM tasks ORDER BY id DESC LIMIT 1"
    );

    return rows[0];
  },

  async update(id, payload) {
    if (payload.status === "done") {
      payload.done_date =
        payload.done_date || new Date().toISOString().slice(0, 10);
    }

    return await Task.update(id, payload);
  },

  async remove(id) {
    return await Task.remove(id);
  },
};
