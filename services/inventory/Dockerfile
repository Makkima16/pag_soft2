# --- Stage 1: Build Dependencies ---
FROM node:22-alpine AS deps

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install --only=production --ignore-scripts --prefer-offline

# --- Stage 2: Build Application ---
FROM node:22-alpine AS builder

WORKDIR /usr/src/app

COPY --from=deps /usr/src/app/node_modules ./node_modules

COPY . .

RUN npm install --ignore-scripts --prefer-offline

RUN npm run build

# --- Stage 3: Production Image ---
FROM node:22-alpine AS production

ENV NODE_ENV=production

ENV PORT=3002

WORKDIR /usr/src/app

COPY --from=builder /usr/src/app/node_modules ./node_modules
COPY --from=builder /usr/src/app/dist ./dist
COPY --from=builder /usr/src/app/package.json ./package.json

EXPOSE ${PORT}

CMD ["node", "dist/main"]