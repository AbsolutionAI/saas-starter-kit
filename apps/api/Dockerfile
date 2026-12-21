FROM node:20-alpine
# Prisma's query engine needs OpenSSL on Alpine.
RUN apk add --no-cache openssl
WORKDIR /app
COPY package.json ./
# prisma (CLI) is a devDependency and is needed for generate + db push below.
RUN npm install
COPY prisma ./prisma
RUN npx prisma generate
COPY src ./src
COPY scripts ./scripts
RUN mkdir -p /data && chown node:node /data
ENV PORT=4000
EXPOSE 4000
USER node
CMD ["sh", "-c", "npx prisma db push --skip-generate && node src/index.js"]
