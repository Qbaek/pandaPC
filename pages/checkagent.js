/* eslint-disable @next/next/inline-script-id */
import IndexLayout from "../components/index_layout";
import React, { useState, useEffect } from "react";
import Script from "next/script";
import axios from "axios";

import { Box } from "@chakra-ui/react";

export default function CheckAgent() {
  const [ip, setIP] = useState("");

  //creating function to load ip address from the API
  const getData = async () => {
    const res = await axios.get("https://geolocation-db.com/json/");
    setIP(res.data.IPv4);
  };

  useEffect(() => {
    //passing getData method to the lifecycle method
    getData();
  }, []);

  return (
    <IndexLayout>
      <Box className="center" marginBottom={30}>
        <div id="window-info">
          <div>
            사용자의 IP: <span>{ip}</span>
          </div>
          <div>
            사용자의 에이전트: <span id="w-i-userAgent"></span>
          </div>
          <div>
            사용자의 언어: <span id="w-i-language"></span>
          </div>
          <div>
            웹 브라우저 창의 폭(너비): <span id="w-i-width"></span>
          </div>
          <div>
            웹 브라우저 창의 높이: <span id="w-i-height"></span>
          </div>
        </div>
      </Box>

      <Script>
        document.getElementById('w-i-userAgent').textContent =
        window.navigator.userAgent;
        document.getElementById('w-i-language').textContent =
        window.navigator.language;
        document.getElementById('w-i-width').textContent = window.screen.width;
        document.getElementById('w-i-height').textContent =
        window.screen.height;
      </Script>
    </IndexLayout>
  );
}
