import React, { useEffect, useRef, useState } from "react";
import { Box, Text, HStack, Icon, VStack, Spacer } from "@chakra-ui/react";
import { FaChartLine, FaChevronDown, FaChevronUp } from "react-icons/fa";
import { useRouter } from "next/router";

const items = [
  "STM32G071G8U6",
  "ISL8012IRZ-T",
  "SN74LVC07ARGYR",
  "ALSR10R5000FE12",
  "MCR10EZHF3000",
];

const AutoRankingSlideToggle = () => {
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const containerRef = useRef(null);
  const router = useRouter();

  // 순위가 멈추게 하기 위함
  // useEffect(() => {
  //   if (!expanded) {
  //     const id = setInterval(() => {
  //       setIndex((prev) => (prev + 1) % items.length);
  //     }, 2500);
  //     return () => clearInterval(id);
  //   }
  // }, [expanded]);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % items.length);
    }, 2500);
    return () => clearInterval(id);
  }, []);

  return (
    <Box position="relative" w="100%" mt="6px" ref={containerRef}>
      {/* 메인 박스 */}
      <Box
        w="100%"
        px={4}
        py={3}
        border="1px solid #CBD5E0"
        bg="white"
        p="6px 15px"
        cursor="pointer"
        userSelect="none"
        onClick={() => setExpanded((prev) => !prev)}
      >
        <HStack spacing={2} h="24px">
          <Icon as={FaChartLine} color="gray.600" boxSize={4} />
          {/* <Text fontSize="sm" fontWeight="bold">
            인기 부품
          </Text> */}
          {!expanded && (
            <>
              <Text fontSize="sm" fontWeight="bold">
                {index + 1}
              </Text>
              <Box
                key={index}
                animation="slideUp 0.4s ease"
                whiteSpace="nowrap"
                minW="150px"
              >
                <Text fontSize="sm">{items[index]}</Text>
              </Box>
            </>
          )}
          <Spacer />
          <Box
            display="flex"
            alignItems="center"
            justifyContent="center"
            w="24px"
            h="24px"
          >
            <Icon
              as={expanded ? FaChevronUp : FaChevronDown}
              color="gray.500"
              boxSize={4}
            />
          </Box>
        </HStack>
      </Box>

      {/* 리스트가 아래에 뜨도록 */}
      {expanded && (
        <Box
          position="absolute"
          top="100%"
          mt={2}
          left={0}
          w="100%"
          bg="white"
          boxShadow="md"
          border="1px solid #CBD5E0"
          borderRadius="md"
          zIndex={10}
        >
          <VStack align="stretch" spacing={1} p={3}>
            {items.map((item, i) => (
              <HStack key={i} spacing={3}>
                <Text fontSize="sm" fontWeight="bold" w="20px">
                  {i + 1}
                </Text>
                <Box
                  as="a"
                  href={`/search/lists?keyword=${encodeURIComponent(item)}`}
                  textAlign="left"
                  fontSize="sm"
                  w="100%"
                  _focus={{ outline: "none" }}
                  _active={{ bg: "transparent" }}
                  _hover={{ bg: "gray.50" }}
                >
                  {item}
                </Box>
              </HStack>
            ))}
          </VStack>
        </Box>
      )}

      <style jsx>{`
        @keyframes slideUp {
          0% {
            transform: translateY(100%);
            opacity: 0;
          }
          100% {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `}</style>
    </Box>
  );
};

export default AutoRankingSlideToggle;
