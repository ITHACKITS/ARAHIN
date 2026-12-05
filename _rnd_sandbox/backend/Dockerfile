FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY tsconfig.json tsconfig.build.json ./
COPY src ./src
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine AS runtime
RUN addgroup -g 1001 -S arahin && adduser -S arahin -u 1001 -G arahin && \
    mkdir -p /data/uploads && chown -R arahin:arahin /data/uploads
WORKDIR /app
COPY --from=build --chown=arahin:arahin /app/package*.json ./
COPY --from=build --chown=arahin:arahin /app/node_modules ./node_modules
COPY --from=build --chown=arahin:arahin /app/dist ./dist
COPY --chown=arahin:arahin src/db/migrate.sql ./dist/db/migrate.sql
USER 1001
EXPOSE 8088
CMD ["node", "dist/index.js"]
