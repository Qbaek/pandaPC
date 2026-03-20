import React, { useState, useRef, useEffect } from "react";
import ReactDOM from "react-dom";
import Grid from "@toast-ui/react-grid";
import TuiGrid from "tui-grid";
import { loadProgressBar } from "axios-progress-bar";
import EasyEdit from "react-easy-edit";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faTimes, faEdit } from "@fortawesome/free-solid-svg-icons";
import qs from "qs";
import Swal from "sweetalert2";
import { decodeToken, isLoginCheck } from "../provider/auth";
import { GetCookie } from "../provider/common";

import "axios-progress-bar/dist/nprogress.css";
// 전역변수
const axios = require("axios").default;
//백엔드 URL 처리 부분 통합
const apiUrl = process.env.PANDA_API_URL + "/api/estimate";
//그리드 기본적으로 한글화 진행
TuiGrid.setLanguage("ko");
TuiGrid.applyTheme("default", {
  grid: {
    border: "#ccc",
    text: "#333",
  },
  cell: {
    header: {
      background: "#fff",
    },
    rowHeader: {
      background: "#fff",
    },
    normal: {
      background: "#fff",
      showVerticalBorder: true,
      showHorizontalBorder: true,
    },
    disabled: {
      background: "#fff",
      text: "#7a7a7a",
    },
  },
});

// 순번표시 렌더러
export class EstimateDataNumCustomRenderer {
  constructor(props) {
    const rootDom = document.createElement("div");
    const row = props.grid.getRow(props.rowKey);
    rootDom.style.overflow = "hidden";
    this.el = rootDom;
    // set instance property for grid
    this.grid = props.grid;
    this.props = props;
    this.row = row;
    if (props.columnInfo.renderer.options) {
      this.click = props.columnInfo.renderer.options.handler;
    }
    this.render(props);
  }

  getElement() {
    return this.el;
  }

  onClick() {
    if (this.click) {
      this.click(this.props);
    }
  }

  render() {
    let element;
    if (this.row.data_type === "parent") {
      element = <span>{this.props.value}</span>;
    } else {
      element = (
        <button
          onClick={() => this.onClick()}
          className="btn chakra-link chakra-button btn-primary font-11"
        >
          선택
        </button>
      );
    }
    ReactDOM.render(element, this.el);
  }
}
export class EsitmateCustomPartnumberRenderer {
  constructor(props) {
    const el = document.createElement("a");
    this.el = el;
    this.value = props.value; // 초기 값
    this.render(props);
  }

  getElement() {
    return this.el;
  }

  render(props) {
    this.el.classList.add("ml-2");
    // 수정된 text로 변경한다.
    let row = props.grid.getRow(props.rowKey);
    this.el.textContent = props.value;
    if (row.stock_no) {
      this.el.href = `/parts/view/PD${Number(row.stock_no)}`;
      this.el.target = "_blank";
      this.el.classList.add("text-primary");
    }
    if (row.data_num !== null) {
      if (row.data_type === "child") {
        this.el.classList.add("font12");
      } else {
        this.el.classList.add("font-weight-bold");
      }
      // 초기값과 변경된 값이 다르다면
      if (props.value) {
        if (this.value !== props.value) {
          const i = document.createElement("i");
          i.className = "fas fa-check text-success ml-2";
          this.el.append(i);
        } else {
        }
        this.value = props.value;
      }
    }

    if (!row.korean_est_price_attr) {
      props.grid.uncheck(props.rowKey);
      props.grid.disableRowCheck(props.rowKey);
    }
  }
}

export class EstimateGridCustomMathedRenderer {
  constructor(props) {
    this.render(props);
  }

  getElement() {
    return this.el;
  }

  render(props) {
    const row = props.grid.getRow(props.rowKey);
    this.el = document.createElement("span");
    if (row.data_type === "parent") {
      const i = document.createElement("i");
      if (row.stock === false && row.replacements.length === 0) {
        // 매칭 안된 견적이고 대체품도 없다면
        i.className = "fas fa-ban fa-lg text-danger";
      } else if (row.stock === false && row.replacements.length > 0) {
        // 매칭정보가 없고 대체품이 있는 품목이라면
        i.className = "fas fa-exclamation-triangle fa-lg text-warning";
      } else {
        // 제대로 매칭된 품목이라면
        i.className = "far fa-check-circle fa-lg text-primary";
      }
      this.el.appendChild(i);
    }
  }
}

export class EstimateCustomCommonRenderer {
  constructor(props) {
    this.el = document.createElement("span");
    const { type } = props.columnInfo.renderer.options;
    this.type = type;
    this.value = this.formatter(props);
    this.render(props);
  }

