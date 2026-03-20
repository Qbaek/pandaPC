import React from "react";

export default function Footer({ footerContent }) {
  return (
    <footer>
      {footerContent ? (
        footerContent
      ) : (
        <>
          <h1>Footer Component</h1>
        </>
      )}
    </footer>
  );
}
