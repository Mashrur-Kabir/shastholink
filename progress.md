# Progress

Last updated: 2026-12-24

## Current position

Phase 0, step 6: git hooks (branch chore/git-hooks). Next: docker-compose.yml (Postgres, Redis, Mailpit, ClamAV), then the NestJS and Next.js apps.

## Completed

- Prerequisites checked and tooling updated (Node, pnpm, Docker, Git)
- Local git repo initialised (main), .gitignore added
- GitHub remote, staging branch, branch ruleset (PR required, no force push or deletion)
- Workspace scaffold: folders, pnpm-workspace.yaml, root dev tools
- Git hooks: husky pre-commit (lint-staged with prettier), commit-msg (commitlint conventional)

## Decisions and changes from the spec

- Stay on Node 24.x (Maintenance LTS); pin in .nvmrc, Docker and CI. Revisit Node 26 after checking argon2 and sharp prebuilds.
- pnpm 12: minimumReleaseAge to be set to 20160 minutes (14 days); strictDepBuilds is on by default; settings live in pnpm-workspace.yaml, not .npmrc.
- Prisma: always pin prisma@7 and @prisma/client@7; use "pnpm exec prisma", never an unpinned dlx.
- NestJS 12 add-ons (nestjs-zod, throttler, bullmq, nestjs-pino, sentry, swagger) need peer checks before install.
- Next.js 16: install at or above the 15 Dec 2026 security patch.
- Render free has no background workers, so APP_ROLE=all is used on hosting.
- TypeScript pinned to 6.0.3: npm latest is 7.x, but typescript-eslint 8.77.0 supports only below 6.1. Revisit when it supports 7.

## Open issues

- Old Node 24.11.0 still installed (remove later: nvm uninstall 24.11.0, admin shell)
- Test Vercel rewrite to a sleeping Render service at first staging deploy
- Spec section 19 legal references unverified
- Free-tier limits to verify at setup: Redis Cloud, Supabase, Brevo, Groq, Gemini, SSLCommerz

##
