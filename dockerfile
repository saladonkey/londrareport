FROM hub.agcs.agetic.gob.bo/dockerhub-proxy/surnet/alpine-node-wkhtmltopdf:18.12.1-0.12.6-small AS base
WORKDIR /home/node/app

RUN mkdir -p node_modules && \
    chown -R node:node /home/node

COPY --chown=node:node package*.json ./

USER node

RUN npm set registry https://registry.agcs.agetic.gob.bo/ && \
    npm set strict-ssl false

RUN npm ci --prefer-offline --progress=false --no-audit 

FROM base AS build
COPY --chown=node:node . .

RUN npm run build
RUN npm ci --production --no-optional --prefer-offline --progress=false --no-audit

FROM hub.agcs.agetic.gob.bo/dockerhub-proxy/surnet/alpine-node-wkhtmltopdf:18.12.1-0.12.6-small AS release
WORKDIR /home/node/app
RUN chown -R node:node /home/node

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

FROM release AS production
USER node
CMD  ["sh", "-c",  "node dist/index"]
EXPOSE 3000

FROM release AS sandbox
USER node
CMD  ["sh", "-c",  "node dist/index"]
EXPOSE 3000

FROM release AS transversales
USER node
CMD  ["sh", "-c",  "node dist/index"]
EXPOSE 3000

FROM release AS development
USER node
CMD  ["sh", "-c",  "node dist/index"]
EXPOSE 3000
