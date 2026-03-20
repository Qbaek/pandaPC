/* eslint-disable @next/next/no-html-link-for-pages */
import { Box } from "@chakra-ui/react";
import BaseLayout from "../../../components/en/index_layout";
import Link from "next/link";
import { useRouter } from "next/router";
import React, { useState, useEffect } from "react";
import { GetCookie } from "../../../provider/common";

export default function SellerExplain() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(false);

  const moveMarketPlace = async () => {
    router.push("/en");
    return;
  };

  useEffect(() => {
    const checkLoginStatus = async () => {
      const isLogin = await GetCookie("isLogin");
      setIsLogin(Number(isLogin));
    };
    checkLoginStatus();
  }, []);

  return (
    <BaseLayout>
      <Box className="seller_event_wrap">
        <Box className="seller_event_banner_wrap">
          <Box className="seller_event_banner_en"></Box>
        </Box>
        <Box className="seller_event_title_en">
          <h1>Manage My RFQ</h1>
          <p>
            * You can create and manage RFQ for your sourcing requirements and
            receive quotes from the marketplace.
          </p>
        </Box>
        <Box className="seller_event_explain_en">
          <Box className="seller_explain_section">
            <h3>My RFQ</h3>
            <p>
              * Once RFQs are created, verified suppliers may respond to your
              request and submit quotes. <br />
              To view quotes you've received, go to the
              <a
                href={
                  isLogin === 1
                    ? "/en/estimate/lists"
                    : "/en/auth/login?before=/en/estimate/lists"
                }
              >
                My RFQ page.
              </a>
            </p>
          </Box>
          <Box className="seller_explain_section">
            <h3>Create RFQ </h3>
            <p>
              * You can create your RFQ and receive quotes from verified
              suppliers on the platform.{" "}
              <a
                href={
                  isLogin === 1
                    ? "/en/estimate/request?type=manual"
                    : "/en/auth/login?before=/en/estimate/request?type=manual"
                }
              >
                Get started now.
              </a>
            </p>
          </Box>
          <Box className="seller_explain_section">
            <h3> RFQ Cart</h3>
            <p>
              * Search for part number and click Send RFQ. RFQ Cart allows you
              to get quotes of multiple parts at the same time.
            </p>
          </Box>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              moveMarketPlace();
            }}
            style={{
              textAlign: "center",
            }}
            className="goto_marketplacestore"
          >
            Explore
          </a>
        </Box>
      </Box>
    </BaseLayout>
  );
}
