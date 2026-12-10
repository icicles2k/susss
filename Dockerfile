FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY . .
RUN mkdir -p logs && chown -R node:node /app
USER node
CMD ["npm", "start"]
