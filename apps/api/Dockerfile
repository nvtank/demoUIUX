FROM node:22-alpine AS build
RUN apk add --no-cache openssl
WORKDIR /service
COPY apps/api/prisma ./prisma
COPY apps/api/package*.json ./
RUN npm install --include=dev
COPY apps/api/tsconfig.json .
COPY apps/api/src ./src
RUN npm run build && npm prune --omit=dev
FROM node:22-alpine
RUN apk add --no-cache openssl
WORKDIR /service
COPY --from=build /service ./
COPY database /database
USER node
EXPOSE 4000
CMD ["sh","-ec","node dist/setup.js; if [ \"$DEMO_MODE\" = true ]; then node dist/setup.js --seed; fi; exec node dist/server.js"]