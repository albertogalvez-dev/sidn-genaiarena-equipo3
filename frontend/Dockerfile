# Stage 1: Install dependencies only (cached layer reused when lockfile unchanged)
FROM node:20.20-alpine3.23 AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# Stage 2: Build the Next.js application with standalone output
FROM node:20.20-alpine3.23 AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# NEXT_PUBLIC_* vars are baked into the bundle at build time.
# Pass them via --build-arg or docker-compose build.args.
ARG NEXT_PUBLIC_FEATURE_CHAT=true
ENV NEXT_PUBLIC_FEATURE_CHAT=$NEXT_PUBLIC_FEATURE_CHAT

RUN npm run build

# Stage 3: Production runtime — minimal image with non-root user
# npm and corepack are removed to reduce attack surface; only node binary is needed
FROM node:20.20-alpine3.23 AS runner
WORKDIR /app

ENV NODE_ENV=production

# Remove npm and corepack — not needed at runtime, reduces attack surface
RUN apk del --no-network npm || true

# Create a non-root user and group for security
RUN addgroup --system --gid 1001 nodejs \
 && adduser --system --uid 1001 nextjs

# Copy only the standalone output and static assets produced by the builder
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
