import { FetchBackend, HttpBackend } from '@angular/common/http';
import { ApplicationConfig, inject, mergeApplicationConfig } from '@angular/core';
import { provideServerRendering, RenderMode, ServerRoute, withRoutes } from '@angular/ssr';
import { appConfig } from './app.config';
import { routes } from './app.routes';

const serverRoutes = routes.map(({ path = '' }): ServerRoute =>
  // Unknown addresses get the empty app (`index.csr.html`), which shows the "not found" page.
  path === '**' ? { path, renderMode: RenderMode.Client } : { path, renderMode: RenderMode.Prerender },
);

/** Only used at build time: every page is written as an HTML file, so there is no server to run. */
export const serverConfig: ApplicationConfig = mergeApplicationConfig(appConfig, {
  providers: [
    provideServerRendering(withRoutes(serverRoutes)),
    {
      // While prerendering, Angular finds the files of `db/` only at the root, so with a `--base-href`
      // such as `/temovida/` every page would come out empty.
      provide: HttpBackend,
      useFactory: (): HttpBackend => {
        const backend = inject(FetchBackend);
        return { handle: (request) => backend.handle(request.clone({ url: request.url.replace(/^(https?:\/\/[^/]+)\/.*?(?=db\/)/, '$1/') })) };
      },
    },
  ],
});
