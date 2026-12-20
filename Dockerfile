FROM node:20-alpine

WORKDIR /app

COPY package.json ./
COPY server.js index.html app.js style.css ./

ENV HOST=0.0.0.0
ENV PORT=8765

EXPOSE 8765

CMD ["node", "server.js"]
