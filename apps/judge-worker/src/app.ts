import { Hono } from "hono";
import { gradeRoute } from "./routes/grade.js";
import { healthRoute } from "./routes/health.js";

export const app = new Hono();

app.route("/health", healthRoute);
app.route("/grade", gradeRoute);
