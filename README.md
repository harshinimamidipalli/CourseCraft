# CourseCraft - Docker Deployment Guide

CourseCraft is fully containerized and the production-ready Docker images are hosted on Docker Hub. Your college instructors or evaluators can run the entire application using the single-command **Docker Compose** method.

---

## 🚀 How to Run the Project (For Instructors / Evaluators)

### Prerequisites
Make sure you have **Docker** and **Docker Compose** installed:
* [Download Docker Desktop](https://www.docker.com/products/docker-desktop/) (includes Docker Compose)

---

### Step 1: Obtain the `docker-compose.yml` File
To run the project, create a new folder and download or save the following `docker-compose.yml` file inside it:

```yaml
version: '3.8'

services:
  backend:
    image: bkrakshita54/coursecraft-backend:latest
    container_name: coursecraft-backend
    ports:
      - "5001:5001"
    env_file:
      - .env
    environment:
      - PORT=5001

  frontend:
    image: bkrakshita54/coursecraft-frontend:latest
    container_name: coursecraft-frontend
    ports:
      - "3000:80"
    depends_on:
      - backend
```
> **Note:** If your Docker Hub username is different from `bkrakshita54`, please replace `bkrakshita54` in the `image:` fields with your actual Docker Hub username.

---

### Step 2: Configure Environment Variables
Create a file named `.env` in the same directory as the `docker-compose.yml` file and populate it with the required keys:

```env
DATABASE_URL=your_supabase_postgresql_url
PORT=5001
SUPABASE_KEY=your_supabase_anon_key
SUPABASE_URL=your_supabase_project_url
GEMINI_API_KEY=your_google_gemini_api_key
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

---

### Step 3: Run the Application
Open your terminal in the directory where the `docker-compose.yml` is located and run:

```bash
docker compose up
```

Docker will automatically pull the backend and frontend images from Docker Hub, initialize the networking, and launch both services.

---

### Step 4: Access CourseCraft
Once the containers are running:
* **Frontend Web App**: Access at [http://localhost:3000](http://localhost:3000)
* **Backend Health Check**: Access at [http://localhost:5001](http://localhost:5001) (should show `Backend is running 🚀`)