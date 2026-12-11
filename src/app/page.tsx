import { BrandIntroSection } from "@/components/sections/BrandIntroSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { QrMenuCtaSection } from "@/components/sections/QrMenuCtaSection";
import { MaveraImageAccordion } from "@/components/showcase/MaveraImageAccordion";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { OrderLineWidget } from "@/components/ui/OrderLineWidget";

export default function HomePage() {
  return (
    <MotionProvider>
      <HeroSection />
      <BrandIntroSection />
      <MaveraImageAccordion sectionId="urunlerimiz" headingAs="h2" />
      <QrMenuCtaSection />
      <ContactSection />
      <OrderLineWidget />
    </MotionProvider>
  );
}
