const ProjectService = require("../services/project.service");
const { buildGantt } = require("../utils/gantt");
const { buildCurvaS } = require("../utils/chart");

module.exports = {

  // ================= LIST PROJECT =================
  async list(req, res) {
    try {
      const list = await ProjectService.list();
      res.json(list);
    } catch (err) {
      console.error("❌ ERROR LIST PROJECT:", err);
      res.status(500).json({ message: "Server Error" });
    }
  },

  // ================= GET PROJECT BY ID =================
  async get(req, res) {
    try {
      const id = req.params.id;

      const project = await ProjectService.get(id);

      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }

      // ✅ PASTIKAN tasks ADA supaya React tidak error
      project.tasks = project.tasks || [];

      res.json(project);
    } catch (err) {
      console.error("❌ ERROR GET PROJECT:", err);
      res.status(500).json({ message: "Server Error", error: err.message });
    }
  },

  // ================= CREATE PROJECT =================
  async create(req, res) {
    try {
      const payload = req.body;
      const project = await ProjectService.create(payload);
      res.status(201).json(project);
    } catch (err) {
      console.error("❌ ERROR CREATE PROJECT:", err);
      res.status(500).json({ message: "Server Error" });
    }
  },

  // ================= UPDATE PROJECT =================
  async update(req, res) {
    try {
      const id = req.params.id;
      const payload = req.body;
      const project = await ProjectService.update(id, payload);
      res.json(project);
    } catch (err) {
      console.error("❌ ERROR UPDATE PROJECT:", err);
      res.status(500).json({ message: "Server Error" });
    }
  },

  // ================= DELETE PROJECT =================
  async remove(req, res) {
    try {
      const id = req.params.id;
      await ProjectService.remove(id);
      res.json({ success: true });
    } catch (err) {
      console.error("❌ ERROR REMOVE PROJECT:", err);
      res.status(500).json({ message: "Server Error" });
    }
  },

  // ================= ASSIGN USERS =================
  async assignUsers(req, res) {
    try {
      const id = req.params.id;
      const userIds = req.body.userIds ?? [];
      await ProjectService.assignUsers(id, userIds);
      res.json({ success: true });
    } catch (err) {
      console.error("❌ ERROR ASSIGN USERS:", err);
      res.status(500).json({ message: "Server Error" });
    }
  },

  // ================= PROJECT PROGRESS =================
  async progress(req, res) {
    try {
      const id = req.params.id;
      const result = await ProjectService.progress(id);
      res.json(result);
    } catch (err) {
      console.error("❌ ERROR PROGRESS:", err);
      res.status(500).json({ message: "Server Error" });
    }
  },

  // ================= GANTT CHART =================
  async gantt(req, res) {
    try {
      const id = req.params.id;
      const mode = req.query.mode || "daily";

      const project = await ProjectService.get(id);
      if (!project) return res.status(404).json({ message: "Not found" });

      const items = buildGantt(project.tasks || [], mode);
      res.json(items);
    } catch (err) {
      console.error("❌ ERROR GANTT:", err);
      res.status(500).json({ message: "Server Error" });
    }
  },

  // ================= CURVA S =================
  async curvas(req, res) {
    try {
      const id = req.params.id;
      const project = await ProjectService.get(id);
      if (!project) return res.status(404).json({ message: "Not found" });

      const from = req.query.from || project.start_date;
      const to = req.query.to || project.due_date;

      const data = buildCurvaS(project.tasks || [], from, to);
      res.json(data);
    } catch (err) {
      console.error("❌ ERROR CURVA S:", err);
      res.status(500).json({ message: "Server Error" });
    }
  }
};
