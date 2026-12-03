FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
RUN npm ci
COPY apps/api apps/api
RUN npm exec -w @subtrack/api prisma generate
RUN npm run build -w @subtrack/api

FROM node:22-alpine
WORKDIR /app
RUN apk add --no-cache openssl
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/api ./apps/api
EXPOSE 4000
WORKDIR /app/apps/api
CMD ["sh", "-c", "../../node_modules/.bin/prisma db push --skip-generate && node dist/index.js"]
