# --- Stage 1: Build Dependencies ---
FROM node:22-alpine AS deps

WORKDIR /usr/src/app

COPY package*.json ./

# Install ALL dependencies needed for the build phase and runtime,
# but prune devDependencies later for the production image.
RUN npm install --prefer-offline

# --- Stage 2: Build Application ---
FROM node:22-alpine AS builder

WORKDIR /usr/src/app

# Copy all dependencies (including devDependencies needed for build)
COPY --from=deps /usr/src/app/node_modules ./node_modules
COPY --from=deps /usr/src/app/package*.json ./

# Copy the rest of the application source code
COPY . .

RUN npm run build

# After build, prune devDependencies for a smaller production image
RUN npm prune --production

# --- Stage 3: Production Image ---
FROM node:22-alpine AS production

ENV NODE_ENV=production
ARG ORDERS_PORT=3004
ENV PORT=${ORDERS_PORT}

WORKDIR /usr/src/app

# Copy only production node_modules from the builder stage
COPY --from=builder /usr/src/app/node_modules ./node_modules
COPY --from=builder /usr/src/app/dist ./dist
COPY --from=builder /usr/src/app/package.json ./package.json
# If you have a package-lock.json and want to include it for consistency:
# COPY --from=builder /usr/src/app/package-lock.json ./package-lock.json

EXPOSE ${PORT}

CMD ["node", "dist/main"]