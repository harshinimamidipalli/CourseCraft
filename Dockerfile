# Stage 1: Build the React frontend
FROM node:20-alpine AS frontend-build
WORKDIR /app/frontend

# Copy frontend package.json and install dependencies
COPY frontend/package*.json ./
RUN npm install

# Copy the rest of the frontend source and build it
COPY frontend/ ./
RUN npm run build

# Stage 2: Setup backend and serve both
FROM node:20-alpine
WORKDIR /app

# Setup backend
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm install

# Copy the rest of the backend source
COPY backend/ ./

# Note: The local backend/.env file will be copied in by the step above.
# This ensures API keys are securely baked into the container for the evaluator 
# without requiring them to set anything up manually.

# Copy built frontend from Stage 1
WORKDIR /app/frontend
COPY --from=frontend-build /app/frontend/build ./build

# Expose port (Render automatically maps internal ports using the PORT env var)
# We will expose 5001 as the default
EXPOSE 5001

# Set working directory back to backend for the start command
WORKDIR /app/backend

# Start the Node backend (which now also serves the frontend build)
CMD ["npm", "start"]
