import { Html, Head, Main, NextScript } from "next/document";
import MetaTags from "../components/metatags";

export default function Document() {
  return (
    <Html>
      <Head>
        <MetaTags></MetaTags>
        <link
          rel="alternate"
          href="https://pandaparts.co.kr/"
          hrefLang="ko-KR"
        />
        <link
          rel="alternate"
          href="https://pandaparts.co.kr/en"
          hrefLang="en-US"
        />
        <link
          rel="alternate"
          href="https://pandaparts.co.kr/en"
          hrefLang="x-default"
        />
        {/* xeicon 링크 연결 */}
        <link
          rel="stylesheet"
          href="//cdn.jsdelivr.net/npm/xeicon@2.3.3/xeicon.min.css"
        ></link>
        {/* fontAwesome 링크 연결 */}
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.8.2/css/all.min.css"
        />
        <script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
        <script type="text/javascript" src="/pandparts_mall.js"></script>
        <script
          type="text/javascript"
          src="https://iniweb.inicis.com/js/auth.js"
        ></script>

        {/* <script type="application/javascript">
        onLoad={() =>
          //console.log(`script loaded correctly, window.FB has been populated`)
          window.alert('samp 함수 실행')
        }
        </script> */}
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
