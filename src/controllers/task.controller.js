const TaskService = require('../services/task.service');

module.exports = {
  // ================= GET TASK PER PROJECT =================
  async list(req, res) {
    try {
      const projectId = req.params.projectId;
      const tasks = await TaskService.list(projectId);
      res.json(tasks);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Gagal mengambil task" });
    }
  },

  // ================= GET SINGLE TASK =================
  async get(req, res) {
    try {
      const id = req.params.id;
      const task = await TaskService.get(id);

      if (!task) return res.status(404).json({ message: "Task not found" });

      res.json(task);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Gagal mengambil task" });
    }
  },

  // ================= CREATE TASK + user_id =================
  async create(req, res) {
    try {
      const projectId = req.params.projectId;

      const payload = {
        project_id: projectId,
        name: req.body.name,
        deskripsi: req.body.deskripsi,
        priority: req.body.priority,
        bobot: req.body.bobot,
        start_date: req.body.start_date,
        due_date: req.body.due_date,
        status: req.body.status || "todo",
        user_id: req.body.user_id || null // ✅ INI KUNCI UTAMA
      };

      console.log("CREATE TASK PAYLOAD:", payload); // ✅ DEBUG PENTING

      const task = await TaskService.create(payload);
      res.status(201).json(task);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Gagal membuat task" });
    }
  },

  // ================= UPDATE TASK =================
  async update(req, res) {
    try {
      const id = req.params.id;
      const payload = req.body;

      const task = await TaskService.update(id, payload);
      res.json(task);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Gagal update task" });
    }
  },

  // ================= DELETE TASK =================
  async remove(req, res) {
    try {
      const id = req.params.id;
      await TaskService.remove(id);
      res.json({ success: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Gagal menghapus task" });
    }
  },

  // ================= UPDATE STATUS (DRAG & DROP) =================
  async updateStatus(req, res) {
    try {
      const id = req.params.id;
      const { status } = req.body;

      const task = await TaskService.update(id, { status });
      res.json(task);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Gagal update status" });
    }
  }
};
