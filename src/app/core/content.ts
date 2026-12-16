import { httpResource } from '@angular/common/http';
import { computed, inject, Injectable, linkedSignal, Signal, signal } from '@angular/core';
import { Lang, Language, LANGUAGES, linksOf } from './lang';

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
  /** Identifies the area, the same in every language. */
  slug: string;
  /** The area's own page; without it the area has no page and only appears on the home page. */
  page?: {
    /** Last part of the page's address in each language, e.g. `fisioterapia-pelvica` in `/areas/fisioterapia-pelvica`. */
    path: Record<Language, string>;
    /** `<title>` and meta description. */
    title: string;
    description: string;
  };
  title: string;
  description: string;
  icon: string;
  /** Line drawing for the card, shown whole on the colour of its own paper. */
  image: ImageRef;
  /** What the details dialog shows instead of the drawing: a silent video or, without one, a photo. */
  video?: ImageRef & { poster: string };
  photo?: ImageRef;
  paragraphs: string[];
  /** Heading and entries of the bullet list, e.g. "Em que situações pode ajudar?". */
  listTitle?: string;
  items?: string[];
  closing?: string;
  /** Original social media post about this area. */
  post?: string;
}

/** A photo of the clinic, from `db/<language>/gallery.json`. */
export interface GalleryItem extends ImageRef {
  title: string;
  description: string;
}

/**
 * One of the latest Instagram posts, from `db/instagram.json`. That file and the pictures in
 * `public/assets/media/instagram/` are rewritten by `scripts/fetch-instagram.mjs`.
 */
export interface InstagramPost {
  id: string;
  type: 'image' | 'video';
  /** Local copy of the picture (the cover, for a video or an album). */
  image: string;
  caption: string;
  alt: string | null;
  link: string;
}

export interface TeamMember {
  id: number;
  name: string;
  specialty: string;
  description: string;
  /** `null` shows a placeholder until there is a photo. */
  image: string | null;
  /** Registered name, professional body and licence number, required for health professionals (Regulamento ERS n.º 1058/2016). */
  fullName: string | null;
  professionalBody: string | null;
  professionalId: string | null;
}

export interface ContactInfo {
  address: string;
  /** The same address in the parts search engines ask for (schema.org PostalAddress). */
  postalAddress: Record<string, string>;
  phone: string;
  whatsapp: string;
  email: string;
  /** `null` means closed. */
  hours: { weekdays: string; saturday: string; sunday: string | null };
  mapsQuery: string;
  /** Google Maps Platform browser key and the clinic's Place ID; `null` until configured. */
  google: { apiKey: string | null; placeId: string | null };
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
  /** Physiotherapist in charge of the unit (Portaria n.º 88/2024/1, art. 15). */
  technicalDirector: string | null;
  privacyEmail: string;
  lastUpdated: string;
  /** Who made the website. */
  author: ExternalLink;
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
 * Every piece of interface text (labels, headings, messages), from `db/<language>/ui.json`.
 * The type is read from the file itself, so a text that is missing there fails the build;
 * `translations.spec.ts` checks that the other languages have the same texts.
 */
export type UiText = typeof import('../../../db/pt/ui.json');

/** Replaces `{token}` placeholders in a text from the JSON content. */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

/** Router link of an area's page, or `null` when it has none. */
export function areaLink(area: ClinicalArea, language: Language): string | null {
  return area.page ? `/${LANGUAGES[language].areas}/${area.page.path[language]}` : null;
}

export function whatsappUrl(phone: string, message: string): string {
  return `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
}

/**
 * Static site content, served from `db/`. Files with text exist once per language
 * (`db/pt/` and `db/en/`) and follow the language of the page; the files directly in `db/` are shared.
 * Each signal is `undefined` / empty until its file has loaded (or if it fails).
 */
@Injectable({ providedIn: 'root' })
export class Content {
  private readonly lang = inject(Lang);

  readonly ui = one<UiText>('ui');
  readonly site = one<Site>('site');
  readonly stats = list<Stat>('stats');
  readonly areas = list<ClinicalArea>('clinical-areas');
  readonly gallery = list<GalleryItem>('gallery');
  readonly instagram = list<InstagramPost>('instagram', SHARED);
  readonly team = list<TeamMember>('team');
  readonly contact = one<ContactInfo>('contact-info', SHARED);
  readonly social = list<SocialLink>('social-media', SHARED);
  readonly legal = one<LegalInfo>('legal', SHARED);

  /** WhatsApp chat with the clinic, opened with the general booking message. */
  readonly whatsapp = computed(() => {
    const contact = this.contact();
    const ui = this.ui();
    return contact && ui ? whatsappUrl(contact.whatsapp, ui.common.whatsappMessage) : null;
  });

  /** The area whose page is being shown. */
  readonly area = computed(() => {
    const path = this.lang.areaPath();
    return path ? this.areas().find((area) => area.page?.path[this.lang.current()] === path) : undefined;
  });

  /** Router link of the current page in each language; `null` when the page is not a translatable one (404). */
  readonly alternates = computed<Record<Language, string> | null>(() => {
    const area = this.area();
    const page = this.lang.page() ?? '';
    const link = (language: Language) =>
      area ? areaLink(area, language) : (linksOf(language) as Record<string, string | undefined>)[page];
    const pt = link('pt');
    const en = link('en');
    return pt && en ? { pt, en } : null;
  });
}

/** Marks a file that has no text to translate and is the same for every language. */
const SHARED = false;

/**
 * Loads `db/<language>/<name>.json` in the language of the page (or the shared `db/<name>.json` when
 * `translated` is false); must be called in an injection context.
 */
export function one<T>(name: string, translated = true): Signal<T | undefined> {
  const lang = inject(Lang);
  const resource = httpResource<T>(() => `db/${translated ? lang.config().folder : ''}${name}.json`);
  // On a language change the previous texts stay until the new ones arrive, so the page does not collapse.
  return linkedSignal<T | undefined, T | undefined>({
    source: () => (resource.hasValue() ? resource.value() : undefined),
    computation: (value, previous) => value ?? previous?.value,
  });
}

function list<T>(name: string, translated = true): Signal<T[]> {
  const item = one<T[]>(name, translated);
  return computed(() => item() ?? []);
}

/** Cross-component UI state for the single-page journey. */
@Injectable({ providedIn: 'root' })
export class UiState {
  /** Id of the home section currently in view (drives the header highlight). */
  readonly activeSection = signal<string | null>(null);
  /** Area the visitor asked to book, from its page or its details dialog. */
  readonly requestedArea = signal<string | null>(null);
}
