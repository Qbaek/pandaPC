import { useEffect, useState, useRef } from "react";
import { Chart } from "chart.js";
import style from "../../styles/pages/seller/dashboard.module.css";
import { GetCookie } from "../../provider/common";
const axios = require("axios").default;

function DoughnutChart() {
  const [totalCount, setTotalCount] = useState("");
  const [totalApproveCount, setTotalApproveCount] = useState("");
  const chartRef = useRef(null); // ✅ Chart 인스턴스 저장용 ref

  useEffect(() => {
    getData();
  }, []);

  // 주문내역 데이터 불러오기
  const getData = async () => {
    const url = process.env.PANDA_API_URL + `/api/mall/getSellerData`;
    const body = {
      token: await GetCookie("token"),
    };

    try {
      const res = await axios.post(url, body, {
        headers: {
          "content-type": "application/json",
        },
      });
      setTotalCount(res.data.data.reg_rate);
      setTotalApproveCount(res.data.data.sal_rate);
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    if (totalCount != null || totalApproveCount != null) {
      const ctx = document.getElementById("myChart").getContext("2d");
      // ✅ 기존 차트 있으면 파괴
      if (chartRef.current) {
        chartRef.current.destroy();
      }

      chartRef.current = new Chart(ctx, {
        type: "doughnut",
        data: {
          labels: ["등록부품수", "판매가능부품수"],
          datasets: [
            {
              data: [totalCount, totalApproveCount],
              borderColor: ["rgb(88, 214, 141)", "rgb(206, 147, 216)"], // ✅ 녹색, 보라색
              backgroundColor: ["rgb(88, 214, 141)", "rgb(206, 147, 216)"], // ✅ 녹색, 보라색
              borderWidth: 2,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            xAxes: [
              {
                display: true,
              },
            ],
            yAxes: [
              {
                display: true,
                ticks: {
                  beginAtZero: true,
                },
              },
            ],
          },
          tooltips: {
            callbacks: {
              label: function (tooltipItem, data) {
                var dataset = data.datasets[tooltipItem.datasetIndex];
                var currentValue = dataset.data[tooltipItem.index];
                var currentLable = data.labels[tooltipItem.index];

                return currentLable + ":" + currentValue + "%";
              },
            },
          },
        },
      });
    }
  }, [totalCount, totalApproveCount]);

  return (
    <>
      {/* Doughnut chart */}
      <div className={style.earning_chart}>
        <canvas id="myChart"></canvas>
      </div>
    </>
  );
}

export default DoughnutChart;
