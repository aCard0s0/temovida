import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Consent } from '../../core/consent';
import { Content } from '../../core/content';
import { Fill } from '../../core/fill';
import { Lang } from '../../core/lang';
import { Reveal } from '../../core/reveal';

/** The parts of a Places API (New) "Place Details" response used here. */
export interface GooglePlace {
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: GoogleReview[];
}

export interface GoogleReview {
  /** Resource name, unique per review. */
  name: string;
  rating: number;
  relativePublishTimeDescription: string;
  text?: { text: string };
  authorAttribution: { displayName: string; uri: string; photoUri?: string };
}

/**
 * Google rating and latest reviews of the clinic, read in the visitor's browser
 * from the Places API once they have accepted Google content. Renders nothing
 * until an API key and a Place ID are set in `db/contact-info.json`.
 */
@Component({
  selector: 'app-reviews',
  imports: [RouterLink, Reveal, Fill],
  templateUrl: './reviews.html',
  styleUrl: './reviews.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Reviews {
  protected readonly consent = inject(Consent);
  private readonly content = inject(Content);
  protected readonly lang = inject(Lang);
  private readonly contact = this.content.contact;
  protected readonly t = this.content.ui;

  protected readonly config = computed(() => {
    const google = this.contact()?.google;
    return google?.apiKey && google.placeId ? { apiKey: google.apiKey, placeId: google.placeId } : null;
  });

  private readonly place = httpResource<GooglePlace>(() => {
    const config = this.config();
    // Google's terms do not allow storing reviews, so they are always read live.
    return config && this.consent.google()
      ? {
          url: `https://places.googleapis.com/v1/places/${encodeURIComponent(config.placeId)}`,
          params: { fields: 'rating,userRatingCount,googleMapsUri,reviews', languageCode: this.lang.config().locale, key: config.apiKey },
        }
      : undefined;
  });

  protected readonly loading = this.place.isLoading;

  /** Overall rating; `null` while loading, on error, or when the listing has no ratings yet. */
  protected readonly summary = computed(() => {
    const place = this.place.hasValue() ? this.place.value() : undefined;
    const locale = this.lang.config().locale;
    if (!place?.rating || !place.userRatingCount) {
      return null;
    }
    return {
      rating: place.rating,
      label: place.rating.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
      count: place.userRatingCount,
    };
  });

  protected readonly reviews = computed(() =>
    this.place.hasValue() ? (this.place.value().reviews ?? []).filter((review) => review.text?.text) : [],
  );

  protected readonly reviewsLink = computed(() => {
    const config = this.config();
    const live = this.place.hasValue() ? this.place.value().googleMapsUri : undefined;
    return live ?? (config ? `https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(config.placeId)}` : null);
  });

  protected readonly writeReviewLink = computed(() => {
    const config = this.config();
    return config ? `https://search.google.com/local/writereview?placeid=${encodeURIComponent(config.placeId)}` : null;
  });
}
