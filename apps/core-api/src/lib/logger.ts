import pino from "pino";
import { isDevelopment } from "./env.js";

const dev = isDevelopment();
const isTest = process.env.NODE_ENV === "test";

export const logger = pino({
  level: process.env.LOG_LEVEL ?? (isTest ? "silent" : dev ? "debug" : "info"),
  base: {
    service: "core-api",
    env: process.env.NODE_ENV ?? "production",
  },
  redact: [
    "req.headers.authorization",
    "headers.authorization",
    "authorization",
  ],
  ...(dev && {
    transport: {
      target: "pino-pretty",
      options: {
        colorize: true,
        translateTime: "SYS:standard",
        ignore: "pid,hostname",
      },
    },
  }),
});
