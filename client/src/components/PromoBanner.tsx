import { useQuery } from "@tanstack/react-query";
import { type GlobalPromotion } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";

export default function PromoBanner() {
  const { data: activePromo } = useQuery<GlobalPromotion | null>({
    queryKey: ["/api/promotions/active"],
  });

  return (
    <AnimatePresence>
      {activePromo && activePromo.isActive && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200 text-amber-950 font-medium py-2 px-4 text-center text-sm md:text-base shadow-sm relative z-50 overflow-hidden"
        >
          <div className="absolute inset-0 bg-[url('/noise.png')] opacity-[0.03] mix-blend-overlay"></div>
          <p className="relative z-10 animate-pulse-slow">
            ✨ {activePromo.bannerText} ✨
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
