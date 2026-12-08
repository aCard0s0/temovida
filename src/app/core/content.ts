import { httpResource } from '@angular/common/http';
import { computed, Injectable, Signal, signal } from '@angular/core';

export interface ImageRef {
  src: string;
  alt: string;
}

export interface Site {
  name: string;
  tagline: string[];
  url: string;
  description: string;
  hero: { title: string; lead: string; image: ImageRef };
}

export interface Stat {
  number: string;
  title: string;
  description: string;
}

export interface ClinicalArea {
  slug: string;
  title: string;
  description: string;
  icon: string;
  /**
   * Picture for the card and the details dialog. A photo is cropped to fill (`position` is the CSS
   * object-position of the crop); an `illustration` is a line drawing shown whole on its own background.
   */
  image?: ImageRef & { position?: string; illustration?: boolean };
  paragraphs: string[];
  /** Heading and entries of the bullet list, e.g. "Em que situações pode ajudar?". */
  listTitle?: string;
  items?: string[];
  closing?: string;
  /** Original social media post about this area. */
  post?: string;
}

/**
 * One slide of the gallery carousel.
 * - `image`: `src` is the picture.
 * - `video` with `src`: plays inline (`poster` is the still shown before playing).
 * - `video` without `src`: shows the `poster` and opens `link` (e.g. an Instagram reel).
 */
export interface GalleryItem {
  type: 'image' | 'video';
  src?: string;
  poster?: string;
  alt: string;
  title?: string;
  description?: string;
  /** External page for this item, such as the original social media post. */
  link?: string;
  source?: 'instagram' | 'facebook';
}

export interface TeamMember {
  id: number;
  name: string;
  specialty: string;
  description: string;
  image: string;
  /** Professional body (e.g. "Ordem dos Fisioterapeutas") and licence number. */
  professionalBody: string | null;
  professionalId: string | null;
}

export interface ContactInfo {
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  hours: { weekdays: string; saturday: string; sunday: string };
  mapsQuery: string;
  /** Google Maps Platform browser key and the clinic's Place ID; `null` until configured. */
  google: { apiKey: string | null; placeId: string | null };
  whatsappMessage: string;
}

export interface SocialLink {
  name: string;
  icon: string;
  url: string;
}

export interface ExternalLink {
  label: string;
  url: string;
}

/** Legal identification of the business. `null` means "not provided yet". */
export interface LegalInfo {
  companyName: string | null;
  legalForm: string | null;
  nipc: string | null;
  registeredOffice: string | null;
  commercialRegistry: string | null;
  shareCapital: string | null;
  ersRegistration: string | null;
  ersLicence: string | null;
  clinicalDirector: string | null;
  privacyEmail: string;
  lastUpdated: string;
  complaintsBook: ExternalLink;
  regulator: ExternalLink;
  adr: ExternalLink;
}

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  items?: string[];
}

export interface LegalDocument {
  title: string;
  intro: string;
  sections: LegalSection[];
}

export type LegalPages = Record<string, LegalDocument>;

/**
 * Every piece of interface text (labels, headings, messages), from `db/ui.json`.
 * The type is read from the file itself, so a text that is missing there fails the build.
 */
export type UiText = typeof import('../../../db/ui.json');

/** Replaces `{token}` placeholders in a text from the JSON content. */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

export function whatsappUrl(phone: string, message: string): string {
  return `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
}

/**
 * Static site content, served from `db/*.json`.
 * Each signal is `undefined` / empty until its file has loaded (or if it fails).
 */
@Injectable({ providedIn: 'root' })
export class Content {
  readonly ui = one<UiText>('ui');
  readonly site = one<Site>('site');
  readonly stats = list<Stat>('stats');
  readonly areas = list<ClinicalArea>('clinical-areas');
  readonly gallery = list<GalleryItem>('gallery');
  readonly team = list<TeamMember>('team');
  readonly contact = one<ContactInfo>('contact-info');
  readonly social = list<SocialLink>('social-media');
  readonly legal = one<LegalInfo>('legal');
}

/** Loads `db/<name>.json`; must be called in an injection context. */
export function one<T>(name: string): Signal<T | undefined> {
  const resource = httpResource<T>(() => `db/${name}.json`);
  return computed(() => (resource.hasValue() ? resource.value() : undefined));
}

function list<T>(name: string): Signal<T[]> {
  const item = one<T[]>(name);
  return computed(() => item() ?? []);
}

/** Cross-component UI state for the single-page journey. */
@Injectable({ providedIn: 'root' })
export class UiState {
  /** Id of the home section currently in view (drives the header highlight). */
  readonly activeSection = signal<string | null>(null);
  /** Area the visitor asked to book from the details dialog. */
  readonly requestedArea = signal<string | null>(null);
}
