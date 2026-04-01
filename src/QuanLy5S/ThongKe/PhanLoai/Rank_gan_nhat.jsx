import React from "react";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, Title, Tooltip, Legend, registerables } from "chart.js";
import { Bar, Line } from "react-chartjs-2";
import "chartjs-plugin-annotation";
import ChartDataLabels from 'chartjs-plugin-datalabels';

// Đăng ký các components cần thiết của Chart.js
ChartJS.register(...registerables,ChartDataLabels);

const getColorByMonth = (month) => {
  // Assign a distinct color for each month
  const monthColors = {
    "01": "rgba(255, 99, 132, 0.6)",  // January
    "02": "rgba(54, 162, 235, 0.6)",  // February
    "03": "rgba(75, 192, 192, 0.6)",  // March
    "04": "rgba(255, 206, 86, 0.6)",  // April
    "05": "rgba(153, 102, 255, 0.6)", // May
    "06": "rgba(255, 159, 64, 0.6)",  // June
    "07": "rgba(201, 203, 207, 0.6)", // July
    "08": "rgba(255, 99, 132, 0.6)",  // August
    "09": "rgba(54, 162, 235, 0.6)",  // September
    "10": "rgba(75, 192, 192, 0.6)",  // October
    "11": "rgba(255, 206, 86, 0.6)",  // November
    "12": "rgba(153, 102, 255, 0.6)"  // December
  };

  return monthColors[month] || "rgba(0, 0, 0, 0.6)";  // Default color if month is missing
};

const Rank_gan_nhat = ({ data }) => {
  // Xử lý dữ liệu
  const labels = data.map((item) => `${item.bo_phan} - ${item.zone}`);
  const avgScores = data.map((item) => parseFloat(item.diem_gan_nhat).toFixed(2));
  const targetValues = data.map((item) => item.target);

  const sortedIndices = avgScores
  .map((value, index) => ({ index, value })) // Tạo mảng chứa chỉ số và giá trị
  .sort((a, b) => b.value - a.value) // Sắp xếp từ cao xuống thấp
  .map((item) => item.index); // Lấy chỉ số đã sắp xếp

// // Sắp xếp lại labels, avgScores và targetValues theo thứ tự đã sắp xếp
const sortedLabels = sortedIndices.map((index) => labels[index]);
const sortedAvgScores = sortedIndices.map((index) => avgScores[index]);
const sortedTargetValues = sortedIndices.map((index) => targetValues[index]);

const sortedMonths = sortedIndices.map((index) => data[index].ngay_thang.slice(5, 7)); // Lấy tháng từ ngay_thang

  // Tạo cấu hình cho dữ liệu của ChartJS
  const chartData = {
    labels: sortedLabels,
    datasets: [
      {
        label: "Tổng điểm",
        data: sortedAvgScores,
        backgroundColor: sortedMonths.map(getColorByMonth),
        type: 'bar', // Đặt loại là bar cho dataset này
      },
      {
        label: "Mục tiêu",
        data: sortedTargetValues,
        borderColor: "red",
        backgroundColor: "rgba(255, 99, 132, 0.2)",
        type: 'line', // Đặt loại là line cho dataset này
        fill: false, // Không tô màu cho đường
        tension: 0.1, // Tạo độ cong cho đường
        datalabels: {
          display: false, // Ẩn datalabels cho biểu đồ đường
        },
      },
    ],
  };

  // Tùy chọn cấu hình cho biểu đồ
  const options = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
      },
      title: {
        display: true,
        text: "Biểu đồ xếp hạng điểm gần nhất (Tháng)",
      },
      datalabels: {
        display: true, // Hiển thị nhãn dữ liệu
        color: "black",
        anchor: "end",
        align: "top",
        formatter: (value) => value, // Định dạng nhãn dữ liệu
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 5, // Đặt giá trị trục Y từ 1 đến 4
      },
    },
  };

  return (
  <div className="border">
    
    <Bar data={chartData} options={options} />
  </div>
  )
};

export default Rank_gan_nhat;
