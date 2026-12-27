import type { PortfolioCategoryId } from '../data/projects';

export type SectionKey =
  | 'hero'
  | 'services'
  | 'sectors'
  | 'journey'
  | 'reviews'
  | 'testimonials'
  | 'beyond'
  | 'stats'
  | 'clients';

export interface PageSectionConfig {
  key: SectionKey;
  label: string;
  description: string;
  visible: boolean;
  order: number;
}

export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
  visible: boolean;
}

export interface HeroContent {
  eyebrow: string;
  headlinePrefix: string;
  headlineHighlight: string;
  ctaLabel: string;
  ctaUrl: string;
  backgroundImage: string;
  videoSrc: string;
}

export interface SectorsSectionContent {
  heading: string;
  subtitle: string;
  eyebrowLabel: string;
  moreButtonLabel: string;
}

export interface JourneyStepItem {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
  iconName: string;
}

export interface JourneySectionContent {
  eyebrow: string;
  headingPrefix: string;
  headingHighlight: string;
  subtitle: string;
  steps: JourneyStepItem[];
}

export interface ReviewsSectionContent {
  heading: string;
  subtitle: string;
  formHeading: string;
  formSubtitle: string;
}

export interface TestimonialsSectionContent {
  heading: string;
  subtitle: string;
}

export interface BeyondSectionContent {
  heading: string;
  paragraph: string;
  imageSrc: string;
  imageAlt: string;
}

export interface ClientsSectionContent {
  heading: string;
}

export interface FooterContent {
  description: string;
  branchTitle: string;
  quickLinksTitle: string;
  copyrightText: string;
  locationLine: string;
  backgroundImage: string;
  quickLinks: NavLinkItem[];
}

export interface CmsServiceItem {
  id: string;
  indexLabel: string;
  title: string;
  description: string;
  iconName: string;
  imageSrc?: string;
  videoSrc?: string;
  posterSrc?: string;
  detailsUrl?: string;
  inquiryTopic: string;
  visible: boolean;
  order: number;
}

export interface CmsProjectImage {
  id: string;
  src: string;
  alt: string;
  caption?: string;
}

export interface CmsProjectItem {
  id: string;
  title: string;
  titleEn?: string;
  description: string;
  descriptionEn?: string;
  primaryCategory: Exclude<PortfolioCategoryId, 'all'>;
  sectorIds: string[];
  images: CmsProjectImage[];
  primaryImageId?: string;
  services: string[];
  linkUrl?: string;
  featured: boolean;
  visible: boolean;
  order: number;
}

export interface CmsSectorItem {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  thumbnailAlt: string;
  iconName: string;
  visible: boolean;
  order: number;
}

export interface CmsPartnerItem {
  id: string;
  name: string;
  sector: string;
  description?: string;
  url?: string;
  logoSrc?: string;
  logoAlt?: string;
  iconName?: string;
  visible: boolean;
  order: number;
}

export interface CmsReviewItem {
  id: string;
  client_name: string;
  project_type: string;
  rating: number;
  comment: string;
  avatarSrc?: string;
  is_approved: boolean;
  created_at: string;
  order: number;
  source?: 'supabase' | 'admin' | 'visitor';
}

export interface CmsTestimonialItem {
  id: string;
  clientName: string;
  roleOrCompany: string;
  quote: string;
  avatarSrc?: string;
  visible: boolean;
  order: number;
  createdAt: string;
}

export interface CmsGalleryItem {
  id: string;
  src: string;
  alt: string;
  title: string;
  caption: string;
  category: string;
  sectorId?: string;
  visible: boolean;
  order: number;
  createdAt: string;
}

export interface CmsStatItem {
  id: string;
  target: number;
  prefix: string;
  label: string;
  visible: boolean;
  order: number;
}

export interface CmsContactInfo {
  phoneDisplay: string;
  phoneTel: string;
  whatsappDisplay: string;
  whatsappNumber: string;
  whatsappMessageAr: string;
  email: string;
  addressAr: string;
  googleMapsUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  workingHoursAr: string;
  showWorkingHours: boolean;
}

export interface CmsSiteSettings {
  siteNameAr: string;
  siteNameEn: string;
  logoPrimarySrc: string;
  logoSecondarySrc: string;
  faviconSrc: string;
  seoTitle: string;
  seoDescription: string;
  headerNavLinks: NavLinkItem[];
}

export interface CmsSiteData {
  version: number;
  updatedAt: string;
  sections: PageSectionConfig[];
  hero: HeroContent;
  sectorsSection: SectorsSectionContent;
  journeySection: JourneySectionContent;
  reviewsSection: ReviewsSectionContent;
  testimonialsSection: TestimonialsSectionContent;
  beyondSection: BeyondSectionContent;
  clientsSection: ClientsSectionContent;
  footer: FooterContent;
  services: CmsServiceItem[];
  sectors: CmsSectorItem[];
  projects: CmsProjectItem[];
  partners: CmsPartnerItem[];
  testimonials: CmsTestimonialItem[];
  gallery: CmsGalleryItem[];
  stats: CmsStatItem[];
  contact: CmsContactInfo;
  settings: CmsSiteSettings;
}

export interface MediaLibraryItem {
  id: string;
  url: string;
  filename: string;
  section: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
  isBuiltin: boolean;
  inUse: boolean;
  usedBy: string[];
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorEmail: string;
  action: 'create' | 'update' | 'delete' | 'restore' | 'auth' | 'media';
  entityType: string;
  entityId?: string;
  summary: string;
  canRestore?: boolean;
}

export interface AdminUserProfile {
  email: string;
  updatedAt: string;
  lastLoginAt?: string;
}
