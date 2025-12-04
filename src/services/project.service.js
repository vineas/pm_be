const Project = require("../model/project.model");
const Task = require("../model/task.model");
const db = require("../model/db");
module.exports = {
  async list() {
    return await Project.findAll();
  },
  async get(id) {
    const project = await Project.findById(id);
    if (!project) return null;
    const tasks = await Task.findByProject(id);
    return { ...project, tasks };
  },
  async create(payload) {
    return await Project.create(payload);
  },
  async update(id, payload) {
    return await Project.update(id, payload);
  },
  async remove(id) {
    return await Project.remove(id);
  },
  async assignUsers(projectId, userIds) {
    const promises = userIds.map((uid) =>
      db.query("INSERT INTO project_users (project_id,user_id) VALUES (?,?)", [
        projectId,
        uid,
      ])
    );
    await Promise.all(promises);
    return true;
  },
  async progress(projectId) {
    const [totalRows] = await db.query(
      "SELECT SUM(bobot) AS total FROM tasks WHERE project_id=?",
      [projectId]
    );
    const [doneRows] = await db.query(
      "SELECT SUM(bobot) AS done FROM tasks WHERE project_id=? AND status='done'",
      [projectId]
    );
    const total = totalRows[0].total || 0;
    const done = doneRows[0].done || 0;
    const percent = total === 0 ? 0 : (done / total) * 100;
    return { total, done, percent };
  },
};
