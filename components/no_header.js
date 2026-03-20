import { Box, Link, Center, Flex, Spacer } from "@chakra-ui/react";
import { Typeahead, withAsync } from "react-bootstrap-typeahead";

const AsyncTypeahead = withAsync(Typeahead);

export default function Header(props) {
  return (
    <>
      <Box className="header">
        <Box bg="" w="1000px" pt={5} pb={5} color="#555" className="top-bar">
          <Flex>
            <Box
              className="top-bar_box"
              colorScheme="black"
              variant="ghost"
              size="md"
              fontSize={14}
              p="0"
            >
              전자부품 온라인 구매 플랫폼 판다파츠
            </Box>
            <Spacer />
          </Flex>
        </Box>
        <Box className="search-bar">
          <Flex color="white" w="1000px" h="80px" className="search-gnb">
            <Center w="200px!important" bg="" paddingRight={15}>
              <Link href="/" className="panda-logo">
                <img src="/images/pandalogo.png" alt="로고" />
              </Link>
            </Center>
          </Flex>
        </Box>
      </Box>
    </>
  );
}
