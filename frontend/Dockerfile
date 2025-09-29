# Build stage
FROM node:20 AS build

# Set working directory
WORKDIR /app

# Copy dependency files and install
COPY package*.json ./
RUN npm ci

# Copy all source code (including .env for build-time substitution)
COPY . .

# Debug: check jsconfig.json/tsconfig.json exists
RUN ls -la

# Build React app (REACT_APP_* envs will be embedded here)
RUN npm run build

# Run stage
FROM nginx:alpine

# Copy Nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built files
COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
