import React from "react";
import { Bar } from "react-chartjs-2";

const Tgdm = ({ data }) => {
  const chartData = {
    labels: data?.labels || [],
    datasets: [
      {
        label: "Số lần lỗi",
        data: data?.count || [],
        backgroundColor: "rgba(54, 162, 235, 0.6)",
      },
      {
        label: "Tổng thời gian dừng máy",
        data: data?.total_time || [],
        backgroundColor: "rgba(255, 99, 132, 0.6)",
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      tooltip: {
        callbacks: {
          label: function (tooltipItem) {
            return `${tooltipItem.dataset.label}: ${tooltipItem.raw}`;
          },
        },
      },
    },
  };

  return <Bar data={chartData} options={options} />;
};

export default Tgdm;
