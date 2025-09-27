# Dockerfile for geolocation service

# ---- Base Node ----
FROM node:20-alpine AS base
WORKDIR /usr/src/app
COPY package*.json ./
# Install app dependencies
RUN npm ci

# ---- Dependencies ----
FROM base AS dependencies
# Copy source code
COPY . .

# ---- Build ----
# Build the application
FROM dependencies AS build
RUN npm run build

# ---- Release ----
FROM node:20-alpine AS release
WORKDIR /usr/src/app
# Copy package.json and package-lock.json (if available)
COPY --from=build /usr/src/app/package*.json ./

# Install only production dependencies
RUN npm ci --only=production

# Copy the built application from the build stage
COPY --from=build /usr/src/app/dist ./dist

# Expose the port the app runs on
EXPOSE 3008

# Define the command to run the application
CMD ["node", "dist/main"]