  getElement() {
    return this.el;
  }

  formatter(props) {
    if (this.type === "number") {
      return Number(props.value).toLocaleString();
    } else if (this.type === "float") {
      return props.value > 100
        ? Number(props.value).toLocaleString()
        : Number(props.value).toLocaleString();
    } else {
      return isNaN(props.value)
        ? props.value
        : Number(props.value).toLocaleString();
    }
  }

  render(props) {
    if (props.value) {
      if (this.type === "number" || this.type === "float") {
        let val = props.value.toString().replace(",", "");
        if (isNaN(val) !== false) {
          alert("숫자만 입력 가능합니다");
          return false;
        }
      }
      let value = this.formatter(props);
      // 입력된 값으로 변경
      this.el.textContent = value;
    } else {
      this.el.textContent = "";
    }
    this.el.classList.add("ml-2");
    this.el.classList.add("mr-2");
  }
}

export class EstimateCustomDataSheetLinkButtonRenderer {
  constructor(props) {
    const el = document.createElement("i");
    this.el = el;
    if (props.value) {
      this.render(props);
    }
  }

  getElement() {
    return this.el;
  }

  render(props) {
    this.el.className = "far fa-file-pdf pointer text-danger font-20";
    this.el.setAttribute("style", "font-size:1.5em;");
    this.el.setAttribute("target", "_blank");
    if (props.value) {
      this.el.onclick = function (event) {
        Swal.fire({
          icon: "question",
          text: "데이터 시트를 확인하시겠습니까?",
          showCancelButton: true,
          cancelButtonText: "취소",
          confirmButtonText: "확인",
        }).then((result) => {
          if (result.value) {
            window.open(String(props.value));
          }
        });
      };
    }
  }
}

