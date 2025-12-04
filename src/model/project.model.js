const db = require("./db");
module.exports = {
  async findAll() {
    const [rows] = await db.query("SELECT * FROM projects ORDER BY id DESC");
    return rows;
  },
  async findById(id) {
    const [rows] = await db.query("SELECT * FROM projects WHERE id=?", [id]);
    return rows[0];
  },
  async create(data) {
    const {
      name,
      deskripsi,
      priority,
      start_date,
      due_date,
      status,
      gantchart_type,
      curva_s,
    } = data;
    const [result] = await db.query(
      `INSERT INTO projects (name, deskripsi, priority, start_date, due_date, 
status, gantchart_type, curva_s) VALUES (?,?,?,?,?,?,?,?)`,
      [
        name,
        deskripsi,
        priority,
        start_date,
        due_date,
        status || "todo",
        gantchart_type || "monthly",
        curva_s ? 1 : 0,
      ]
    );
    return { id: result.insertId, ...data };
  },
  async update(id, data) {
    const keys = Object.keys(data);
    const values = keys.map((k) => data[k]);
    const set = keys.map((k) => `\`${k}\`=?`).join(",");
    const sql = `UPDATE projects SET ${set} WHERE id = ?`;
    await db.query(sql, [...values, id]);
    return this.findById(id);
  },
  async remove(id) {
    await db.query("DELETE FROM projects WHERE id=?", [id]);
    return true;
  },
};
