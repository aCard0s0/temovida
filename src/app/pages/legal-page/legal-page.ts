import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Content, fill, LegalDocument, LegalPages, one } from '../../core/content';
import { Lang } from '../../core/lang';

@Component({
  selector: 'app-legal-page',
  imports: [RouterLink, DatePipe],
  templateUrl: './legal-page.html',
  styleUrl: './legal-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LegalPage {
  /** Key of the document in `db/<language>/legal-pages.json`, bound from route data. */
  readonly page = input.required<string>();

  private readonly content = inject(Content);
  private readonly pages = one<LegalPages>('legal-pages');
  protected readonly t = this.content.ui;
  protected readonly lang = inject(Lang);
  protected readonly legal = this.content.legal;

  /** Values available as `{token}` placeholders inside the legal texts. */
  private readonly tokens = computed<Record<string, string>>(() => {
    const legal = this.legal();
    const contact = this.content.contact();
    const site = this.content.site();
    const MISSING = this.t()?.legalPage.missing ?? '';
    return {
      entidade: legal?.companyName ?? site?.name ?? MISSING,
      forma: legal?.legalForm ?? MISSING,
      nipc: legal?.nipc ?? MISSING,
      sede: legal?.registeredOffice ?? contact?.address ?? MISSING,
      registo: legal?.commercialRegistry ?? MISSING,
      capital: legal?.shareCapital ?? MISSING,
      ers: legal?.ersRegistration ?? MISSING,
      licenca: legal?.ersLicence ?? MISSING,
      morada: contact?.address ?? MISSING,
      telefone: contact?.phone ?? MISSING,
      email: contact?.email ?? MISSING,
      emailPrivacidade: legal?.privacyEmail ?? contact?.email ?? MISSING,
      ral: legal?.adr.label ?? MISSING,
      ralUrl: legal?.adr.url ?? MISSING,
      livroUrl: legal?.complaintsBook.url ?? MISSING,
    };
  });

  protected readonly document = computed<LegalDocument | undefined>(() => {
    const doc = this.pages()?.[this.page()];
    if (!doc) {
      return undefined;
    }
    const tokens = this.tokens();
    const missing = this.t()?.legalPage.missing;
    const fillTokens = (text: string) => fill(text, tokens);
    return {
      title: doc.title,
      intro: fillTokens(doc.intro),
      sections: doc.sections.map((s) => ({
        heading: s.heading,
        paragraphs: s.paragraphs?.map(fillTokens),
        // An identification line with no value yet (e.g. the operating licence) is left out.
        items: s.items?.map(fillTokens).filter((item) => !missing || !item.includes(missing)),
      })),
    };
  });
}
