import { Box, Text } from "@chakra-ui/react";
import React, { useState, useEffect } from "react";
import { useSetRecoilState } from "recoil";
import Link from "next/link";
import { useRouter } from "next/router";

export default function EstimateNav() {
  const { pathname } = useRouter();

  return (
    <Box className="eastimate-list_nav">
      <Box className="base_container">
        <Box className="eastimate-list_nav-box">
          <Text
            color={pathname === "/estimate/select" ? "#E53E3E" : null}
            fontSize="16px"
            marginRight="20px"
          >
            <Link href="/estimate/select">견적신청</Link>
          </Text>
          <Text
            color={pathname === "/estimate/select" ? null : "#E53E3E"}
            fontSize="16px"
          >
            <Link href="/estimate/lists">견적내역</Link>
          </Text>
        </Box>
      </Box>
    </Box>
  );
}
