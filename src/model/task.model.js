const db = require("./db");

module.exports = {

  async findByProject(projectId) {
    return db("tasks")
      .leftJoin("users", "users.id", "tasks.user_id")
      .select(
        "tasks.*",
        "users.name as user_name"
      )
      .where("tasks.project_id", projectId);
  },

  async findById(id) {
    return db("tasks")
      .leftJoin("users", "users.id", "tasks.user_id")
      .select(
        "tasks.*",
        "users.name as user_name"
      )
      .where("tasks.id", id)
      .first();
  },

  async create(payload) {
    const [task] = await db("tasks")
      .insert(payload)
      .returning("*");

    return task;
  },

  async update(id, payload) {
    await db("tasks")
      .where({ id })
      .update(payload);

    return this.findById(id);
  },

  async remove(id) {
    return db("tasks").where({ id }).del();
  }

};
