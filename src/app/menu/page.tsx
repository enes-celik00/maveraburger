import type { Metadata } from "next";
import { DigitalMenuClient } from "@/components/menu/DigitalMenuClient";
import { OrderLineWidget } from "@/components/ui/OrderLineWidget";
import { BRAND } from "@/data/brand";
import { MENU_UPDATED_AT, MENU_UPGRADES } from "@/data/menu";

export const metadata: Metadata = {
  title: "Dijital Menü",
  description: `${BRAND.name} dijital menüsü — Hamburgerler, tavuk burgerler, tavuk kaseler, atıştırmalıklar, ekstralar, içecekler ve soslar. Güncellenme: ${MENU_UPDATED_AT}.`,
};

export default function MenuPage() {
  return (
    <>
      <DigitalMenuClient upgrades={MENU_UPGRADES} />
      <OrderLineWidget />
    </>
  );
}
