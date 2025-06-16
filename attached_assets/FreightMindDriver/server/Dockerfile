FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm ci --only=production

# Copy source code
COPY . .

# Create directories for file storage
RUN mkdir -p uploads generated-documents logs

# Expose port
EXPOSE 80

# Start the application
CMD ["npm", "run", "start"]