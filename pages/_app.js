import "../styles/globals.css";
import "../styles/index.css";
import "../styles/en.css";
import "../styles/components/footer.css";
import "../styles/en/market.css";
import "../styles/en/mypage.css";
import "../styles/en/quote.css";
import "../styles/components/menu.css";
import "../styles/pages/parts/view.css";
import "../styles/pages/market/index.css";
import "../styles/components/viewport.css";
import "../styles/components/hover.css";
import "../styles/components/background.css";
import "../styles/custume/xeicon.css";
import "../styles/custume/xeicon.min.css";

import nookies from "nookies";
import { anonymous, checkApproved } from "../provider/auth";
import { GetCartCnt, GetQuoteCnt } from "../pages/api/cart";
import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
import { useRouter } from "next/router";
import React, { useEffect } from "react";
import Script from "next/script";
import * as ga from "../components/ga";
import { RecoilRoot } from "recoil";
import { DefaultSeo } from "next-seo";
import Analytics from "analytics";
import googleTagManager from "@analytics/google-tag-manager";
import { NextSeo } from "next-seo";
import { UserContext } from "../context/UserContext"; // ✅ 경로 맞게
import { QuoteContext } from "../context/QuoteContext";
import { CartContext } from "../context/CartContext";

const analytics = Analytics({
  app: "awesome-app",
  plugins: [
    googleTagManager({
      containerId: "GTM-5J3QDV69",
    }),
  ],
});

/* Track a page view */
analytics.page();

/* Track a custom event */
analytics.track("cartCheckout", {
  item: "pink socks",
  price: 20,
});

config.autoAddCss = false;

const cookieOptions = {
  path: "/",
  sameSite: "none",
  maxAge: 365 * 24 * 60 * 60,
  secure: true,
};

function MyApp({ Component, pageProps }) {
  const router = useRouter();
  const { userInfo, cartCnt, quoteCnt } = pageProps;

  // title이 제공되지 않았을때 기본으로 사용할 제목
  const defaultTitle = router.pathname.includes("/en")
    ? "PandaParts"
    : "판다파츠";

  const titleName = router.pathname.includes("/en")
    ? "Easy RFQ & Fast Quoting Service - PandaParts"
    : "전자부품 1등 쇼핑몰 판다파츠";

  const keywords = router.pathname.includes("/en")
    ? "Pandaparts, Electronic Components, pandaparts ecommerce platform, ondaparts sourcing platform, electronic components distributor, octopart, findchips, digikey, mouser, arrow, future, element14, verical, tti, Rochester, broker forum, ic source, TI, TE, XILINX, INTEL, ALTERA, Amphenol, IDT, ON SEMI, Infineon, NXP, Analog Devices, Harting, Nvdia, Raspberry pi, Arduino, DF Robot, Sparkfun"
    : "전자부품 쇼핑몰, 전자부품 사이트, 전자부품 대리점, 전자 부품 공인 유통사, 전자부품 견적, 데이터시트, 실 재고, 마우저, mouser, 디지키, digikey, 애로우, arrow, 로체스터, rochester, 올파츠, allparts, octopart, findchips, 디바이스마트, 엘레파츠, 아이씨뱅크, 아이씨뱅큐, TI, TE, XILINX, INTEL, ALTERA, IDT, ON SEMI, Infineon, NXP, Analog Devices, Nvdia, 젯슨나노, 라즈베리파이, Raspberry pi, 아두이노, Arduino, DF Robot, Sparkfun";

  const description = router.pathname.includes("/en")
    ? "PandaParts : Search and request confidently with seller's inventory data on panda-marketplace built for trust."
    : "전자부품 쇼핑몰, 전자부품 이커머스, 글로벌 유통사 최대 제휴, 자동 견적, 정품 판매, 실시간 가격비교, 실재고, 전자부품 대리점, 항공특송";

  const canonical = router.pathname.includes("/en")
    ? "https://pandaparts.co.kr/en"
    : "https://pandaparts.co.kr/";

  const openGraph = router.pathname.includes("/en")
    ? {
        type: "website",
        locale: "en_US",
        url: "https://pandaparts.co.kr/en",
        site_name: "PandaParts",
        title: "PandaParts",
        description:
          "PandaParts : Search and request confidently with seller's inventory data on panda-marketplace built for trust.",
      }
    : {
        type: "website",
        locale: "ko_KR",
        url: "https://pandaparts.co.kr",
        site_name: "판다파츠",
        title: "판다파츠",
        description:
          "전자부품 쇼핑몰, 전자부품 이커머스, 글로벌 유통사 최대 제휴, 자동 견적, 정품 판매, 실시간 가격비교, 실재고, 전자부품 대리점, 항공특송",
      };

  useEffect(() => {
    const handleRouteChange = (url) => {
      ga.pageview(url);
    };
    router.events.on("routeChangeComplete", handleRouteChange);
    return () => {
      router.events.off("routeChangeComplete", handleRouteChange);
    };
  }, [router.events]);

  return (
    <>
      <Script
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${ga.GA_TRACKING_ID}`}
      />
      <Script
        id="gtag-init"
        strategy="lazyOnload"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${ga.GA_TRACKING_ID}', {
              page_path: window.location.pathname,
            });
          `,
        }}
      />
      <RecoilRoot>
        <NextSeo
          title={titleName}
          defaultTitle={defaultTitle}
          description={description}
          additionalMetaTags={[
            {
              name: "keywords",
              content: keywords,
            },
          ]}
          openGraph={openGraph}
          canonical={canonical}
          languageAlternates={[
            { href: "https://pandaparts.co.kr/en", hrefLang: "en-US" },
            { href: "https://pandaparts.co.kr", hrefLang: "ko-KR" },
            { href: "https://pandaparts.co.kr/en", hrefLang: "x-default" }, // 미국과 한국이 아니면 영어 버전을 기본으로 설정
          ]}
        />
        <UserContext.Provider value={userInfo}>
          <CartContext.Provider value={cartCnt}>
            <QuoteContext.Provider value={quoteCnt}>
              <Component {...pageProps} />
            </QuoteContext.Provider>
          </CartContext.Provider>
        </UserContext.Provider>
      </RecoilRoot>
    </>
  );
}

MyApp.getInitialProps = async (context) => {
  const { ctx, Component } = context; // next에서 넣어주는 context
  let pageProps = {};

  const { token, isLogin } = nookies.get(ctx);
  // SSR 환경일 때만 서버사이드에서 쿠키를 넣어주고, 클라이언트 환경일 때는 넣지 않음
  if (!isLogin || !token || token === "undefined") {
    //로그인이 안되어 있으면 해당 데이터 심기
    // 토큰 데이터 가지고 오기
    try {
      nookies.set(ctx, "isLogin", Number(0), cookieOptions);
      const token = await anonymous();
      nookies.set(ctx, "token", token, cookieOptions);
    } catch (e) {
      throw new Error("쿠키 심기 또는 토큰 심기 오류 발생");
    }
  }
  if (Component.getInitialProps) {
    pageProps = await Component.getInitialProps(ctx);
  }

  const userInfo = await checkApproved(token);
  const cartCnt = token === undefined ? 0 : await GetCartCnt(token);
  const quoteCnt = token === undefined ? 0 : await GetQuoteCnt(token);

  return {
    pageProps: {
      ...pageProps,
      userInfo,
      cartCnt,
      quoteCnt,
    },
  };
};

export default MyApp;
