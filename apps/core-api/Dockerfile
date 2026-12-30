# syntax=docker/dockerfile:1

FROM node:22-slim AS pnpm-base
WORKDIR /app
RUN npm install -g pnpm@12.26.0

FROM pnpm-base AS builder
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/logger/package.json ./packages/logger/
COPY packages/lua-runtime/package.json ./packages/lua-runtime/
COPY packages/ratelimit/package.json ./packages/ratelimit/
COPY packages/redis/package.json ./packages/redis/
COPY packages/shared/package.json ./packages/shared/
COPY apps/judge-worker/package.json ./apps/judge-worker/
COPY apps/core-api/package.json ./apps/core-api/
COPY apps/web/package.json ./apps/web/

RUN pnpm install --frozen-lockfile --filter @mixiblox/core-api... --filter "{.}"

COPY packages/logger/tsconfig.json packages/logger/tsconfig.build.json ./packages/logger/
COPY packages/logger/src ./packages/logger/src
COPY packages/ratelimit/tsconfig.json packages/ratelimit/tsconfig.build.json ./packages/ratelimit/
COPY packages/ratelimit/src ./packages/ratelimit/src
COPY packages/redis/tsconfig.json packages/redis/tsconfig.build.json ./packages/redis/
COPY packages/redis/src ./packages/redis/src
COPY packages/shared/tsconfig.json packages/shared/tsconfig.build.json ./packages/shared/
COPY packages/shared/src ./packages/shared/src
COPY apps/core-api/tsconfig.json apps/core-api/tsconfig.build.json ./apps/core-api/
COPY apps/core-api/src ./apps/core-api/src

RUN pnpm --filter @mixiblox/core-api... build

FROM pnpm-base AS prod-deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/logger/package.json ./packages/logger/
COPY packages/lua-runtime/package.json ./packages/lua-runtime/
COPY packages/ratelimit/package.json ./packages/ratelimit/
COPY packages/redis/package.json ./packages/redis/
COPY packages/shared/package.json ./packages/shared/
COPY apps/judge-worker/package.json ./apps/judge-worker/
COPY apps/core-api/package.json ./apps/core-api/
COPY apps/web/package.json ./apps/web/

RUN pnpm install --prod --frozen-lockfile --ignore-scripts --filter @mixiblox/core-api...

FROM node:22-slim AS runner
ENV NODE_ENV=production
WORKDIR /app

COPY --from=prod-deps /app/node_modules ./node_modules

COPY --from=prod-deps /app/packages/logger/package.json ./packages/logger/
COPY --from=prod-deps /app/packages/logger/node_modules ./packages/logger/node_modules
COPY --from=builder /app/packages/logger/dist ./packages/logger/dist

COPY --from=prod-deps /app/packages/ratelimit/package.json ./packages/ratelimit/
COPY --from=prod-deps /app/packages/ratelimit/node_modules ./packages/ratelimit/node_modules
COPY --from=builder /app/packages/ratelimit/dist ./packages/ratelimit/dist

COPY --from=prod-deps /app/packages/redis/package.json ./packages/redis/
COPY --from=prod-deps /app/packages/redis/node_modules ./packages/redis/node_modules
COPY --from=builder /app/packages/redis/dist ./packages/redis/dist

COPY --from=prod-deps /app/packages/shared/package.json ./packages/shared/
COPY --from=prod-deps /app/packages/shared/node_modules ./packages/shared/node_modules
COPY --from=builder /app/packages/shared/dist ./packages/shared/dist

COPY --from=prod-deps /app/apps/core-api/package.json ./apps/core-api/
COPY --from=prod-deps /app/apps/core-api/node_modules ./apps/core-api/node_modules
COPY --from=builder /app/apps/core-api/dist ./apps/core-api/dist

WORKDIR /app/apps/core-api
USER node
EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["node", "-e", "fetch(`http://127.0.0.1:${process.env.PORT || 4000}/health`).then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]

CMD ["node", "dist/index.js"]
