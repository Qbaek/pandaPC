/* eslint-disable @next/next/no-html-link-for-pages */
import { Box, Flex, Heading, Center } from "@chakra-ui/react";
import { useEffect, useState, useCallback } from "react";

export function EventBoard() {
  useEffect(() => {}, []);

  return (
    <>
      <Box
        className="center"
        style={{
          width: "100%",
          maxWidth: "1400px",
        }}
      >
        <Box>
          <Box>
            {/* <Heading className="service-title">이벤트</Heading> */}
            <Box>
              <img src="../images/event/event_01.png" />
            </Box>
            <Box>
              <a className="event_btn" href="/auth/register">
                회원가입
              </a>
            </Box>
          </Box>
        </Box>
      </Box>
    </>
  );
}
