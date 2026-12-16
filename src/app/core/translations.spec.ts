import ptAreas from '../../../db/pt/clinical-areas.json';
import enAreas from '../../../db/en/clinical-areas.json';
import enGallery from '../../../db/en/gallery.json';
import enLegalPages from '../../../db/en/legal-pages.json';
import enSite from '../../../db/en/site.json';
import enStats from '../../../db/en/stats.json';
import enTeam from '../../../db/en/team.json';
import enUi from '../../../db/en/ui.json';
import ptGallery from '../../../db/pt/gallery.json';
import ptLegalPages from '../../../db/pt/legal-pages.json';
import ptSite from '../../../db/pt/site.json';
import ptStats from '../../../db/pt/stats.json';
import ptTeam from '../../../db/pt/team.json';
import ptUi from '../../../db/pt/ui.json';
import { languageOf } from './lang';

/** Fields that are data rather than text, so they must be identical in every language. */
const SAME = new Set(['slug', 'id', 'icon', 'src', 'post', 'url', 'number', 'mobileOnly', 'image', 'poster', 'fullName', 'professionalBody', 'professionalId', 'pt', 'en']);

const tokens = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort().join();

/** Lists where `en` differs from `pt` in shape, in data fields or in `{token}` placeholders. */
function differences(pt: unknown, en: unknown, path: string, key = ''): string[] {
  if (Array.isArray(pt) && Array.isArray(en)) {
    return pt.length === en.length
      ? pt.flatMap((item, i) => differences(item, en[i], `${path}[${i}]`, key))
      : [`${path}: ${pt.length} entries in pt, ${en.length} in en`];
  }
  if (pt && en && typeof pt === 'object' && typeof en === 'object' && !Array.isArray(pt) && !Array.isArray(en)) {
    const a = pt as Record<string, unknown>;
    const b = en as Record<string, unknown>;
    return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) =>
      k in a && k in b ? differences(a[k], b[k], `${path}.${k}`, k) : [`${path}.${k}: missing in ${k in a ? 'en' : 'pt'}`],
    );
  }
  if (typeof pt !== typeof en) {
    return [`${path}: ${typeof pt} in pt, ${typeof en} in en`];
  }
  if (SAME.has(key) && pt !== en) {
    return [`${path}: must be the same in both languages`];
  }
  if (typeof pt === 'string' && typeof en === 'string' && tokens(pt) !== tokens(en)) {
    return [`${path}: different {tokens}`];
  }
  return [];
}

describe('English content (db/en)', () => {
  const files: [string, unknown, unknown][] = [
    ['ui', ptUi, enUi],
    ['site', ptSite, enSite],
    ['stats', ptStats, enStats],
    ['clinical-areas', ptAreas, enAreas],
    ['gallery', ptGallery, enGallery],
    ['team', ptTeam, enTeam],
    ['legal-pages', ptLegalPages, enLegalPages],
  ];

  for (const [name, pt, en] of files) {
    it(`${name}.json has the same structure as the Portuguese file`, () => {
      expect(differences(pt, en, name)).toEqual([]);
    });
  }
});

describe('Clinical area pages', () => {
  for (const [name, areas] of [['pt', ptAreas], ['en', enAreas]] as const) {
    it(`have their own address, title and description in ${name}`, () => {
      const pages = areas.flatMap(({ page }) => (page ? [page] : []));
      for (const values of [pages.map((p) => p.path[name]), pages.map((p) => p.title), pages.map((p) => p.description)]) {
        expect(new Set(values).size).toBe(pages.length);
      }
      for (const { path, title, description } of pages) {
        expect(path[name]).toMatch(/^[a-z]+(-[a-z]+)*$/);
        expect(title).toContain('Barroselas');
        expect(title.length).withContext(title).toBeLessThanOrEqual(70);
        expect(description.length).withContext(description).toBeLessThanOrEqual(165);
      }
    });
  }
});

describe('languageOf', () => {
  it('reads the language from the first segment of the URL', () => {
    expect(languageOf('/')).toBe('pt');
    expect(languageOf('/politica-de-cookies')).toBe('pt');
    expect(languageOf('/entrada')).toBe('pt');
    expect(languageOf('/en')).toBe('en');
    expect(languageOf('/en#contactos')).toBe('en');
    expect(languageOf('/en/cookie-policy')).toBe('en');
  });
});
