import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "next-themes";
import Footer from "../components/Footer";
import Navigation from "../components/Navigation";
import { Toaster } from "src/shadcn/sonner";
import { DelayedModal } from "@/components/DelayedModal";
import { ModalProvider } from "../lib/ModalContext";
import Script from "next/script";
import FloatingContactButton from "./ui/ui/FloatingContactButton";

export const metadata: Metadata = {
  title: { default: "Антикоррозийная обработка автомобилей — АванКор", template: "%s — АванКор" },
  description:
    "Профессиональная антикоррозийная обработка автомобилей в Жуковском, Раменском, Люберцах, Балашихе, Бронницах, Коломне, Воскресенске и Москве. Лазерное удаление ржавчины, защита кузова, обработка скрытых полостей. Комплексная антикоррозийная защита для иномарок, грузовиков и седанов.",
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isWorkYandexMetrics = process.env.USE_YANDEX_METRICS === "true";
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.svg" sizes="any" type="image/svg+xml" />
        <link rel="icon" href="/favicon.ico" type="image/x-icon" />
        <link rel="apple-touch-icon" href="/favicon-180x180.png" />
        <meta name="geo.placename" content="Жуковский, Московская область" />
        <meta name="geo.placename" content="Раменское, Московская область" />
        <meta name="geo.placename" content="Коломна, Московская область" />
        <meta name="geo.region" content="RU-MOS" />
        <meta name="yandex-verification" content="f4f1e7aae28f23bb" />
        <meta name="yandex-verification" content="4b4e2a9d98dba841" />
        <meta
          name="google-site-verification"
          content="UQ7pCkrtwsBXJAya8CbV4kDqlryAa_Lq2rc-pGQDE9Y"
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased `}
      >
        {/* botfaqtor: грузим асинхронно после загрузки страницы, чтобы сторонний CDN не блокировал рендер */}
        <Script
          id="botfaqtor"
          strategy="lazyOnload"
          dangerouslySetInnerHTML={{
            __html: `
              window._ab_id_ = 169081;
              var s = document.createElement("script");
              s.src = "https://cdn.botfaqtor.ru/one.js";
              s.async = true;
              document.head.appendChild(s);
            `,
          }}
        />

         <Script
          id="top-mail-ru"
          strategy="lazyOnload"
          dangerouslySetInnerHTML={{
            __html: `
              var _tmr = window._tmr || (window._tmr = []);
              _tmr.push({id: "3759995", type: "pageView", start: (new Date()).getTime()});
              (function (d, w, id) {
                if (d.getElementById(id)) return;
                var ts = d.createElement("script"); ts.type = "text/javascript"; ts.async = true; ts.id = id;
                ts.src = "https://top-fwz1.mail.ru/js/code.js";
                var f = function () {var s = d.getElementsByTagName("script")[0]; s.parentNode.insertBefore(ts, s);};
                if (w.opera == "[object Opera]") { d.addEventListener("DOMContentLoaded", f, false); } else { f(); }
              })(document, window, "tmr-code");
            `,
          }}
        />
        <noscript>
          <div>
            <img
              src="https://top-fwz1.mail.ru/counter?id=3759995;js=na"
              style={{ position: "absolute", left: "-9999px" }}
              alt="Top.Mail.Ru"
            />
          </div>
        </noscript>
        
        {/* Yandex.Metrika counter */}
        {isWorkYandexMetrics ? (
          <>
            <Script
              id="yandex-metrika"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `
              (function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
              m[i].l=1*new Date();k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})
              (window, document, "script", "https://mc.yandex.ru/metrika/tag.js?id=103518836", "ym");

              ym(103518836, "init", {
                ssr: true,
                webvisor: true,
                clickmap: true,
                trackLinks: true,
                accurateTrackBounce: true,
                ecommerce: "dataLayer"
              });
            `,
              }}
            />
            <noscript>
              <div style={{ position: "absolute", left: "-9999px" }}>
                <img src="https://mc.yandex.ru/watch/103518836" alt="" />
              </div>
            </noscript>
          </>
        ) : (
          <></>
        )}
        {/* /Yandex.Metrika counter */}
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          forcedTheme="dark"
        >
          <ModalProvider>
            <DelayedModal />
            <Navigation />
            {children}
            <FloatingContactButton />
            <Footer />
            <Toaster />
          </ModalProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
