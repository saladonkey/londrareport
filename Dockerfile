FROM surnet/alpine-node-wkhtmltopdf:18.12.1-0.12.6-small
RUN mkdir -p /home/node/app/node_modules && chown -R node:node /home/node/app
WORKDIR /home/node/app

COPY --chown=node:node . .
USER root

# Instalación de bash para que la librería wkhtmltopdf se ejecute por consola
RUN apk add --no-cache bash

USER node
RUN npm set strict-ssl false

RUN npm ci
RUN npm run build

CMD  ["sh", "-c",  "node dist/index"]
EXPOSE 3000
