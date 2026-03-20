import React, { useState, useEffect } from "react";
import { Link, Image } from "@chakra-ui/react";
import { GetCookie } from "../../provider/common";
import Pagination from "react-js-pagination";
const axios = require("axios").default;

function Favorite() {
  //찜리스트 관련 코드
  const [favoriteList, setFavoriteList] = useState([]);
  const [isAllcheck, setIsAllcheck] = useState(false);
  const [checkItems, setCheckItems] = useState([]);
  const [favoritePage, setFavoritePage] = useState(1);
  const [favoritePerPage, setFavoritePerPage] = useState(10);
  const [favoriteTotal, setFavoriteTotal] = useState(1);

  useEffect(() => {
    // 찜리스트 조회
    getFavoriteData();
  }, [favoritePage]);

  // 찜리스트 관련 함수
  const getFavoriteData = async () => {
    const URL =
      process.env.PANDA_API_URL +
      `/api/wishlist?type=user&page=${favoritePage}&offset=${favoritePerPage}`;
    const res = await axios.get(URL, {
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ` + (await GetCookie("token")),
      },
    });

    setFavoriteList(res.data.list);
    setFavoriteTotal(res.data.total);
  };
  // 체크박스 선택된 데이터삭제
  const _deleteFavoriteData = async () => {
    if (confirm("정말 삭제하시겠습니까?") == true) {
      if (checkItems.length === 0) {
        alert("항목을 선택해주세요");
        return;
      }
      for (let no of checkItems) {
        const URL = process.env.PANDA_API_URL + `/api/wishlist/${no}`;
        const res = await axios.delete(URL, {
          headers: {
            "content-type": "application/json",
            Authorization: `Bearer ` + (await GetCookie("token")),
          },
        });
      }
      setIsAllcheck(false);
      getFavoriteData();
    }
    return;
  };

  // 전체체크 이벤트
  const _handleFavoriteAllCheck = (e) => {
    setIsAllcheck(!isAllcheck);
    if (e.target.checked) {
      const checkIdx = favoriteList.map((e) => {
        return Number(e.stocks_no);
      });
      setCheckItems(checkIdx);
    } else {
      setCheckItems([]);
    }
  };

  // idx 아이템 안에 포함되면 체크되게 표시 바꾸기
  const onFavoriteCheck = (no) => {
    if (checkItems.includes(no)) {
      return true;
    } else {
      return false;
    }
  };

  // 현재 페이지 나타내는 함수
  const handleFavoritePageChange = (favoritePage) => {
    setFavoritePage(favoritePage);
  };
  // 개별체크 이벤트
  const _handleFavoriteCheck = (no) => {
    //없으면 추가
    if (!checkItems.includes(no)) {
      var newCheckItems = checkItems.concat(no);
    } else {
      var newCheckItems = checkItems.filter((e) => {
        return e !== no;
      });
    }
    setCheckItems(newCheckItems);
  };
  return (
    <>
      <table className="mypage_wishlist_table">
        <colgroup>
          <col width="1%" />
          <col width="1%" />
          <col width="25%" />
          <col width="15%" />
          <col width="15%" />
          <col width="15%" />
        </colgroup>
        <thead className="mypage_wish_head">
          <tr>
            <th>
              <input
                type="checkbox"
                value={isAllcheck}
                defaultValue={isAllcheck}
                onChange={(e) => _handleFavoriteAllCheck(e)}
              />
            </th>
            <th>NO</th>
            <th>제품명</th>
            <th>유통사</th>
            <th>재고</th>
            <th>찜날짜</th>
          </tr>
        </thead>

        <tbody className="mypage_wish_body">
          {favoriteList.length > 0 ? (
            favoriteList.map((e, i) => (
              <tr>
                <td>
                  <input
                    type="checkbox"
                    style={{ width: "unset" }}
                    onChange={() => _handleFavoriteCheck(Number(e.stocks_no))}
                    checked={onFavoriteCheck(Number(e.stocks_no))}
                  />
                </td>
                <td>{i + 1}</td>
                <td>
                  <span>
                    <img
                      width="50px"
                      height="auto"
                      src={
                        e.it_img1
                          ? e.it_img1
                          : e.it_img2
                          ? e.it_img2
                          : "/images/no_img.png"
                      }
                    />
                    <Link
                      color="blue"
                      href={`/parts/view/PD${Number(e.stocks_no)}`}
                    >
                      {e.it_name}
                    </Link>
                  </span>
                </td>
                <td>
                  <Image
                    width="40%"
                    height="auto"
                    src={
                      e.it_maker === "dfrobot"
                        ? "/images/brand/logo-01.png"
                        : e.it_maker === "future"
                        ? "/images/brand/logo-03.png"
                        : e.it_maker === "pandaparts"
                        ? "/images/brand/logo-04.png"
                        : e.it_maker === "digikey"
                        ? "/images/brand/dk_real_logo.png"
                        : e.it_maker === "seeed"
                        ? "/images/brand/logo-06.png"
                        : e.it_maker === "onechip"
                        ? "/images/brand/logo-07.png"
                        : e.it_maker === "arrow"
                        ? "/images/brand/logo-08.png"
                        : e.it_maker === "partner"
                        ? "/images/brand/logo-09.png"
                        : e.it_maker === "mouser"
                        ? "/images/brand/logo-10.png"
                        : e.it_maker === "verical"
                        ? "/images/brand/logo-11.png"
                        : "/images/no_img.png"
                    }
                  ></Image>
                </td>
                <td> {Number(e.qty).toLocaleString()}</td>
                <td>{e.reg_date.slice(0, 10)}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={6}>찜한 상품이 없습니다</td>
            </tr>
          )}
        </tbody>
      </table>
      <div className="mypage_wishlist_mobile">
        {favoriteList.length > 0 ? (
          favoriteList.map((e, i) => (
            <ul>
              <li className="mypage_wishlist_items">
                <div className="wishlist_item_chk">
                  <input
                    type="checkbox"
                    style={{ width: "unset" }}
                    onChange={() => _handleFavoriteCheck(Number(e.stocks_no))}
                    checked={onFavoriteCheck(Number(e.stocks_no))}
                  />
                </div>
                <div className="wishlist_item_img">
                  <img
                    width="70px"
                    height="auto"
                    src={
                      e.it_img1
                        ? e.it_img1
                        : e.it_img2
                        ? e.it_img2
                        : "/images/no_img.png"
                    }
                  />
                </div>
                <div className="wishlist_item_name">
                  <span>제품명 :</span>
                  <p>
                    <Link
                      color="blue"
                      href={`/parts/view/PD${Number(e.stocks_no)}`}
                    >
                      {e.it_name}
                    </Link>
                  </p>
                </div>
                <div className="wishlist_item_brand">
                  <span>유통사 :</span>
                  <div>
                    <Image
                      width="40%"
                      height="auto"
                      src={
                        e.it_maker === "dfrobot"
                          ? "/images/brand/logo-01.png"
                          : e.it_maker === "future"
                          ? "/images/brand/logo-03.png"
                          : e.it_maker === "pandaparts"
                          ? "/images/brand/logo-04.png"
                          : e.it_maker === "digikey"
                          ? "/images/brand/dk_real_logo.png"
                          : e.it_maker === "seeed"
                          ? "/images/brand/logo-06.png"
                          : e.it_maker === "onechip"
                          ? "/images/brand/logo-07.png"
                          : e.it_maker === "arrow"
                          ? "/images/brand/logo-08.png"
                          : e.it_maker === "partner"
                          ? "/images/brand/logo-09.png"
                          : e.it_maker === "mouser"
                          ? "/images/brand/logo-10.png"
                          : e.it_maker === "verical"
                          ? "/images/brand/logo-11.png"
                          : "/images/no_img.png"
                      }
                    ></Image>
                  </div>
                </div>
                <div className="wishlist_item_cnt">
                  <span>재고 :</span>
                  <p>{Number(e.qty).toLocaleString()}</p>
                </div>
                <div className="wishlist_item_date">
                  <span>찜날짜 :</span>
                  <p>{e.reg_date.slice(0, 10)}</p>
                </div>
              </li>
            </ul>
          ))
        ) : (
          <div className="mypage_wishlist_no_items">
            <p>찜한 상품이 없습니다</p>
          </div>
        )}
      </div>
      <div className="mypage_wish_btn">
        <button onClick={() => _deleteFavoriteData()}>선택 제품 삭제</button>
      </div>

      <Pagination
        activePage={favoritePage}
        itemsCountPerPage={favoritePerPage}
        totalItemsCount={favoriteTotal}
        pageRangeDisplayed={5}
        prevPageText={"‹"}
        nextPageText={"›"}
        onChange={handleFavoritePageChange}
      />
    </>
  );
}

export default Favorite;
