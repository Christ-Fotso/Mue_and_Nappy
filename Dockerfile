FROM node:20-alpine AS builder

WORKDIR /app

# Arguments de build (VITE_*)
ARG VITE_STRIPE_PUBLISHABLE_KEY
ENV VITE_STRIPE_PUBLISHABLE_KEY=${VITE_STRIPE_PUBLISHABLE_KEY}

COPY package*.json ./
RUN npm ci

COPY . .

# VERIFICATION DE SECURITE AU BUILD
# Si VITE_STRIPE_PUBLISHABLE_KEY est vide, on arrête le build
RUN if [ -z "$VITE_STRIPE_PUBLISHABLE_KEY" ]; then echo "❌ Erreur: VITE_STRIPE_PUBLISHABLE_KEY est vide lors du build"; exit 1; fi

RUN npm run build

FROM node:20-alpine

WORKDIR /app

# On réitère les variables d'env pour le runtime si nécessaire
ARG VITE_STRIPE_PUBLISHABLE_KEY
ENV VITE_STRIPE_PUBLISHABLE_KEY=${VITE_STRIPE_PUBLISHABLE_KEY}

COPY package*.json ./
RUN npm ci

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/dist/public ./server/public
COPY --from=builder /app/drizzle.config.ts ./drizzle.config.ts
COPY --from=builder /app/server ./server
COPY --from=builder /app/shared ./shared
COPY --from=builder /app/tsconfig.json ./tsconfig.json

EXPOSE 5000

CMD ["npm", "start"]
