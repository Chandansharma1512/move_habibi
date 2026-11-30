import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

/** SPA shell defaults; per-route title/meta/hreflang update via `SeoHead` after hydration. */
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <meta
          name="description"
          content="Move Habibi — Every ride has a next. UAE car marketplace for private sellers and dealers."
        />
        <meta property="og:site_name" content="Move Habibi" />
        <meta property="og:type" content="website" />
        <meta name="theme-color" content="#0B1215" />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: responsiveBackground }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

const responsiveBackground = `
body {
  background-color: #E8EEF0;
}
`;
