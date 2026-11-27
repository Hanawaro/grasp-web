# ---------- Stage 1: build ----------
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json ./
# npm ci требует package-lock.json — он есть в репозитории
COPY package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---------- Stage 2: nginx ----------
FROM nginx:1.27-alpine AS runtime
COPY --from=build /app/dist /usr/share/nginx/html

# SPA fallback: любые пути без точки отдают index.html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/healthz >/dev/null || exit 1

# Управляем контейнером от непривилегированного пользователя
RUN chown -R nginx:nginx /usr/share/nginx/html
USER nginx