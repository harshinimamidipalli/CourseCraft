# Use Node.js LTS alpine image for a small footprint
FROM node:20-alpine

# Set the working directory
WORKDIR /usr/src/app

# Copy dependency definitions
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy all source files
COPY . .

# Expose backend service port
EXPOSE 5001

# Command to run the application
CMD ["npm", "start"]
