FROM node:18-alpine
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy app source code
COPY . .

# Copy environment file for Docker
COPY .env.docker .env

# Create necessary directories
RUN mkdir -p data backups

# Set environment
ENV NODE_ENV=production

# Run the application
CMD ["node", "main.js"]
