import { useState, useEffect } from 'react';

interface ConversionRates {
    EUR: number;
    CHF: number;
    USD: number;
    GBP: number;
}

export function useCurrencyConversion() {
    const [rates, setRates] = useState<ConversionRates>({
        EUR: 1.08,  // 1 CHF = 1.08 EUR (taux par défaut)
        CHF: 1.00,
        USD: 1.16,  // 1 CHF = 1.16 USD
        GBP: 0.93,  // 1 CHF = 0.93 GBP
    });

    useEffect(() => {
        // Récupérer les taux en temps réel depuis l'API
        const fetchRates = async () => {
            try {
                const response = await fetch('/api/exchange-rates');
                if (response.ok) {
                    const data = await response.json();
                    setRates(data.rates);
                }
            } catch (error) {
                console.error('Failed to fetch exchange rates:', error);
                // Garder les taux par défaut
            }
        };

        fetchRates();
        // Mettre à jour toutes les 30 minutes
        const interval = setInterval(fetchRates, 30 * 60 * 1000);
        return () => clearInterval(interval);
    }, []);

    const convertPrice = (priceInCHF: number, targetCurrency: keyof ConversionRates) => {
        return priceInCHF * rates[targetCurrency];
    };

    const getCurrencySymbol = (currency: keyof ConversionRates) => {
        const symbols: Record<string, string> = {
            EUR: '€',
            CHF: 'CHF',
            USD: '$',
            GBP: '£',
        };
        return symbols[currency] || currency;
    };

    return { rates, convertPrice, getCurrencySymbol };
}
