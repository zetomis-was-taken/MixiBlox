import pino from "pino";

export function createLogger(service: string): pino.Logger {
  const dev = process.env.NODE_ENV === "development";
  const isTest = process.env.NODE_ENV === "test";
  const level =
    process.env.LOG_LEVEL ?? (isTest ? "silent" : dev ? "debug" : "info");
  const axiomToken = process.env.AXIOM_TOKEN?.trim();
  const axiomDataset = process.env.AXIOM_DATASET?.trim();
  const axiomEdge = process.env.AXIOM_EDGE?.trim();

  const targets: pino.TransportTargetOptions[] = [];

  if (!isTest && axiomToken && axiomDataset) {
    targets.push({
      target: "@axiomhq/pino",
      level,
      options: {
        dataset: axiomDataset,
        token: axiomToken,
        ...(axiomEdge && { edge: axiomEdge }),
      },
    });
  }

  if (dev) {
    targets.push({
      target: "pino-pretty",
      level,
      options: {
        colorize: true,
        translateTime: "SYS:standard",
        ignore: "pid,hostname",
      },
    });
  } else if (targets.length > 0) {
    targets.push({
      target: "pino/file",
      level,
      options: { destination: 1 },
    });
  }

  return pino({
    level,
    base: {
      service,
      env: process.env.NODE_ENV ?? "production",
    },
    redact: [
      "req.headers.authorization",
      "headers.authorization",
      "authorization",
    ],
    ...(targets.length > 0 && {
      transport: { targets },
    }),
  });
}
