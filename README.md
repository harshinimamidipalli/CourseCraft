# CourseCraft - College Evaluation Guide

CourseCraft is fully containerized and hosted on Docker Hub. All necessary environment variables (API keys) have been securely bundled inside the image for evaluation purposes. **No source code download, external installations, or manual `.env` setups are required.**

---

## Repository Layout

The source repository is organized into the following top-level components:

- `backend/` — Node.js backend application, including its server entry point and backend scripts.
- `frontend/` — React frontend application and its web-server configuration.
- `Dockerfile` — Root Docker build that packages the frontend build and backend into one image.
- `docker-compose.yml` — Docker Compose configuration for running the backend and frontend as separate services from the source repository.

---

## 🚀 How to Run the Project (For Evaluators)

### Prerequisites
Make sure you have **Docker** installed:
* [Download Docker Desktop](https://www.docker.com/products/docker-desktop/)

---

### Step 1: Run the Application
You do not need to download the code to run this project. Simply open your terminal and run this single command to pull and start the application directly from Docker Hub:

```bash
docker run -p 3000:3000 -p 5001:5001 bkrakshita/coursecraft
```

*Note: This command starts both the backend server and the frontend static file server simultaneously.*

---

### Step 2: Access CourseCraft
Once the container is running and the terminal shows it has started:
1. Open your web browser (Chrome, Edge, Safari, etc.).
2. Go to **[http://localhost:3000](http://localhost:3000)** to view and interact with the CourseCraft web application.
3. (Optional) You can verify the backend API is running by visiting **[http://localhost:5001](http://localhost:5001)**.

You can now fully explore the CourseCraft platform!
