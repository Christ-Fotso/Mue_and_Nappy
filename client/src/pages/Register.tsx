import { SignUp } from "@clerk/clerk-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function Register() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md flex justify-center">
          <SignUp
            path="/register"
            routing="path"
            signInUrl="/login"
            forceRedirectUrl="/"
            appearance={{
              elements: {
                rootBox: "w-full flex justify-center",
                card: "shadow-xl border border-border rounded-2xl bg-card w-full",
                headerTitle: "font-serif text-2xl text-foreground font-medium",
                headerSubtitle: "text-muted-foreground text-xs font-light",
                formButtonPrimary:
                  "bg-primary hover:bg-primary/90 text-primary-foreground text-xs uppercase tracking-widest font-light h-11 rounded-lg transition-all",
                socialButtonsBlockButton:
                  "border border-border bg-background hover:bg-muted text-foreground text-sm font-light h-11 rounded-lg",
                footerActionLink: "text-primary hover:underline font-medium",
              },
            }}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