// 견적서 tui grid
export default function EstimateGrid(props) {
  const urlParams = new URLSearchParams(window.location.search);
  loadProgressBar();
  const ref = useRef();
  const es_id = props.es_id;
  const type = urlParams.get("type");
  const [data, setData] = useState();
  const [collapseAllText, setCollapseAllText] = useState("펴기");
  const [mb_id, setMbId] = useState(null);

  // 데이터 로드
  const loadData = async (es_id) => {
    await axios.get(`${apiUrl}/${es_id}`).then((res) => {
      setData(res.data.data);
      getMbId();
    });
  };
  const getMbId = async () => {
    //로그인 했을때만 mb_id를 던지도록 보완
    const isLogin = await isLoginCheck();
    if (isLogin) {
      const info = await decodeToken();
      setMbId(info.payload.mb_id);
    } else {
      setMbId(null);
    }
  };
  // 엑셀 다운로드
  const downloadExcel = (es_id, type) => {
    type = typeof type !== "undefined" ? type : null;
    location.href =
      "/estimate/estimate_excel_down?es_id=" + es_id + "&type=" + type;
  };
  const checkedRows = () => {
    return ref.current.getInstance().getCheckedRows();
  };
  // 장바구니 담기
  const addCart = async (props) => {
    const rows = checkedRows().map(function (row) {
      return row.price_no;
    });

    // 상단 rows에서 price_no가 undefined로 나오는 대체품들을 제외하는 필터
    const filteredPriceNo = (rows, value) => {
      return rows.filter((ele) => {
        return ele != value;
      });
    };

    // price_no가 undefined인 대체품들이 제외되어 가공된 rows
    // 대체품 checkbox는 global.css에서 display : none 처리함
    const removeUndefinedRows = filteredPriceNo(rows, undefined);

    if (removeUndefinedRows.length > 0) {
      if (
        confirm(
          `${removeUndefinedRows.length}개 부품을 장바구니에 담으시겠습니까?`
        )
      ) {
        axios
          .post(
            process.env.PANDA_API_URL + "/api/cart/estimate",
            {
              ep_nos: removeUndefinedRows,
              mb_id: mb_id,
              es_id: Number(es_id),
            },
            {
              headers: {
                Authorization: "Bearer " + (await GetCookie("token")),
              },
            }
          )
          .then((res) => {
            if (res.data.status && res.data.status === 200) {
              if (
                !confirm(
                  "상품을 장바구니에 담았습니다. 장바구니로 이동하시겠습니까?"
                )
              )
                return false;
              location.href = "/cart/view";
            } else {
              alert(res.data.msg);
            }
          });
      }
    } else {
      return alert("장바구니에 담을 부품을 선택하세요.");
    }
  };

  const deleteEstimate = (es_id) => {
    axios
      .post(
        "/mypage/estimate_delete",
        qs.stringify({
          es_id: es_id,
        })
      )
      .then((res) => {
        if (res.data && res.data.status === 200) {
          alert("견적이 삭제되었습니다.");
          location.href = "/estimate/lists";
        } else {
          alert("견적 삭제중 오류가 발생했습니다. 다시 시도해주세요.");
        }
      });
  };
  // 대체품 선택
  const replaceItem = (props) => {
    // 해당 row의 데이터를 획득
    const child_row = props.grid.getRow(props.rowKey);
    const parent_row = props.grid.getParentRow(props.rowKey);

    // 보유 재고가 요청수량 보다 적으면 변경 불가 팝업
    if (child_row.qty < child_row.quantity) {
      Swal.fire({
        icon: "warning",
        title: "대체품 변경 불가",
        text: "보유 재고가 부족하여 대체품으로 변경이 불가합니다.",
        confirmButtonText: "확인",
        confirmButtonColor: "#3085d6",
      });
      return;
    }

    // 재고가 부족하여 변경이 불가합니다.
    Swal.fire({
      icon: "question",
      title: `품번: ${child_row.partnumber}`,
      text: "선택하신 대체품으로 변경하시겠습니까?",
      showCancelButton: true,
      cancelButtonText: "취소",
      confirmButtonText: "변경",
      width: "50em",
    }).then(async (res) => {
      if (res.value) {
        await axios
          .patch(`${apiUrl}/replace/${child_row.replace_id}`)
          .then((res) => {
            if (res.status === 200) {
              Swal.fire({
                icon: "success",
                text: "대체품으로 변경되었습니다.",
              }).then((res) => {
                loadData(es_id).then((res) => {
                  props.grid.expand(parent_row.rowKey);
                  props.grid.focus(parent_row.rowKey, "partnumber");
                });
              });
            }
          });
      }
    });
  };
  // 컬럼 설정
  const columns = [
    {
      header: "순번",
      name: "data_num",
      width: 30,
      className: "font12 text-center",
      renderer: {
        type: EstimateDataNumCustomRenderer,
        options: {
          handler: replaceItem,
        },
      },
      filter: "select",
    },
    {
      header: "부품번호",
      name: "partnumber",
      minWidth: 90,
      className: "font12",
      renderer: {
        type: EsitmateCustomPartnumberRenderer,
      },
      hidden: false,
      filter: "select",
    },
    {
      header: "상태",
      name: "match_status_attr",
      filter: "select",
      width: 70,
      renderer: {
        type: EstimateGridCustomMathedRenderer,
      },
      align: "center",
      className: "font12",
    },
    {
      header: "제조사",
      name: "manufacturer",
      width: 150,
      className: "font12",
      hidden: false,
    },
    {
      header: "재고",
      name: "qty",
      editor: "text",
      renderer: {
        type: EstimateCustomCommonRenderer,
        options: {
          type: "number",
        },
      },
      filter: "select",
      align: "center",
      width: 100,
      className: "font-12",
    },
    {
      header: "요청수량",
      name: "quantity",
      hidden: false,
      align: "center",
      renderer: {
        type: EstimateCustomCommonRenderer,
        options: {
          type: "number",
        },
      },
      width: 80,
      filter: "select",
    },
    {
      header: "단가",
      name: "korean_est_price_attr",
      className: "text-primary font-weight-bold",

      align: "center",
      hidden: false,
      renderer: {
        type: EstimateCustomCommonRenderer,
        options: {
          type: "float",
        },
      },
      width: 90,
      filter: "select",
    },
    {
      header: "총액",
      name: "korean_total_est_price",
      align: "center",
      hidden: false,
      renderer: {
        type: EstimateCustomCommonRenderer,
        options: {
          type: "float",
        },
      },
      width: 90,
      filter: "select",
    },
    {
      header: "비고",
      name: "packaging",
      width: 90,
      className: "font-10",
    },
    {
      header: "D/S",
      name: "datasheet",
      renderer: {
        type: EstimateCustomDataSheetLinkButtonRenderer,
        options: {
          value: this,
        },
      },
      width: 90,
      filter: "select",
      align: "center",
      className: "font-18",
    },
  ];

  useEffect(() => {
    if (!data) {
      loadData(es_id);
    }
  }, []);

  const save = (value) => {
    if (data.estimate.es_name != value) {
      axios
        .patch(
          process.env.PANDA_API_URL + `/api/estimate/` + es_id,
          qs.stringify({
            name: `es_name`,
            value: value,
          })
        )
        .then((res) => {
          if (res.data.status === 200) {
            alert("견적서명이 수정되었습니다.");
          } else {
            alert("견적서명 수정중 오류가 발생했습니다. 다시 시도해주세요.");
          }
        });
    }
  };

  const CustomDisplay = (data) => {
    return (
      <div className="text-primary">
        <FontAwesomeIcon icon={faEdit} className="mr-2" />
        <span className="font-weight-bold">{data.value}</span>
      </div>
    );
  };

  const collapseAll = (props) => {
    setCollapseAllText(collapseAllText === "펴기" ? "접기" : "펴기");
    if (collapseAllText === "펴기") {
      ref.current.getInstance().expandAll();
    } else {
      ref.current.getInstance().collapseAll();
    }
  };

  if (data) {
    var comment_tr;
    if (data.estimate.comment) {
      comment_tr = (
        <td colSpan={5} className="text-center">
          {data.estimate.comment}
        </td>
      );
    }
    return (
      <div className="mb-5 estimate-detail__body">
        <div className="center-body">
          <div className="quote_tit_area detail_area">
            <h1 className="quotes_title">
              <span></span>견적상세
            </h1>
          </div>
          <table>
            <tbody className="quote_list_detail_body ">
              <tr>
                <th>
                  견적서명<i className="xi-check"></i>
                </th>
                <td colSpan={5}>
                  <EasyEdit
                    type="text"
                    onSave={save}
                    saveButtonLabel={<FontAwesomeIcon icon={faCheck} />}
                    cancelButtonLabel={<FontAwesomeIcon icon={faTimes} />}
                    attributes={{ name: "awesome-input", id: 1 }}
                    displayComponent={<CustomDisplay />}
                    value={data.estimate.es_name || es_id}
                  />
                </td>
              </tr>
              <tr className="quote_parts_pc">
                <th>전체요청 부품수</th>
                <td>
                  <span>{Number(data.total_cnt).toLocaleString()}</span>
                </td>
                <th>주문가능 부품수</th>
                <td>
                  <span> {data.success_cnt}</span>
                </td>
                <th>주문불가 부품수</th>
                <td>
                  <span> {data.fail_cnt}</span>
                </td>
              </tr>
              <tr className="quote_parts_mobile">
                <th>전체요청 부품수</th>
                <td colSpan={5}>
                  <span>{Number(data.total_cnt).toLocaleString()}</span>
                </td>
              </tr>
              <tr className="quote_parts_mobile">
                <th>주문가능 부품수</th>
                <td colSpan={5}>
                  <span> {data.success_cnt}</span>
                </td>
              </tr>
              <tr className="quote_parts_mobile">
                <th>주문불가 부품수</th>
                <td>
                  <span> {data.fail_cnt}</span>
                </td>
              </tr>
              <tr>
                <th>총금액</th>
                <td colSpan={5}>
                  <span>₩</span>
                  <span className="quote_total">
                    {Number(data.total_price).toLocaleString()}
                  </span>
                </td>
              </tr>
              <tr>
                <th>코멘트</th>
                <td colSpan={5}>
                  <span>{comment_tr}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="mb-3 flex-between" style={{ width: "100%" }}>
          <div className="estimate-detail__btn-box">
            <button
              style={{ backgroundColor: "#E53E3E" }}
              type="button"
              className="estimate-detail__btn  estimate-detail__btn-red radius-0 mr10 font13"
              onClick={() => {
                addCart();
              }}
            >
              장바구니
            </button>
            {/* <button
              type="button"
              className="estimate-detail__btn radius-0 mr40 font13"
              onClick={() => {
                downloadExcel(es_id, type);
              }}
            >
              엑셀다운로드
            </button> */}
          </div>
          <div width="300px">
            <button
              type="button"
              className="estimate-detail__btn  radius-0 font13 float-right"
              onClick={(e) => {
                collapseAll(e);
              }}
            >
              {collapseAllText}
            </button>
          </div>
        </div>
        <div
          className="estimate_quote_gird_body"
          style={{ width: "100%", overflowX: "auto" }}
        >
          <Grid
            className=""
            ref={ref}
            data={data.contents}
            columns={columns}
            columnOptions={{ resizable: true }}
            heightResizable={false}
            bodyHeight={data.contents.length > 10 ? 400 : "auto"}
            treeColumnOptions={{
              name: "partnumber",
              useIcon: false,
              useCascadingCheckbox: true,
            }}
            rowHeaders={[{ type: "checkbox", checked: false }]}
          />
        </div>
      </div>
    );
  } else {
    return <></>;
  }
}
