# Use official Node.js LTS Alpine image (small footprint)
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files and install production deps only
COPY package*.json ./
RUN npm ci --omit=dev

# Copy application source
COPY . .

# Expose the API port
EXPOSE 5000

# Set production environment
ENV NODE_ENV=production

# Start the server
CMD ["node", "server.js"]
