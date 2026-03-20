import styles from "../styles/Home.module.css";
import NoHeaderLayout from "../components/no_header_layout";
import React from "react";
import { Center } from "@chakra-ui/react";
import Script from "next/script";

export default function NoIE() {
  return (
    <NoHeaderLayout>
      <div className={styles.special}>
        <div className={styles.rowrow}>
          <Center>
            <img src="/images/no_IE.png"></img>
          </Center>
        </div>
      </div>
      <Script
        id="show-"
        dangerouslySetInnerHTML={{
          __html:
            `window.location = 'microsoft-edge:'` + process.env.PANDA_LIVE_URL,
        }}
      />
    </NoHeaderLayout>
  );
}
