# syntax=docker/dockerfile:1
# Build from the repo root: docker build -f infra/docker/api.Dockerfile -t shastholink-api .

FROM node:24.24.0-bookworm-slim AS base
ENV HUSKY=0 CI=true
RUN npm install -g pnpm@12.30.1
WORKDIR /repo

# Workspace manifests (all projects must be present so the lockfile matches).
FROM base AS manifests
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/contracts/package.json packages/contracts/

# Full install (with dev tools), compile contracts, then the API.
FROM manifests AS build
# prisma generate runs in the api postinstall, so the schema must exist before the install.
COPY apps/api/prisma apps/api/prisma
COPY apps/api/prisma.config.ts apps/api/
RUN pnpm install --frozen-lockfile --filter @shastholink/api...
COPY packages/contracts packages/contracts
RUN pnpm --filter @shastholink/contracts build
COPY apps/api apps/api
RUN pnpm --filter @shastholink/api build

# Production dependencies only. Scripts are skipped: the generated Prisma client is already in dist.
FROM manifests AS prod-deps
RUN pnpm install --frozen-lockfile --prod --ignore-scripts --filter @shastholink/api...

FROM node:24.24.0-bookworm-slim AS runtime
ENV NODE_ENV=production
WORKDIR /repo/apps/api
COPY --from=prod-deps --chown=node:node /repo/node_modules /repo/node_modules
COPY --from=prod-deps --chown=node:node /repo/apps/api/node_modules ./node_modules
COPY --from=prod-deps --chown=node:node /repo/packages/contracts/node_modules /repo/packages/contracts/node_modules
COPY --from=build --chown=node:node /repo/packages/contracts/package.json /repo/packages/contracts/package.json
COPY --from=build --chown=node:node /repo/packages/contracts/dist /repo/packages/contracts/dist
COPY --from=build --chown=node:node /repo/apps/api/dist ./dist
COPY --chown=node:node apps/api/package.json ./package.json
USER node
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:'+(process.env.PORT||4000)+'/health/live').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node", "dist/main.js"]
