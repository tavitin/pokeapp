FROM node:18-alpine

WORKDIR /app

RUN apk add --no-cache openssl

COPY api/package.json ./package.json
RUN npm install

COPY prisma ./prisma
RUN npx prisma generate

COPY api/ .

EXPOSE 3001

CMD ["node", "server.js"]
