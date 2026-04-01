import React from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const Phat_hien = ({ data }) => {
  // Xử lý dữ liệu đầu vào
  const labels = data.map(
    (item) => `${item.bo_phan || "Unknown"} - ${item.zone || "Unknown"}`
  );
  const tongPh = data.map((item) => item.tong_ph);
  const tongTon = data.map((item) => item.tong_ton);
  const tongXl = data.map((item) => item.tong_xl);

  // Dữ liệu biểu đồ
  const chartData = {
    labels: labels,
    datasets: [
      {
        label: "Đã xử lý",
        data: tongXl,
        backgroundColor: "rgba(54, 162, 235, 0.6)", // Màu của phần tổng xử lý
      },
      {
        label: "Tồn",
        data: tongTon,
        backgroundColor: "rgba(255, 99, 132, 0.6)", // Màu của phần tổng tồn
      },
    ],
  };

  // Cấu hình biểu đồ
  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: "Biểu đồ các vấn đề phát hiện",
      },
    },
    scales: {
      x: {
        stacked: true, // Kích hoạt xếp chồng các cột
      },
      y: {
        stacked: true, // Kích hoạt xếp chồng trên trục Y
        beginAtZero: true,
      },
    },
  };

  return (
    <div className="border">
      <Bar data={chartData} options={options} />
    </div>
  );
};

export default Phat_hien;
