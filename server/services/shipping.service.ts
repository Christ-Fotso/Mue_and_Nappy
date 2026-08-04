interface ShippingAddress {
    name: string;
    street1: string;
    city: string;
    state?: string;
    zip: string;
    country: string;
}

interface ParcelDimensions {
    length: number;
    width: number;
    height: number;
    weight: number; // in grams
}

interface ShippingRate {
    carrier: string;
    service: string;
    amount: string;
    currency: string;
    estimatedDays: number;
    rateId: string;
}

export class ShippingService {
    private apiKey: string = '';
    private warehouseAddress: any;

    constructor() {
        const apiKey = process.env.SHIPPO_PRIVATE_KEY;
        if (!apiKey) {
            console.warn('⚠️  SHIPPO_PRIVATE_KEY is not defined. Shipping rates will not be available.');
        } else {
            this.apiKey = apiKey;
        }

        // Adresse d'expédition par défaut
        this.warehouseAddress = {
            name: 'BeautyShop',
            street1: 'Pl. Numa-Droz 2',
            city: 'Neuchâtel',
            zip: '2000',
            country: 'CH',
        };
    }

    /**
     * Calcule les dimensions et le poids du colis selon le nombre de produits
     */
    private calculateParcelDimensions(itemCount: number): ParcelDimensions {
        let length, width, height;

        if (itemCount === 1) {
            length = 10;
            width = 10;
            height = 10;
        } else if (itemCount === 2) {
            length = 10;
            width = 10;
            height = 15;
        } else {
            length = 10;
            width = 15;
            height = 15;
        }

        // Poids: 250g de base + 250g par produit
        const weight = 250 + (itemCount * 250);

        return { length, width, height, weight };
    }

    /**
     * Obtient les tarifs de livraison depuis Shippo via API REST
     */
    async getShippingRates(
        toAddress: ShippingAddress,
        itemCount: number
    ): Promise<ShippingRate[]> {
        if (!this.apiKey) {
            console.warn('📦 Shipping service - No API key, returning zero rates');
            return [];
        }
        try {
            console.log('🚚 Shippo API - Calculating shipping rates');
            console.log('  From:', this.warehouseAddress);
            console.log('  To:', toAddress);
            console.log('  Item count:', itemCount);

            const parcel = this.calculateParcelDimensions(itemCount);
            console.log('  Parcel:', parcel);

            // Créer le shipment via API REST
            const response = await fetch('https://api.goshippo.com/shipments', {
                method: 'POST',
                headers: {
                    'Authorization': `ShippoToken ${this.apiKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    address_from: this.warehouseAddress,
                    address_to: toAddress,
                    parcels: [{
                        length: parcel.length.toString(),
                        width: parcel.width.toString(),
                        height: parcel.height.toString(),
                        distance_unit: 'cm',
                        weight: parcel.weight.toString(),
                        mass_unit: 'g',
                    }],
                    async: false,
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error('  ❌ Shippo API error response:', errorData);
                throw new Error(`Shippo API error: ${response.status} - ${JSON.stringify(errorData)}`);
            }

            const shipment = await response.json();
            console.log('  Shipment created:', shipment.object_id);
            console.log('  Rates count:', shipment.rates?.length || 0);

            if (!shipment.rates || shipment.rates.length === 0) {
                console.error('  ❌ No rates returned from Shippo');
                throw new Error('No shipping rates available for this destination');
            }

            // Formater les tarifs
            const rates: ShippingRate[] = shipment.rates
                .filter((rate: any) => rate.amount && rate.currency)
                .map((rate: any) => ({
                    carrier: rate.provider || 'Unknown',
                    service: rate.servicelevel?.name || rate.servicelevel?.token || 'Standard',
                    amount: rate.amount,
                    currency: rate.currency,
                    estimatedDays: rate.estimated_days || rate.duration_terms || 0,
                    rateId: rate.object_id,
                }))
                .sort((a: any, b: any) => parseFloat(a.amount) - parseFloat(b.amount));

            console.log('  ✅ Formatted rates:', rates.length);
            return rates;
        } catch (error: any) {
            console.error('❌ Shippo API error:', error);
            console.error('  Error message:', error.message);
            throw new Error(`Failed to get shipping rates: ${error.message}`);
        }
    }

    /**
     * Convertit le montant en CHF (si nécessaire)
     */
    convertToCHF(amount: string, currency: string): number {
        const numAmount = parseFloat(amount);

        if (currency === 'CHF') {
            return numAmount;
        } else if (currency === 'EUR') {
            return numAmount * 1.05;
        } else if (currency === 'USD') {
            return numAmount * 0.88;
        }

        return numAmount;
    }

    /**
     * Génère une étiquette de livraison via Shippo (ou fallback)
     */
    async createShippingLabel(toAddress: ShippingAddress, itemCount: number = 1): Promise<{ trackingNumber: string; labelUrl: string }> {
        if (!this.apiKey) {
            const fakeTracking = "CH-SWISS-" + Math.floor(100000000 + Math.random() * 900000000);
            return {
                trackingNumber: fakeTracking,
                labelUrl: `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${fakeTracking}`,
            };
        }

        try {
            const rates = await this.getShippingRates(toAddress, itemCount);
            if (!rates || rates.length === 0) {
                throw new Error("No shipping rates available");
            }

            const chosenRate = rates[0];

            const response = await fetch('https://api.goshippo.com/transactions', {
                method: 'POST',
                headers: {
                    'Authorization': `ShippoToken ${this.apiKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    rate: chosenRate.rateId,
                    label_file_type: "PDF",
                    async: false,
                }),
            });

            const transaction = await response.json();
            if (transaction.status !== "SUCCESS") {
                throw new Error(transaction.messages?.[0]?.text || "Label generation failed");
            }

            return {
                trackingNumber: transaction.tracking_number,
                labelUrl: transaction.label_url,
            };
        } catch (err: any) {
            console.error("Shippo label error:", err);
            const fakeTracking = "CH-SWISS-" + Math.floor(100000000 + Math.random() * 900000000);
            return {
                trackingNumber: fakeTracking,
                labelUrl: `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${fakeTracking}`,
            };
        }
    }
}

export const shippingService = new ShippingService();
