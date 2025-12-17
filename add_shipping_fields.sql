-- Migration: Ajout des champs de livraison Shippo dans la table orders
-- Date: 2025-12-16

ALTER TABLE orders
ADD COLUMN IF NOT EXISTS shipping_cost DECIMAL(10, 2),
ADD COLUMN IF NOT EXISTS shipping_carrier TEXT,
ADD COLUMN IF NOT EXISTS shipping_service TEXT,
ADD COLUMN IF NOT EXISTS estimated_delivery_days INTEGER;

COMMENT ON COLUMN orders.shipping_cost IS 'Frais de livraison calculés via Shippo';
COMMENT ON COLUMN orders.shipping_carrier IS 'Transporteur choisi (ex: DHL, La Poste)';
COMMENT ON COLUMN orders.shipping_service IS 'Service de livraison choisi (ex: Standard, Express)';
COMMENT ON COLUMN orders.estimated_delivery_days IS 'Délai de livraison estimé en jours';
