import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";

export default function About() {
  const { t } = useLanguage();
  
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h1 className="text-4xl font-serif font-bold mb-8 text-center text-primary">
            {t("about.title")}
          </h1>

          <div className="grid gap-8">
            {/* Mission Section */}
            <section className="space-y-4">
              <h2 className="text-2xl font-serif font-semibold border-b pb-2">
                {t("about.mission")}
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed whitespace-pre-wrap [tab-size:4]">
                {t("about.missionText")}
              </p>
            </section>

            {/* Story Section */}
            <section className="space-y-4">
              <h2 className="text-2xl font-serif font-semibold border-b pb-2">
                {t("about.story")}
              </h2>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap [tab-size:4]">
                {t("about.storyText")}
              </p>
            </section>

            {/* Values Section */}
            <section className="space-y-6">
              <h2 className="text-2xl font-serif font-semibold border-b pb-2">
                {t("about.values")}
              </h2>
              <div className="grid sm:grid-cols-3 gap-4">
                <Card className="bg-primary/5 border-none shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-lg">{t("about.value1")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap [tab-size:4]">
                      {t("about.value1Text")}
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-primary/5 border-none shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-lg">{t("about.value2")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap [tab-size:4]">
                      {t("about.value2Text")}
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-primary/5 border-none shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-lg">{t("about.value3")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap [tab-size:4]">
                      {t("about.value3Text")}
                    </p>
                  </CardContent>
                </Card>
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
