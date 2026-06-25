FROM node:22-slim

ENV NODE_ENV=production
ENV PORT=3000

WORKDIR /app

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
