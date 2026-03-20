import { useEffect, useState } from "react";
import { Chart } from "chart.js";
import style from "../../styles/pages/seller/dashboard.module.css";
const axios = require("axios").default;

function FilledLineChart() {
  const [data, setData] = useState(null);
  const [annualData, setAnnualData] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      // const dataArraySample = [
      //   {
      //     January: 0,
      //     February: 10000000,
      //     March: 20000000,
      //     April: 30000000,
      //     May: 40000000,
      //     June: 50000000,
      //     July: 60000000,
      //     August: 70000000,
      //     September: 80000000,
      //     October: 90000000,
      //     November: 100000000,
      //     December: 110000000,
      //   },
      // ];
      // const yearlySample = [
      //   {
      //     panda_price: 100000000,
      //   },
      //   {
      //     panda_price: 200000000,
      //   },
      // ];
      const dataArraySample = [
        {
          January: 0,
          February: 0,
          March: 0,
          April: 0,
          May: 0,
          June: 0,
          July: 0,
          August: 0,
          September: 0,
          October: 0,
          November: 0,
          December: 0,
        },
      ];
      const yearlySample = [
        {
          panda_price: 0,
        },
        {
          panda_price: 0,
        },
      ];

      setData(Object.values(dataArraySample[0]));
      setAnnualData(Object.values(yearlySample[0]));
    };
    loadData();
  }, []);

  useEffect(() => {
    if (data !== null) {
      const ctx = document.getElementById("monthLineChart").getContext("2d");
      new Chart(ctx, {
        type: "line",
        data: {
          labels: [
            "1월",
            "2월",
            "3월",
            "4월",
            "5월",
            "6월",
            "7월",
            "8월",
            "9월",
            "10월",
            "11월",
            "12월",
          ],
          datasets: [
            {
              data: data,
              label: "Transaction Amount",
              borderColor: "#3e95cd",
              backgroundColor: "#7bb6dd",
              fill: false,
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
        },
      });
    }

    if (annualData !== null) {
      var ctx = document.getElementById("annualLineChart").getContext("2d");
      new Chart(ctx, {
        type: "line",
        data: {
          labels: ["2023", "2024", "2025"],
          datasets: [
            {
              data: annualData,
              label: "Transaction Amount",
              borderColor: "#3cba9f",
              backgroundColor: "#71d1bd",
              fill: false,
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
        },
      });
    }
  }, [data, annualData]);

  return (
    <>
      {/* Bar chart */}

      <div className={style.earning_chart}>
        <canvas id="monthLineChart"></canvas>
        <canvas id="annualLineChart" style={{ display: "none" }}></canvas>
      </div>
    </>
  );
}

export default FilledLineChart;
