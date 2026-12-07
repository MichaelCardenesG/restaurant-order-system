# ---- Build ----
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# Railway pasa esta variable al build porque esta declarada como ARG
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# ---- Serve ----
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
ENV PORT=80
# Solo sustituir PORT (no las variables propias de nginx como $uri)
ENV NGINX_ENVSUBST_FILTER=PORT
EXPOSE 80
