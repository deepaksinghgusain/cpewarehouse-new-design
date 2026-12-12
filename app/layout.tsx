import { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import ApolloWrapper from "@/components/providers/apollo-wrapper";

import { ToastContainer } from 'react-toastify';
import CookieConsent from '@/components/shared/CookieConsent';

import { Inter } from 'next/font/google';
import { getCommonData } from "@/services/common";
import DisableDevTools from "@/components/shared/DisableDevTools";
import FocusFirstInvalidField from "@/components/shared/FocusFirstInvalidField";
import GoogleAnalyticsPageView from "@/components/shared/GoogleAnalyticsPageView";
import ClearBrowserStorage from "@/components/shared/ClearBrowserStorage";

const inter = Inter({ subsets: ['latin'] });
const googleAnalyticsId = process.env.NEXT_PUBLIC_GA_ID;

console.log("googleAnalyticsId", googleAnalyticsId);

export async function generateMetadata(): Promise<Metadata> {
  const response: any = await getCommonData()

  let logo = `${process.env.NEXT_PUBLIC_IMAGE_END_POINT}` + response?.data?.attributes?.headerLogo?.data?.attributes?.url;

  return {
    title: "CPE Warehouse",

    icons: {
      icon: logo
        ? [
          {
            url: logo,
            type: "image/png",
          },
        ]
        : "/favicon.ico",
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ApolloWrapper>
          <>
            <ClearBrowserStorage />
            <FocusFirstInvalidField />
            {children}
            <CookieConsent />
          </>
        </ApolloWrapper>

        {/* <DisableDevTools /> */}

        <Script id="tawk-to-widget" strategy="afterInteractive">
          {`
            var Tawk_API = Tawk_API || {}, Tawk_LoadStart = new Date();
            (function () {
              var s1 = document.createElement("script");
              var s0 = document.getElementsByTagName("script")[0];
              s1.async = true;
              s1.src = "https://embed.tawk.to/6565e3f026949f7911358e0e/1hgb04ppv";
              s1.charset = "UTF-8";
              s1.setAttribute("crossorigin", "*");
              s0.parentNode.insertBefore(s1, s0);
            })();
          `}
        </Script>

        {googleAnalyticsId && (
          <>
            <Script id="google-analytics-init" strategy="beforeInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){window.dataLayer.push(arguments);}
                window.gtag = gtag;
                gtag('js', new Date());
                gtag('config', ${JSON.stringify(googleAnalyticsId)}, { send_page_view: false });
              `}
            </Script>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(googleAnalyticsId)}`}
              strategy="afterInteractive"
            />
            <GoogleAnalyticsPageView />
          </>
        )}

        <ToastContainer
          position="top-center"
          autoClose={3000}
          className="custom-toast-container"
          toastClassName="custom-toast" />
      </body>
    </html>
  );
}
