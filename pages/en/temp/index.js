import { ThemeProvider, theme } from "@chakra-ui/react";
import Header from "../../../components/en/header_temp";
import Footer from "../../../components/en/footer_temp";
import React, { useState } from "react";

export default function IndexLayout() {
  const [footerContent, setFooterContent] = useState(null);

  const _handleFooterDraw = () => {
    const footerElement = (
      <footer>
        <h1>Footer Draw Component</h1>
      </footer>
    );
    setFooterContent(footerElement);
  };

  return (
    <>
      <ThemeProvider theme={theme}>
        <Header drawFooter={_handleFooterDraw} />
        <Footer footerContent={footerContent} />
      </ThemeProvider>
    </>
  );
}
