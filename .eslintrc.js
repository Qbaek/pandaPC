module.exports = {
  root: true,
  env: {
    browser: true,
    es6: true,
  },
  extends: "next",
  rules: {
    "react/no-unescaped-entities": "off",
    "@next/next/no-page-custom-font": "off",
    "next/inline-script-id": "off",
    "react/jsx-key": "off",
    "@next/next/no-img-element": "off",
    "react-hooks/exhaustive-deps": "off",
    "jsx-a11y/alt-text": "off",
  },
};
