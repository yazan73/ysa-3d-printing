import { useT } from "@/i18n";
import { localBusinessLd } from "@/lib/seo";
import { Seo } from "@/components/Seo";
import { Hero } from "@/sections/Hero";
import { IdeaToObject } from "@/sections/IdeaToObject";
import { Services } from "@/sections/Services";
import { CustomShowcase } from "@/sections/CustomShowcase";
import { Printers } from "@/sections/Printers";
import { FilamentWall } from "@/sections/FilamentWall";
import { WhyYSA } from "@/sections/WhyYSA";
import { Gallery } from "@/sections/Gallery";
import { FAQ, HowItWorks } from "@/sections/HowAndFaq";
import { faqs } from "@/data/faq";

/** Home: one cinematic scroll story. Dense sections alternate with calm ones. */
export function Component() {
  const { t, lang } = useT();
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q[lang], acceptedAnswer: { "@type": "Answer", text: f.a[lang] } })),
  };
  return (
    <>
      <Seo title={t("seo.home_title")} description={t("seo.home_desc")} path="/" jsonLd={[localBusinessLd(lang), faqLd]} />
      <Hero />
      <IdeaToObject />
      <Services />
      <CustomShowcase />
      <Printers />
      <FilamentWall />
      <WhyYSA />
      <Gallery />
      <HowItWorks />
      <FAQ />
    </>
  );
}
Component.displayName = "Home";
