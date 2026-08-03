import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Star, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";

interface Testimonial {
  id: string;
  authorName: string;
  location?: string;
  rating: number;
  content: string;
  productName?: string;
  createdAt: string;
}

/* Testimonials listing page */
export default function Testimonials() {
  /* Will be replaced with real API in Point 6 */
  const staticTestimonials: Testimonial[] = [
    {
      id: "1",
      authorName: "Amina K.",
      location: "Genève, CH",
      rating: 5,
      content: "Le Sérum Nuit a transformé ma peau en quelques semaines. Ma peau est visiblement plus lumineuse et hydratée. Je ne peux plus m'en passer !",
      productName: "Sérum Nuit",
      createdAt: "2025-01-15",
    },
    {
      id: "2",
      authorName: "Fatou D.",
      location: "Lausanne, CH",
      rating: 5,
      content: "La Nappy Care Oil est incroyable pour mes cheveux bouclés. Mes boucles sont définies, hydratées et brillantes. Un vrai miracle en flacon !",
      productName: "Nappy Care Oil",
      createdAt: "2025-02-03",
    },
    {
      id: "3",
      authorName: "Priya M.",
      location: "Berne, CH",
      rating: 5,
      content: "La crème de visage est légère et absorbe vite. J'ai une peau mixte et c'est parfait. Le résultat est visible dès les premières applications.",
      productName: "Crème de visage",
      createdAt: "2025-02-20",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 section-padding">
        <div className="container-brand">
          {/* Header */}
          <div className="text-center mb-14">
            <p className="text-xs tracking-editorial uppercase text-primary mb-3">Avis clients</p>
            <h1 className="font-serif text-4xl md:text-6xl font-medium mb-4">Témoignages</h1>
            <div className="divider-gold mb-6" />
            <p className="text-muted-foreground font-light max-w-md mx-auto text-sm leading-relaxed">
              Découvrez les expériences de nos clientes avec nos produits de beauté naturels.
            </p>
            <div className="mt-8">
              <Link href="/testimonials/submit">
                <Button className="h-11 px-8 text-xs tracking-widest uppercase font-light bg-primary hover:bg-primary/90 text-primary-foreground">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Partager mon expérience
                </Button>
              </Link>
            </div>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {staticTestimonials.map((t, index) => (
              <article
                key={t.id}
                className="bg-card border border-card-border rounded-xl p-6 flex flex-col gap-4 animate-fade-up"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                {/* Stars */}
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-3.5 h-3.5 ${
                        star <= t.rating ? "fill-primary text-primary" : "fill-muted text-muted"
                      }`}
                    />
                  ))}
                </div>

                {/* Quote */}
                <blockquote className="text-sm font-light leading-relaxed text-foreground/80 italic flex-1">
                  "{t.content}"
                </blockquote>

                {/* Product badge */}
                {t.productName && (
                  <span className="text-[11px] tracking-widest uppercase text-primary border border-primary/30 px-3 py-1 rounded-full self-start">
                    {t.productName}
                  </span>
                )}

                {/* Author */}
                <div className="border-t border-border pt-3">
                  <p className="text-sm font-semibold">{t.authorName}</p>
                  {t.location && (
                    <p className="text-xs text-muted-foreground mt-0.5">{t.location}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
