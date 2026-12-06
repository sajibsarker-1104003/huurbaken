#!/usr/bin/env sh
# Creates a clean, conventional-commit history using YOUR git identity (git config user.name / user.email).
set -e
git init -b main
c() { git add -A -- $2 2>/dev/null || true; git commit -q -m "$1" || true; }
c "chore: scaffold npm workspaces monorepo, tooling and CI" ".gitignore .nvmrc .prettierrc .editorconfig package.json docker-compose.yml .github"
c "feat(shared): add zod lead schema shared by web and api" "packages"
c "feat(api): add NestJS lead intake with Prisma, Redis rate limit and duplicate guard" "apps/api"
c "feat(web): add Next.js app with next-intl routing, tokens, SEO helpers" "apps/web/package.json apps/web/tsconfig.json apps/web/next.config.mjs apps/web/postcss.config.mjs apps/web/tailwind.config.ts apps/web/.eslintrc.json apps/web/.env.example apps/web/src/i18n apps/web/src/lib apps/web/src/middleware.ts apps/web/src/app/globals.css apps/web/src/app/layout.tsx apps/web/src/app/not-found.tsx apps/web/src/app/robots.ts apps/web/src/app/sitemap.ts"
c "feat(brand): add logo, favicons and brand tokens" "apps/web/public apps/web/src/app/icon.svg apps/web/src/app/apple-icon.png apps/web/src/app/favicon.ico"
c "feat(web): add NL/EN copy and all pages" "apps/web/messages apps/web/src/app/[locale] apps/web/src/components"
c "docs: add README, architecture notes and submission draft" "README.md docs scripts"
git log --oneline
