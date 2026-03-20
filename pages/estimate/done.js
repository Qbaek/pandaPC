import styles from "../../styles/Home.module.css";
import { BsCheckCircle, BsFillExclamationCircleFill } from "react-icons/bs";
import {
  Link,
  Box,
  Table,
  Tbody,
  Tr,
  Td,
  Th,
  Text,
  Button,
  Input,
  ThemeProvider,
  Center,
} from "@chakra-ui/react";
import React from "react";
import BaseLayout from "../../components/base_layout";
import {
  AlertLocationReplace,
  LocationReplace,
  escapeHtml,
} from "../../provider/common";
import { GetOrderData } from "../../provider/order";

var numeral = require("numeral");

export default class EstimateDone extends React.Component {
  static getInitialProps({ query }) {
    return { query };
  }
  constructor(props) {
    super(props);
    this.state = { query: props.query };
  }

  render() {
    return (
      <BaseLayout>
        <div className={styles.container}>
          <Box className="quote_done_banner" clear="both">
            {" "}
            <h3>견적완료</h3>
            <Box className="quote_done_indicate">
              <Box>
                <Box className="quote_done_bx">
                  <img src="../images/icon/quote_cart.png" />
                  <p>견적바구니</p>
                </Box>
              </Box>
              <Box className="active">
                <Box className="quote_done_bx">
                  <img src="../images/icon/complete_quote.png" />
                  <p>견적완료</p>
                </Box>
              </Box>
            </Box>
          </Box>

          <Box
            color="#000000"
            bg="#ffffff"
            mt="0.5"
            paddingTop={12}
            textAlign="center"
            display="block"
            marginLeft="auto"
            marginRight="auto"
            w="500px"
            className="quote_done_body"
          >
            <>
              <Box display="flex" justifyContent="center">
                <BsCheckCircle size="50" color="#0f0f0f"></BsCheckCircle>
              </Box>
              <Text fontSize={22} fontWeight="500" mt={5}>
                <span className={styles.textRed}>견적 등록이 완료</span>
                되었습니다.
              </Text>
              <Table variant="unstyled" mt={10} fontSize={15} color="##333333">
                <Tr>
                  <Th
                    padding="0.5"
                    width="30%"
                    color="#8E8E8E"
                    verticalAlign="top"
                  >
                    견적번호
                  </Th>
                  <Td padding="0.5" fontWeight="700">
                    {this.state.query.es_id}
                  </Td>
                </Tr>
              </Table>
              <Box
                bg="#ffffff"
                fontSize={15}
                paddingTop={10}
                paddingBottom={20}
              >
                <Text textAlign="center" color="#555555" mb={5}>
                  <br />
                  견적 완료시 이메일을 통해 알림이 발송됩니다.
                </Text>
                <Link href="/estimate/quote_lists">
                  <button className="quote_done_btn">견적 내역 바로가기</button>
                </Link>
              </Box>
            </>
          </Box>
        </div>
      </BaseLayout>
    );
  }
}
