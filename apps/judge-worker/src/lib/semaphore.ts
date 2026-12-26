import { DEFAULT_MAX_CONCURRENCY, DEFAULT_MAX_QUEUE } from "./constants.js";

function parseIntEnv(
  value: string | undefined,
  fallback: number,
  min: number,
): number {
  const n = Number(value);
  return Number.isInteger(n) && n >= min ? n : fallback;
}

export class QueueFullError extends Error {
  constructor(message = "Judge worker queue is full") {
    super(message);
    this.name = "QueueFullError";
  }
}

export class BoundedSemaphore {
  private active = 0;
  private readonly queue: Array<() => void> = [];

  constructor(
    private readonly maxConcurrency: number,
    private readonly maxQueue: number,
  ) {}

  private acquire(): Promise<void> {
    if (this.active < this.maxConcurrency) {
      this.active++;
      return Promise.resolve();
    }

    if (this.queue.length >= this.maxQueue) {
      return Promise.reject(new QueueFullError());
    }

    return new Promise((resolve) => {
      this.queue.push(resolve);
    });
  }

  private release(): void {
    const next = this.queue.shift();
    if (next) {
      next();
    } else {
      this.active--;
    }
  }

  async run<T>(fn: () => Promise<T>): Promise<T> {
    await this.acquire();
    try {
      return await fn();
    } finally {
      this.release();
    }
  }
}

export const gradeSemaphore = new BoundedSemaphore(
  parseIntEnv(process.env.MAX_CONCURRENCY, DEFAULT_MAX_CONCURRENCY, 1),
  parseIntEnv(process.env.MAX_QUEUE, DEFAULT_MAX_QUEUE, 0),
);
