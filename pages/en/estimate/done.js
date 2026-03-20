import styles from "../../../styles/Home.module.css";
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
import BaseLayout from "../../../components/en/index_layout";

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
        <div className={styles.container} id="market_done_en">
          <Box className="quote_done_banner_en" clear="both">
            <h3>Complete</h3>
            <Box className="quote_done_indicate_en">
              <Box>
                <Box className="quote_done_bx_en">
                  <img src="../../images/icon/quote_cart.png" />
                  <p>RFQ Cart</p>
                </Box>
              </Box>
              <Box className="active">
                <Box className="quote_done_bx_en">
                  <img src="../../images/icon/complete_quote.png" />
                  <p>Complete</p>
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
            className="quote_done_body_en"
          >
            <>
              <Box display="flex" justifyContent="center">
                <BsCheckCircle size="50" color="#0f0f0f"></BsCheckCircle>
              </Box>
              <Text fontSize={22} fontWeight="500" mt={5}>
                <span className={styles.textRed}>Successfully submitted.</span>
              </Text>
              <Table variant="unstyled" mt={10} fontSize={15} color="##333333">
                <Tr>
                  <Th
                    padding="0.5"
                    width="30%"
                    color="#8E8E8E"
                    verticalAlign="top"
                  >
                    Quote Number{" "}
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
                <Text
                  textAlign="center"
                  color="#555555"
                  mb={5}
                  className="quote_done_noted_en"
                >
                  <br />
                  We will be notified through email when your RFQ is
                  successfully uploaded.
                </Text>
                <Text
                  textAlign="center"
                  color="#555555"
                  mb={5}
                  className="quote_done_noted_en_mobile"
                >
                  <br />
                  We will be notified through email <br /> when your RFQ is
                  successfully uploaded.
                </Text>
                <Link href="/en/estimate/lists">
                  <button className="quote_done_btn_en">Go to My RFQ </button>
                </Link>
              </Box>
            </>
          </Box>
        </div>
      </BaseLayout>
    );
  }
}
