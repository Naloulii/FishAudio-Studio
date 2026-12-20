FROM node:20-alpine

WORKDIR /app

COPY package.json ./
COPY web/ ./web/

ENV HOST=0.0.0.0
ENV PORT=8765

EXPOSE 8765

CMD ["node", "web/server.js"]
