import Head from "next/head";
import Image from "next/image";
import styles from "../../styles/Home.module.css";
import {
  theme,
  ThemeProvider,
  CSSReset,
  Container,
  Box,
  Text,
  Input,
  InputGroup,
  InputRightElement,
  Table,
  Link,
  Button,
  Collapse,
  Checkbox,
  Stack,
  Textarea,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Spinner,
  Center,
} from "@chakra-ui/react";

export default function Home() {
  return (
    <section>
      <headaer>
        <div className={styles.top_menu}>
          <div className={styles.brand_text}>
            {" "}
            전자부품 온라인 구매 플랫폼 판다파츠
          </div>
          <div className={styles.nav_top}>
            <ul className={styles.nav_top_none}>
              <li className={styles.top_right}>주문/배송조회</li>
              <li className={styles.top_right}>|</li>
              <li className={styles.top_right}>고객센터</li>
              <li className={styles.top_right}>|</li>
              <li className={styles.top_right}>로그인</li>
              <li className={styles.top_right}>|</li>
              <li className={styles.panda_red}>회원가입</li>
            </ul>
          </div>
        </div>

        <div className={styles.main_hedader}>
          <h1 className={styles.logo}>
            <img
              src="/images/panda_logo.png"
              alt="판다파츠 로고"
              width="200px"
              height="none"
            ></img>
          </h1>
          <div>
            <input
              className={styles.search}
              type="search"
              name="검색"
              placeholder="전자부품 번호(P/N)로 검색하세요!"
            ></input>
          </div>
          <button className={styles.button}>
            <img
              src="/images/loupe.png"
              alt="검색버튼"
              width="24"
              height="24"
            ></img>
          </button>
          <ul className={styles.keyword}>
            <li className={styles.no}>ADT7481ARMZ</li>
            <li className={styles.no}>SN74AHC1GU04DBVR</li>
            <li className={styles.no}>IHLP2525CZER1R5M01</li>
            <li className={styles.no}>M25P10-AVMN6TP</li>
          </ul>

          <div className={styles.header_right}>
            <ul className={styles.main_est_list}>
              <li className={styles.header_icon}>
                <img
                  src="/images/quatation.png"
                  alt="견적내역"
                  width="32"
                  height="32"
                ></img>
                <span className={styles.header_right_txt}>견적내역</span>
                <span className={styles.cnt_est}>999</span>
              </li>

              <li className={styles.header_icon}>
                <img
                  src="/images/basket.png"
                  alt="바구니"
                  width="32"
                  height="32"
                ></img>
                <span className={styles.header_right_txt}>장바구니</span>
                <span className={styles.cnt_est}>999</span>
              </li>
            </ul>
          </div>
        </div>
        <nav>
          <div className={styles.nav}>
            <div className={styles.nav_info}>
              <ul className={styles.nav_info_none}>
                <li className={styles.nav_no}>카테고리</li>
                <li className={styles.nav_no}>후불결제</li>
                <li className={styles.nav_no}>제휴파트너 신청</li>
                <li className={styles.nav_no}>판다봇 견적</li>
                <li className={styles.nav_no}>컴바인 견적</li>
              </ul>
            </div>
          </div>
        </nav>
      </headaer>
      <Container>
        <div className={styles.postpaybox}>
          <div className={styles.postpay_center}>
            <img
              alt="후불결제"
              src="/images/post_pay.jpg"
              width="1000px"
              height="auto"
            />
          </div>
        </div>
      </Container>
      <footer>
        <div className={styles.row_footer1}>
          <div className={styles.contact_info}>
            <div className={styles.contact_menu}>
              <h5 className={styles.h5}>무엇을 도와드릴까요? </h5>
              <ui className={styles.service_hour}>
                <li className={styles.font_size}>
                  평일 09:00 ~ 18:00<br></br>(주말 및 공휴일 휴무) <br></br>
                  점심시간 12:30 ~ 13:30
                </li>
              </ui>
            </div>
            <div className={styles.contact_menu}>
              <h5 className={styles.h5}>판다파츠 </h5>
              <ui className={styles.contact_button}>
                <li className={styles.text_red}>채팅 상담하기(카카오톡)</li>
                <li className={styles.font_size}>문의글 남기기</li>
                <li className={styles.font_size}>이메일 문의하기</li>
                <li className={styles.font_size}>전화문의 (010-4742-4989)</li>
              </ui>
            </div>
            <div className={styles.notice_list}>
              <h5 className={styles.h5}>공지사항</h5>
              <ui className={styles.ul}>
                <li>[택배출고] 추석 연휴 배송 지연 안내 및 코로나 발생 지역</li>
                <li>[택배관련] 코로나로 택배 배송 불가 지역</li>
                <li>
                  [정책변경] 디지키(digikey) 마켓플레이스 부품 미노출 안내
                </li>
                <li>판다파츠얼라이언스(Alliance) 그룹이란?</li>
                <li>
                  [유통사추가] 판다파츠 얼라이언스 - AMPHENOL, ITT CANNON, TE
                  CONNECT
                </li>
              </ui>
            </div>
          </div>
        </div>
        <div className={styles.row_footer2}>
          <div className={styles.company_info}>
            <ul className={styles.company_none}>
              <li className={styles.info}>이용약관</li>
              <li className={styles.info}>
                <b>개인정보처리방침</b>
              </li>
              <li className={styles.info}>사업자정보확인</li>
              <li className={styles.info}>에스크로가입확인</li>
              <li className={styles.info}>AS배송예약</li>
            </ul>
            <p className={styles.address}>
              파츠고(주) 대표이사 : 이종철 | 서울시 영등포구 여의도동 국제금융로
              70 미원빌딩 6층 607호 사업자등록번호 : 557-81-00960 | 통신판매업
              신고번호 : 2020-서울영등포-2403<br></br>상표권 등록번호 :
              제40-1705579호 | 부가통신사업 신고번호 : | 호스팅서비스 제공자 :
              파츠고 주식회사
            </p>
          </div>
        </div>
        <div className={styles.row_footer3}>
          <div className={styles.platform_service}>
            <div className={styles.textcenter}>
              판다파츠는 각 제조사, 유통사, 대리점등(이하 회사)에서 제공하는
              전자부품의 정보, 가격을 비교, 중개, 배송, 통관 대행을 하는 플랫폼
              서비스로<br></br>구매, 배송, 반품, 취소, AS등에 대한 정책은 각
              회사에 정책에 따릅니다.<br></br>Copyright © 2018 PARTSGO. All
              rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </section>
  );
}
