FROM node:20-alpine

RUN apk add --no-cache libc6-compat esbuild

WORKDIR /app/lycend

COPY lycend/package*.json ./
RUN npm install

COPY lycend/ ./

EXPOSE 5173

ENV VITE_PORT=5173
ENV ESBUILD_BINARY_PATH=/usr/bin/esbuild

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]