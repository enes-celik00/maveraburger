export interface NavItem {
  label: string;
  href: string;
  isExternal?: boolean;
}

export interface ContactInfo {
  businessName: string;
  addressLine: string;
  mapsUrl: string;
  mapsCtaLabel: string;
  workingHoursLabel: string;
  workingHoursValue: string;
  workingHoursNote: string;
  phoneDisplay: string;
  phoneHref: string;
  whatsappDisplay: string;
  whatsappUrl: string;
  whatsappCtaLabel: string;
  instagramHandle: string;
  instagramUrl: string;
  instagramCtaLabel: string;
}

export interface BrandStoryFields {
  eyebrow: string;
  heading: string;
  lead: string;
  body: string;
  missionTitle: string;
  missionBody: string;
  visionTitle: string;
  visionBody: string;
  businessInfoNote: string;
}

export interface BrandIdentity {
  name: string;
  displayName: string;
  slogan: string;
  shortDescription: string;
  locale: string;
  contact: ContactInfo;
  about: BrandStoryFields;
}

export interface MediaAsset {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  posterSrc?: string;
}
