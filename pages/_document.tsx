import Document, { DocumentContext, Head, Html, Main, NextScript } from "next/document";
import React from "react";
import Script from "next/script";

class MyDocument extends Document {
   static async getInitialProps(ctx: DocumentContext) {
      const initialProps = await Document.getInitialProps(ctx);
      return { ...initialProps };
   }

   render() {
      return (
         <Html lang="en" suppressHydrationWarning>
            <Head>
               {/* No <title> or description here. _document tags can't be
                   overridden by next/head, so every page would ship a second,
                   identical description. The fallback lives in _app.tsx. */}

               <link rel="icon" href="/favicon.ico" sizes="any" />
               <link rel="apple-touch-icon" href="/apple-touch-icon.png" />

               {/* gtag.js is loaded on every page (see <Script> below). */}
               <link rel="preconnect" href="https://www.googletagmanager.com" />

               {/* Share preview tags (og:, twitter:) live in _app.tsx with a
                   key each, so a page can replace them. Tags here cannot be
                   overridden and would be sent twice. */}
            </Head>
            <body>
               <Main />
               <NextScript />
            <Script
                      strategy="afterInteractive"
                      src="https://www.googletagmanager.com/gtag/js?id=G-80CZZG1HG5"
                    />
                    <Script
                      id="google-analytics"
                      strategy="afterInteractive"
                    >
                      {`
                        // Only the live site reports to Google Analytics. On
                        // localhost, previews and any other host, this official
                        // opt-out flag stops every hit (page views and events),
                        // so test traffic never reaches the reports.
                        if (!/^(www\\.)?codealgoacademy\\.com$/.test(window.location.hostname)) {
                          window['ga-disable-G-80CZZG1HG5'] = true;
                        }
                        window.dataLayer = window.dataLayer || [];
                        function gtag(){dataLayer.push(arguments);}
                        gtag('js', new Date());
                        gtag('config', 'G-80CZZG1HG5', {
                          page_path: window.location.pathname,
                        });
                      `}
                    </Script>
            </body>
         </Html>
      );
   }
}

export default MyDocument;
