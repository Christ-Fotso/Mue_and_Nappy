import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Star, MessageSquare, CheckCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";

const productsList = [
  "Sérum Nuit — 30 mL",
  "Nappy Care Oil — 100 mL",
  "Nappy Spray — 250 mL",
  "Nappy Stimulating Oil — 100 mL",
  "Crème de visage — 50 mL",
  "Sérum Jour",
  "Nappy Leavin' Conditioner — 150g",
  "Nappy Care Butter — 150g",
  "Gel visage — 100 mL",
];

export default function TestimonialSubmit() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [product, setProduct] = useState("");
  const [content, setContent] = useState("");
  const [guestName, setGuestName] = useState("");
  const [location, setLocation] = useState("Suisse 🇨🇭");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating || !product || !content.trim()) return;
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 flex items-center justify-center section-padding">
          <div className="text-center max-w-md mx-auto">
            <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-950 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
            <h1 className="font-serif text-3xl font-medium mb-3">Merci pour votre témoignage !</h1>
            <div className="divider-gold mb-6" />
            <p className="text-muted-foreground font-light text-sm leading-relaxed mb-8">
              Votre avis "bouche-à-oreille" a bien été enregistré. Il sera publié dès validation par notre équipe.
            </p>
            <Link href="/">
              <Button className="h-11 px-8 text-xs tracking-widest uppercase font-light bg-primary hover:bg-primary/90 text-primary-foreground">
                Retour à l'accueil
              </Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 section-padding py-16">
        <div className="container-brand max-w-xl mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-[11px] tracking-editorial uppercase text-primary mb-3">Avis Bouche-à-oreille</p>
            <h1 className="font-serif text-3xl md:text-4xl font-medium mb-4">
              Partager votre expérience
            </h1>
            <div className="divider-gold mb-6" />
            <p className="text-muted-foreground font-light text-sm leading-relaxed">
              Vous avez utilisé ou entendu parler de nos produits ? Votre avis compte pour notre communauté !
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 bg-card p-6 sm:p-8 rounded-2xl border border-border shadow-sm">
            {/* Nom pour les invités */}
            {!user && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-2">
                    Votre Nom ou Pseudonyme *
                  </label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="ex: Amina K."
                    className="w-full h-11 px-4 text-sm rounded-lg border border-border bg-background focus:outline-none focus:border-primary font-light"
                  />
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-2">
                    Ville / Pays
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="ex: Genève, CH"
                    className="w-full h-11 px-4 text-sm rounded-lg border border-border bg-background focus:outline-none focus:border-primary font-light"
                  />
                </div>
              </div>
            )}

            {/* Produit */}
            <div>
              <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-2">
                Produit concerné *
              </label>
              <select
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                required
                className="w-full h-11 px-4 text-sm rounded-lg border border-border bg-background focus:outline-none focus:border-primary font-light"
              >
                <option value="">Sélectionnez un produit...</option>
                {productsList.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            {/* Rating */}
            <div>
              <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-3">
                Votre note *
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="focus:outline-none transition-transform hover:scale-110 active:scale-95"
                    aria-label={`${star} étoile${star > 1 ? "s" : ""}`}
                  >
                    <Star
                      className={`w-7 h-7 transition-colors ${
                        star <= (hoverRating || rating)
                          ? "fill-primary text-primary"
                          : "fill-muted text-muted-foreground/30"
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs text-muted-foreground ml-2 font-light">
                  {["", "Décevant", "Passable", "Bien", "Très bien", "Excellent !"][rating]}
                </span>
              </div>
            </div>

            {/* Témoignage */}
            <div>
              <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-2">
                Votre avis *
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                minLength={10}
                maxLength={600}
                rows={4}
                placeholder="Racontez votre expérience ou vos impressions sur ce produit..."
                className="w-full px-4 py-3 text-sm rounded-lg border border-border bg-background focus:outline-none focus:border-primary font-light resize-none leading-relaxed"
              />
              <p className="text-[11px] text-muted-foreground mt-1 text-right">
                {content.length}/600
              </p>
            </div>

            <Button
              type="submit"
              className="w-full h-12 text-xs tracking-widest uppercase font-light bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm transition-all"
              disabled={!rating || !product || content.trim().length < 10 || (!user && !guestName.trim())}
            >
              Envoyer mon avis
            </Button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
