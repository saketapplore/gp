FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production

# Install production dependencies first so this layer is cached
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .

# The app writes uploads/temp files at runtime; make them writable for the non-root user.
# Mount a volume at /app/uploads in production so uploaded files survive container restarts.
RUN mkdir -p /app/uploads /app/temp && chown -R node:node /app
USER node

# Secrets (MONGO_URI, JWT_SECRET, SMTP_*, ...) are NOT baked in: pass them at runtime,
# e.g. docker run --env-file server.env ...
EXPOSE 4000
CMD ["node", "server.js"]
