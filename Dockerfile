FROM node:22-alpine

WORKDIR /app

# Copy dependency manifests
COPY package.json ./
COPY server/package.json ./server/
COPY client/package.json ./client/

# Install dependencies for both server and client
RUN npm --prefix server install
RUN npm --prefix client install

# Copy source code
COPY . .

# Build the frontend client production assets
RUN npm --prefix client run build

# Default environment configuration
ENV PORT=5000
ENV NODE_ENV=production

# Expose ports 5000 and 3000
EXPOSE 5000
EXPOSE 3000

# Start the unified backend & static asset server
CMD ["node", "server/server.js"]
