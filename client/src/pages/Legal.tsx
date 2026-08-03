import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Legal() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 py-16 mt-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h1 className="text-4xl font-serif font-bold mb-8 text-center text-foreground">
            Informations Légales & Conformité Suisse
          </h1>
          <p className="text-center text-muted-foreground mb-12">
            Mentions légales, conditions générales de vente et politique de confidentialité conformes aux exigences du marché suisse (Stripe CH / LPD).
          </p>

          <Tabs defaultValue="impressum" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-8">
              <TabsTrigger value="impressum">Mentions Légales (Impressum)</TabsTrigger>
              <TabsTrigger value="cgv">CGV</TabsTrigger>
              <TabsTrigger value="privacy">Confidentialité (LPD)</TabsTrigger>
            </TabsList>

            {/* ── MENTIONS LÉGALES (IMPRESSUM) ── */}
            <TabsContent value="impressum">
              <Card className="border-border">
                <CardContent className="p-8 prose prose-sm sm:prose-base prose-neutral max-w-none">
                  <h2 className="font-serif">1. Propriété du site</h2>
                  <p>
                    Le présent site web est édité par la société <strong>Müe & Nappy Beauty</strong> (ou votre nom légal exact).
                  </p>
                  
                  <h2 className="font-serif">2. Coordonnées</h2>
                  <ul>
                    <li><strong>Nom de l'entreprise :</strong> [VOTRE NOM LÉGAL EXACT]</li>
                    <li><strong>Adresse du siège social :</strong> [VOTRE ADRESSE COMPLÈTE EN SUISSE]</li>
                    <li><strong>Email de contact :</strong> contact@mue-nappy.ch</li>
                    <li><strong>Téléphone :</strong> [VOTRE NUMÉRO] (Optionnel)</li>
                  </ul>

                  <h2 className="font-serif">3. Enregistrement</h2>
                  <ul>
                    <li><strong>Numéro IDE / UID :</strong> [VOTRE NUMÉRO IDE, ex: CHE-123.456.789]</li>
                    <li><strong>Numéro de TVA (MWST) :</strong> [VOTRE NUMÉRO TVA SI ASSUJETTI, sinon supprimez cette ligne]</li>
                  </ul>

                  <h2 className="font-serif">4. Hébergement</h2>
                  <p>
                    Le site est hébergé par [NOM DE L'HÉBERGEUR DE VOTRE VPS, ex: Hetzner, Infomaniak], [ADRESSE DE L'HÉBERGEUR].
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            {/* ── CONDITIONS GÉNÉRALES DE VENTE (CGV) ── */}
            <TabsContent value="cgv">
              <Card className="border-border">
                <CardContent className="p-8 prose prose-sm sm:prose-base prose-neutral max-w-none">
                  <h2 className="font-serif">Conditions Générales de Vente (CGV)</h2>
                  
                  <h3>1. Champ d'application</h3>
                  <p>
                    Les présentes Conditions Générales de Vente s'appliquent à tous les achats effectués sur la boutique en ligne Müe & Nappy Beauty.
                  </p>

                  <h3>2. Prix et Devises</h3>
                  <p>
                    Tous nos prix sont indiqués en <strong>Francs Suisses (CHF)</strong> et/ou en <strong>Euros (€)</strong> selon la sélection de l'utilisateur. Les prix s'entendent [Toutes Taxes Comprises (TTC) / Hors Taxes, à adapter selon votre statut TVA].
                    Les frais de livraison sont calculés et indiqués avant la validation définitive de la commande.
                  </p>

                  <h3>3. Commande et Conclusion du contrat</h3>
                  <p>
                    La validation de la commande par le client vaut acceptation des présentes CGV. Un email de confirmation est envoyé suite au paiement.
                  </p>

                  <h3>4. Paiement sécurisé (Stripe)</h3>
                  <p>
                    Les paiements sont traités de manière sécurisée par notre partenaire <strong>Stripe</strong>. Nous n'avons jamais accès à vos coordonnées bancaires complètes. Les cartes de crédit (Visa, Mastercard), ainsi que les paiements par Apple Pay et Google Pay sont acceptés.
                  </p>

                  <h3>5. Livraison</h3>
                  <p>
                    Les produits sont livrés à l'adresse indiquée par le client lors de la commande. Nous livrons en <strong>Suisse, France, Belgique et dans les pays limitrophes</strong>. 
                    Les délais de livraison sont fournis à titre indicatif :
                    [INDIQUER VOS DÉLAIS, ex: 2 à 5 jours ouvrés en Suisse, 4 à 8 jours pour l'Europe].
                  </p>

                  <h3>6. Retours et Remboursements</h3>
                  <p>
                    Conformément à nos standards de qualité, les produits cosmétiques ouverts ou utilisés ne peuvent être ni repris ni échangés pour des raisons d'hygiène. En cas de produit défectueux ou d'erreur de notre part, veuillez nous contacter à [VOTRE EMAIL] sous 7 jours après réception avec des photos à l'appui pour organiser un remboursement ou un remplacement.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            {/* ── POLITIQUE DE CONFIDENTIALITÉ (LPD) ── */}
            <TabsContent value="privacy">
              <Card className="border-border">
                <CardContent className="p-8 prose prose-sm sm:prose-base prose-neutral max-w-none">
                  <h2 className="font-serif">Politique de Confidentialité (Conforme nLPD)</h2>
                  
                  <p>
                    La protection de vos données personnelles est une priorité. Cette politique explique comment nous traitons vos données conformément à la <strong>nouvelle Loi fédérale sur la protection des données (nLPD) suisse</strong>.
                  </p>

                  <h3>1. Données collectées</h3>
                  <p>
                    Lors d'une commande ou de la création d'un compte, nous collectons les informations strictement nécessaires : Nom, prénom, adresse postale, adresse e-mail, numéro de téléphone, historique des commandes.
                  </p>

                  <h3>2. Utilisation des données</h3>
                  <p>
                    Vos données sont utilisées exclusivement pour :
                  </p>
                  <ul>
                    <li>Le traitement et la livraison de vos commandes.</li>
                    <li>La gestion du service après-vente.</li>
                    <li>L'envoi d'informations sur votre commande (via Resend).</li>
                  </ul>

                  <h3>3. Partage avec des tiers</h3>
                  <p>
                    Vos données de paiement sont transmises directement à notre prestataire de paiement <strong>Stripe</strong> de manière chiffrée. Vos données d'expédition sont transmises au transporteur (La Poste). 
                    <strong>Nous ne vendons en aucun cas vos données à des tiers.</strong>
                  </p>

                  <h3>4. Sécurité (HTTPS)</h3>
                  <p>
                    Ce site utilise une connexion sécurisée (HTTPS/SSL) garantissant le chiffrement de toutes les données échangées entre votre navigateur et nos serveurs.
                  </p>

                  <h3>5. Vos droits</h3>
                  <p>
                    Vous disposez d'un droit d'accès, de modification et de suppression de vos données personnelles. Vous pouvez exercer ce droit à tout moment en nous contactant à : <strong>contact@mue-nappy.ch</strong>.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  );
}
