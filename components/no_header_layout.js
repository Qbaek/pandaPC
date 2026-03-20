import { ThemeProvider, CSSReset, theme, Box } from "@chakra-ui/react";
import Footer from "./footer";
import NoHeader from "./no_header";
import React from "react";
import MetaTags from "./metatags";

export default function IndexLayout({ children }) {
  return (
    <>
      <ThemeProvider theme={theme}>
        <CSSReset />
        <MetaTags></MetaTags>
        <NoHeader />
        <Box>
          <main>{children}</main>
        </Box>
      </ThemeProvider>
    </>
  );
}
