import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { CartProvider, useCart } from "@/contexts/CartContext";
import ShoppingCart from "@/components/ShoppingCart";
import ErrorBoundary from "@/components/ErrorBoundary";
import Home from "@/pages/Home";
import Products from "@/pages/Products";
import SoinsCorporels from "@/pages/SoinsCorporels";
import SoinsCapillaires from "@/pages/SoinsCapillaires";
import ProductPage from "@/pages/ProductPage";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import Support from "@/pages/Support";
import Legal from "@/pages/Legal";
import About from "@/pages/About";
import AdminDashboard from "@/pages/AdminDashboard";
import AdminBrands from "@/pages/AdminBrands";
import AdminProducts from "@/pages/AdminProducts";
import AdminHeroImages from "@/pages/AdminHeroImages";
import AdminOrders from "@/pages/AdminOrders";
import AdminSiteTexts from "@/pages/AdminSiteTexts";
import AdminLogin from "@/pages/AdminLogin";
import DiscountManagement from "@/pages/DiscountManagement";
import Checkout from "@/pages/Checkout";
import CheckoutSuccess from "@/pages/CheckoutSuccess";
import MyOrders from "@/pages/MyOrders";
import NotFound from "@/pages/not-found";
import Testimonials from "@/pages/Testimonials";
import TestimonialSubmit from "@/pages/TestimonialSubmit";
import LeaveReview from "@/pages/LeaveReview";
import PromoBanner from "@/components/PromoBanner";

function GlobalCart() {
  const { cartItems, cartOpen, setCartOpen, updateQuantity, removeItem } = useCart();
  const [, setLocation] = useLocation();

  return (
    <ShoppingCart
      isOpen={cartOpen}
      onClose={() => setCartOpen(false)}
      items={cartItems}
      onUpdateQuantity={updateQuantity}
      onRemoveItem={removeItem}
      onApplyDiscount={(code) => console.log(`Discount code: ${code}`)}
      onCheckout={() => setLocation("/checkout")}
    />
  );
}

function Router() {
  return (
    <>
      <PromoBanner />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/products">
          <Products />
        </Route>
        <Route path="/soins-corporels" component={SoinsCorporels} />
        <Route path="/soins-capillaires" component={SoinsCapillaires} />
        <Route path="/product/:id" component={ProductPage} />
        <Route path="/laisser-un-avis" component={LeaveReview} />
        <Route path="/login" component={Login} />
        <Route path="/register" component={Register} />
        <Route path="/forgot-password" component={ForgotPassword} />
        <Route path="/reset-password/:token" component={ResetPassword} />
        <Route path="/support" component={Support} />
        <Route path="/legal" component={Legal} />
        <Route path="/about" component={About} />
        <Route path="/admin">
          <ErrorBoundary>
            <AdminDashboard />
          </ErrorBoundary>
        </Route>
        <Route path="/admin/texts" component={AdminSiteTexts} />
        <Route path="/admin/products" component={AdminProducts} />
        <Route path="/admin/hero-images" component={AdminHeroImages} />
        <Route path="/admin/orders" component={AdminOrders} />
        <Route path="/admin/discounts" component={DiscountManagement} />
        <Route path="/admin/brands" component={AdminBrands} />
        <Route path="/admin-login" component={AdminLogin} />
        <Route path="/checkout" component={Checkout} />
        <Route path="/checkout-success" component={CheckoutSuccess} />
        <Route path="/my-orders" component={MyOrders} />
        <Route path="/testimonials" component={Testimonials} />
        <Route path="/testimonials/submit" component={TestimonialSubmit} />
        <Route path="/sso-callback">
          <div className="flex h-screen w-full items-center justify-center flex-col gap-4">
            <p className="text-muted-foreground animate-pulse">Connexion sécurisée en cours...</p>
            <AuthenticateWithRedirectCallback signInForceRedirectUrl="/" signUpForceRedirectUrl="/" />
          </div>
        </Route>
        <Route component={NotFound} />
      </Switch>
      <GlobalCart />
    </>
  );
}

import { ClerkProvider, AuthenticateWithRedirectCallback } from "@clerk/clerk-react";

// Import your Publishable Key with fallback for production build
const PUBLISHABLE_KEY = 
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || 
  "pk_live_Y2xlcmsubXVlbmFwcHkuY29tJA";

if (!PUBLISHABLE_KEY) {
  console.warn("⚠️ Clerk publishable key is missing");
}

function App() {
  return (
    <ClerkProvider 
      publishableKey={PUBLISHABLE_KEY}
      signInUrl="/login"
      signUpUrl="/register"
      signInFallbackRedirectUrl="/"
      signUpFallbackRedirectUrl="/"
    >
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <LanguageProvider>
            <CartProvider>
              <TooltipProvider>
                <Toaster />
                <Router />
              </TooltipProvider>
            </CartProvider>
          </LanguageProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

export default App;
