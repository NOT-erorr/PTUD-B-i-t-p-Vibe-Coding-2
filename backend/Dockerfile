FROM node:20

WORKDIR /app

# Install dependencies first (better caching)
COPY package.json ./
RUN npm install

# Prisma schema + source code
COPY prisma ./prisma
COPY src ./src

# Generate Prisma client
RUN npx prisma generate

EXPOSE 5000

# Sync schema + seed then start server
# Note: seed.js is written to be idempotent to avoid duplicating data.
CMD ["sh", "-c", "npx prisma db push --accept-data-loss && node prisma/seed.js && node src/server.js"]

