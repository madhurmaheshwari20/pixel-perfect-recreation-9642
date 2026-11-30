# ---------- Stage 1: build the static app with Node 20 ----------
FROM node:20-alpine AS build
WORKDIR /app

# The lockfile is bun's; install bun through npm so the exact locked versions are used.
RUN npm install -g bun@1.4.4

COPY package.json bun.lock bunfig.toml ./
RUN bun install --frozen-lockfile

COPY . .
# No .env and no API keys are needed: AI keys are pasted in the app's Settings at runtime.
RUN bun run build \
  && test -f dist/client/index.html \
  && test -f dist/client/guardian/index.html \
  && test -f dist/client/settings/index.html

# ---------- Stage 2: serve the static files with nginx ----------
FROM nginx:1.27-alpine
RUN rm -rf /usr/share/nginx/html/*
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/client /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
