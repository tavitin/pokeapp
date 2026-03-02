FROM node:18-alpine

WORKDIR /app

RUN apk add --no-cache openssl

COPY etl/package.json ./package.json
RUN npm install

COPY prisma ./prisma
RUN npx prisma generate

COPY etl/index.js ./index.js

# Aplica el schema a la BD y luego corre el ETL
CMD ["sh", "-c", "npx prisma db push && node index.js"]
