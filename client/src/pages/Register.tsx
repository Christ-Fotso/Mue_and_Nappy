import { SignUp } from "@clerk/clerk-react";
import { Card, CardContent } from "@/components/ui/card";

export default function Register() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md bg-white/80 backdrop-blur-md shadow-xl border-white/20">
        <CardContent className="pt-6 flex justify-center">
          <SignUp path="/register" routing="path" signInUrl="/login" forceRedirectUrl="/" />
        </CardContent>
      </Card>
    </div>
  );
}
