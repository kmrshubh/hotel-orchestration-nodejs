# 🏨 Hotel Offer Orchestrator

## Overview

This project is a resilient microservice designed to aggregate overlapping hotel offers from two mock suppliers, deduplicate listings, select the best price, and implement price range filtering. The system relies on **Temporal.io** for reliable workflow orchestration and **Redis** for efficient caching.

### Technology Stack

  * **Backend:** Node.js (TypeScript), Express
  * **Orchestration:** Temporal.io
  * **Caching:** Redis
  * **Containerization:** Docker, Docker Compose

-----

## 🚀 Local Development Setup

To run the full system, you must have the Temporal Server running on your host machine to allow the Dockerized application to connect back to it via the special `host.docker.internal` address.

### Prerequisites

1.  **Temporal CLI:** Install the Temporal CLI and ensure it's added to your system's PATH.
      * **Installation Link (Windows x64):** `https://temporal.download/cli/archive/latest?platform=windows&arch=amd64`
      * **Start Server:** Run this command in a dedicated terminal to launch the local Temporal cluster (Server and Web UI):
        ```bash
        temporal server start-dev
        ```
2.  **Docker and Docker Compose** installed and running.

### Application Commands

Run these commands from the project root directory:

1.  **Build and Start the Application Stack:**
    This command builds your application image and starts the **API Server, Worker, and Redis containers**.

    ```bash
    docker compose up --build
    ```

2.  **Stop the Stack (when finished):**

    ```bash
    docker compose down
    ```

-----

## 🧪 Testing and Verification

The API is accessible at `http://localhost:3000`. 

Use Postman Json file to import OR these `curl` commands to validate the system's core functionality.

### 1\. Execute Orchestration (Core Workflow & Caching)

This command triggers the full **Temporal Workflow**. It asynchronously fetches data from the mock suppliers, calculates the best price for each unique hotel, and **saves the resulting de-duplicated list to Redis**.

```bash
curl -X GET "http://localhost:3000/api/hotels?city=delhi"
```

### 2\. Verify Price Filtering (Redis Lookup)

This test confirms that the API server can successfully retrieve the cached data from Redis and apply the requested price filter.

```bash
# Filters the cached list to show hotels priced between 5000 and 6000
curl -X GET 'http://localhost:3000/api/hotels?city=delhi&minPrice=5000&maxPrice=6000'
```

### 3\. Health Check (System Status)

Confirms that all dependencies (Redis, API, and mock suppliers) are running.

```bash
curl -X GET "http://localhost:3000/health"
```