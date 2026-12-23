FROM node:24-bookworm-slim
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && mv data/shree_ganesh_polymers_tally.xml /app/seed.xml && chown node:node data .next
USER node
VOLUME ["/app/data"]
EXPOSE 3000
CMD ["sh","-c","cp -n seed.xml data/shree_ganesh_polymers_tally.xml && node src/launch.ts >/dev/null && exec node node_modules/next/dist/bin/next start -H 0.0.0.0 -p 3000"]
