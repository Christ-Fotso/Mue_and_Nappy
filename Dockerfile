FROM node:20-alpine AS builder

WORKDIR /app

# Arguments de build (VITE_*)
ARG VITE_STRIPE_PUBLISHABLE_KEY
ENV VITE_STRIPE_PUBLISHABLE_KEY=${VITE_STRIPE_PUBLISHABLE_KEY}
ARG VITE_CLERK_PUBLISHABLE_KEY
ENV VITE_CLERK_PUBLISHABLE_KEY=${VITE_CLERK_PUBLISHABLE_KEY}

COPY package*.json ./
RUN npm ci

COPY . .

# VERIFICATION DE SECURITE AU BUILD
RUN if [ -z "$VITE_STRIPE_PUBLISHABLE_KEY" ]; then echo "❌ Erreur: VITE_STRIPE_PUBLISHABLE_KEY est vide"; exit 1; fi
RUN if [ -z "$VITE_CLERK_PUBLISHABLE_KEY" ]; then echo "❌ Erreur: VITE_CLERK_PUBLISHABLE_KEY est vide"; exit 1; fi

RUN npm run build

FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/dist/public ./server/public
COPY --from=builder /app/drizzle.config.ts ./drizzle.config.ts
COPY --from=builder /app/server ./server
COPY --from=builder /app/shared ./shared
COPY --from=builder /app/tsconfig.json ./tsconfig.json

ENV NODE_ENV=production

EXPOSE 5000

CMD ["node", "dist/index.js"]
