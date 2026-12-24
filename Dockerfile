FROM node:24-alpine AS builder

# Creating a folder and mark it as working directory
WORKDIR /app

# Copy the project files
COPY . .

# Run clean install
RUN npm ci

# Build the react app
RUN npm run build

# Get Nginx image
FROM nginx

# Move the config file from the root of the project to the nginx folder (from the initial build stage)
COPY nginx.conf /etc/nginx/nginx.conf

# Move the dist content from the previous stage to the nginx html folder
COPY --from=builder /app/dist/ /usr/share/nginx/html/

# Run nginx. that will be done directly when you run the container
CMD ["nginx"]
