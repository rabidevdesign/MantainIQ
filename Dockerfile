FROM node:20-alpine AS base
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
EXPOSE 5000

FROM base AS development
ENV NODE_ENV=development
CMD ["npm", "run", "backend:dev"]

FROM base AS production
ENV NODE_ENV=production
RUN npm run backend:build
RUN npm prune --omit=dev
CMD ["npm", "run", "backend:start"]
