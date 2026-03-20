import Head from "next/head";
import { CSSReset } from "@chakra-ui/react";

export default function MetaTags() {
  return (
    <>
      <CSSReset />
      <link rel="shortcut icon" href="/images/index.ico"></link>
      <meta
        name="naver-site-verification"
        content="407eb8f2137215193582e490c9ac857ef915ad75"
      />

      <meta name="msvalidate.01" content="E9D30A680E7796E0689CADC22004A814" />
      <meta
        name="google-site-verification"
        content="H-Djq0pVfuUBz26QKV3CfPSDwsjtRfAab792pfeHVRo"
      />
      <meta name="robots" content="index,follow" />
      <link
        href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR&display=swap"
        rel="stylesheet"
      />
    </>
  );
}
