// This file sets a custom webpack configuration to use your Next.js app
// with Sentry.
// https://nextjs.org/docs/api-reference/next.config.js/introduction
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

const { withSentryConfig } = require("@sentry/nextjs");

const moduleExports = {
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "header",
            key: "User-Agent",
            value: "(.*Mobile.*)",
          },
          {
            type: "header",
            key: "User-Agent",
            value: "^(?!.*(Googlebot|Google-InspectionTool)).*$",
          },
        ],
        destination: process.env.PANDA_MOBILE_URL + "/:path*",
        permanent: true,
      },
    ];
  },
  reactStrictMode: false,
  env: {
    PANDA_LIVE_URL: process.env.PANDA_LIVE_URL,
    PANDA_TEST_URL: "http://localhost:8080",
    MASTER_URL: process.env.MASTER_URL,
    SEARCH_API_URL: process.env.SEARCH_API_URL,
    PANDA_API_URL: process.env.PANDA_API_URL,
    OLD_PANDA_URL: "https://old.pandaparts.co.kr",
    KAKAO: {
      API_BASE_ADDR: "https://kauth.kakao.com",
      API_KEY: "e61ab016eead512d8d0667e5184344a8",
    },
    NEXT_PUBLIC_GA_ID: "G-16RQN98N2K",
    APP_ENV: process.env.APP_ENV,
    INI_MID1: process.env.INI_MID1,
    INI_MKEY1: process.env.INI_MKEY1,
    INI_MID2: process.env.INI_MID2,
    INI_MKEY2: process.env.INI_MKEY2,
    PRICE_CHANGE: 100,
  },
};

const sentryWebpackPluginOptions = {
  // Additional config options for the Sentry Webpack plugin. Keep in mind that
  // the following options are set automatically, and overriding them is not
  // recommended:
  //   release, url, org, project, authToken, configFile, stripPrefix,
  //   urlPrefix, include, ignore

  silent: true, // Suppresses all logs
  // For all available options, see:
  // https://github.com/getsentry/sentry-webpack-plugin#options.
};

// Make sure adding Sentry options is the last code to run before exporting, to
// ensure that your source maps include changes from all other Webpack plugins
module.exports = withSentryConfig(moduleExports, sentryWebpackPluginOptions);
