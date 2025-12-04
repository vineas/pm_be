require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const projectRoutes = require("./routes/project.route");
const taskRoutes = require("./routes/task.route");
const app = express();
app.use(cors());
app.use(bodyParser.json());

app.use("/projects", projectRoutes);
app.use("/projects/:projectId/tasks", taskRoutes);
app.get("/", (req, res) => res.send("PMS API Running"));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Server running on", PORT));
