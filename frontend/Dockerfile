# ---- Build stage: compile the Angular app ----
FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---- Runtime stage: Nginx running as a non-root user ----
FROM nginxinc/nginx-unprivileged:stable-alpine

# Backend address used by the /api reverse proxy (overridable at runtime)
ENV BACKEND_URL=http://backend:8080

COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist/frontend/browser /usr/share/nginx/html

EXPOSE 8080
