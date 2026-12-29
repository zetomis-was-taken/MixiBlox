# syntax=docker/dockerfile:1

FROM node:22-slim AS pnpm-base
WORKDIR /app
RUN npm install -g pnpm@12.26.0

FROM pnpm-base AS builder
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/lua-runtime/package.json ./packages/lua-runtime/
COPY packages/shared/package.json ./packages/shared/
COPY apps/judge-worker/package.json ./apps/judge-worker/
COPY apps/core-api/package.json ./apps/core-api/
COPY apps/web/package.json ./apps/web/

RUN pnpm install --frozen-lockfile --filter @mixiblox/judge-worker... --filter "{.}"

COPY packages/lua-runtime/tsconfig.json packages/lua-runtime/tsconfig.build.json ./packages/lua-runtime/
COPY packages/lua-runtime/src ./packages/lua-runtime/src
COPY packages/shared/tsconfig.json packages/shared/tsconfig.build.json ./packages/shared/
COPY packages/shared/src ./packages/shared/src
COPY apps/judge-worker/tsconfig.json apps/judge-worker/tsconfig.build.json ./apps/judge-worker/
COPY apps/judge-worker/src ./apps/judge-worker/src

RUN pnpm --filter @mixiblox/judge-worker... build

FROM pnpm-base AS prod-deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/lua-runtime/package.json ./packages/lua-runtime/
COPY packages/shared/package.json ./packages/shared/
COPY apps/judge-worker/package.json ./apps/judge-worker/
COPY apps/core-api/package.json ./apps/core-api/
COPY apps/web/package.json ./apps/web/

RUN pnpm install --prod --frozen-lockfile --ignore-scripts --filter @mixiblox/judge-worker...

FROM node:22-slim AS runner
ENV NODE_ENV=production
WORKDIR /app

COPY --from=prod-deps /app/node_modules ./node_modules

COPY --from=prod-deps /app/packages/lua-runtime/package.json ./packages/lua-runtime/
COPY --from=prod-deps /app/packages/lua-runtime/node_modules ./packages/lua-runtime/node_modules
COPY --from=builder /app/packages/lua-runtime/dist ./packages/lua-runtime/dist

COPY --from=prod-deps /app/packages/shared/package.json ./packages/shared/
COPY --from=prod-deps /app/packages/shared/node_modules ./packages/shared/node_modules
COPY --from=builder /app/packages/shared/dist ./packages/shared/dist

COPY --from=prod-deps /app/apps/judge-worker/package.json ./apps/judge-worker/
COPY --from=prod-deps /app/apps/judge-worker/node_modules ./apps/judge-worker/node_modules
COPY --from=builder /app/apps/judge-worker/dist ./apps/judge-worker/dist

WORKDIR /app/apps/judge-worker
USER node
EXPOSE 4001

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["node", "-e", "fetch(`http://127.0.0.1:${process.env.PORT || 4001}/health/live`).then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]

CMD ["node", "dist/index.js"]
