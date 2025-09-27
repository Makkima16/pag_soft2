# DashRoute Project

This project contains the backend services and the frontend for the DashRoute application. This guide explains how to set up and run the project locally for development using Docker Compose.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Project Information](#project-information)
- [Setup](#setup)
  - [Clone Repository](#clone-repository)
  - [Environment Variables (Local Development)](#environment-variables-local-development)
- [Running Locally for Development](#running-locally-for-development)
- [Stopping Local Development Services](#stopping-local-development-services)
- [Services](#services)

## Prerequisites

Ensure you have the following components installed on your system:

- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/install/) (Usually included with Docker Desktop)

## Project Information:

[Project Assets](https://drive.google.com/drive/folders/1B03cbqWyiEHKzOKSzqT9hm2wBKYVrHb4?usp=sharing)

## Setup

### Clone Repository

```bash
git clone https://github.com/disto-stack/dashroute.git
cd dashroute
```

### Environment Variables (Local Development)

For local development, the project uses an environment file (typically `.env` or `.env.development`) to manage sensitive or environment-specific variables. Create a `.env` file in the project root with the necessary development variables:

```properties
# .env
NODE_ENV=development
AUTH_MONGO_URI=mongodb+srv://dev_user:dev_pass@... # Your development DB URI (e.g., local Docker MongoDB or Atlas sandbox)
# Other necessary variables for local development...
```

_(Alternatively, you can name this file `.env.development`)_

**Important:** Make sure to add `.env` (or `.env.development`) to your `.gitignore`.

```gitignore
# .gitignore
.env
.env.*
!.env.example # If you have an example file, don't ignore it
```

## Running Locally for Development

This command starts all services defined in `docker-compose.yml`. It loads variables from the `.env` file by default and uses the development settings configured within the compose file (ports, volumes, command). Logs will be displayed in the terminal.

Use the following command from the project root:

```bash
# This command uses the base docker-compose.yml and loads variables from .env by default
docker-compose up --build
```

_(Note: The `--build` flag rebuilds images if the Dockerfile or its context has changed. Include it the first time or after modifying Dockerfiles/dependencies)._

_(If you named your environment file `.env.development` instead of `.env`, use the `--env-file` flag):_

```bash
# Example if using .env.development
# docker-compose --env-file .env.development up --build
```

## Stopping Local Development Services

To stop the containers and remove the networks created by Docker Compose:

- **If running in foreground:** Press `Ctrl+C` in the terminal where `docker-compose up` is running. Then, to clean up, run:

  ```bash
  docker-compose down
  ```

- **If you started with `-d` (detached mode):**

  ```bash
  docker-compose down
  ```

  _(If you used `--env-file .env.development` to start, you might need it for `down` as well if network/volume names depend on it, though often not necessary just for `down`)._

## Services

When running locally, the following services (if defined and configured for development in `docker-compose.yml`) should be available:

- **`authentication`**: Authentication service (Backend - NestJS). Accessible at `http://localhost:3000` (or the host port mapped in `docker-compose.yml`).
- **`inventory`**: Inventory service (Backend - NestJS). Accessible at `http://localhost:3002` (or the host port mapped in `docker-compose.yml`).
- **`dashboard`**: (Placeholder) Frontend service. Accessible at the host port mapped in `docker-compose.yml` (e.g., `http://localhost:8080`).
