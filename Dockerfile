# ---------- Backend image (NestJS) : multi-stage ----------
# Stage 1: build the TypeScript code
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json nest-cli.json ./
COPY src ./src
RUN npm run build

# Stage 2: small runtime image (only production packages + compiled code)
FROM node:20-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
USER node
EXPOSE 3000
# Healthy = the server answers any HTTP request
HEALTHCHECK --interval=10s --timeout=3s --start-period=15s --retries=5 \
  CMD node -e "fetch('http://localhost:'+(process.env.PORT||3000)+'/api/products').then(()=>process.exit(0)).catch(()=>process.exit(1))"
CMD ["node", "dist/main.js"]
