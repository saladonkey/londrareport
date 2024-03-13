FROM hub.upat.agetic.gob.bo/dockerhub-proxy/surnet/alpine-node-wkhtmltopdf:18.12.1-0.12.6-small AS build
RUN mkdir -p /home/node/app/node_modules && chown -R node:node /home/node/app
WORKDIR /home/node/app

COPY --chown=node:node . .

USER node
RUN npm set registry https://registry.agcs.agetic.gob.bo/
RUN npm set strict-ssl false

RUN npm ci
RUN npm run build
RUN npm ci --production --no-optional

FROM hub.upat.agetic.gob.bo/dockerhub-proxy/surnet/alpine-node-wkhtmltopdf:18.12.1-0.12.6-small AS release
RUN mkdir -p /home/node/app/node_modules && mkdir -p /home/node/app/dist  && chown -R node:node /home/node/app
WORKDIR /home/node/app

COPY  --from=build --chown=node:node /home/node/app/node_modules ./node_modules
COPY  --from=build --chown=node:node /home/node/app/dist ./dist
COPY  --from=build --chown=node:node /home/node/app/temp ./temp
COPY  --from=build --chown=node:node /home/node/app/templates ./templates
COPY  --from=build --chown=node:node /home/node/app/public ./public

USER root

# Instalación de bash para que la librería wkhtmltopdf se ejecute por consola
RUN apk add --no-cache bash

USER node
ARG CI_COMMIT_SHORT_SHA
ARG CI_COMMIT_MESSAGE
ARG CI_COMMIT_REF_NAME
ENV CI_COMMIT_SHORT_SHA=${CI_COMMIT_SHORT_SHA} \
    CI_COMMIT_MESSAGE=${CI_COMMIT_MESSAGE} \
    CI_COMMIT_REF_NAME=${CI_COMMIT_REF_NAME}

CMD  ["sh", "-c",  "node dist/index"]
EXPOSE 3000
