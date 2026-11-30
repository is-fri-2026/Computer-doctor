
# Use Node.js 22
FROM node:22-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy backend source code
COPY . .

# Build TypeScript
RUN npx tsc

# Expose backend port
EXPOSE 3000

# Start backend
CMD ["node", "dist/server.js"]
