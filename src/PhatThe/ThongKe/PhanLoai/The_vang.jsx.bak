import React, { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const The_vang = ({ data }) => {
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: [],
  });
  const countTheVangByNV = (data) => {
    const countMap = {};

    data.forEach((item) => {
      if (item.the_vang === 1) { // Kiểm tra nếu thẻ vàng
        const key = item.pic_ma_nv; // Dùng mã nhân viên làm khóa chính
        if (!countMap[key]) {
          countMap[key] = {
            pic_ma_nv: item.pic_ma_nv,
            pic_ho_ten: item.pic_ho_ten,
            count: 1,
          };
        } else {
          countMap[key].count += 1; // Tăng số lượng thẻ vàng
        }
      }
    });

    return Object.values(countMap); // Trả về mảng dữ liệu đã xử lý
  };

  useEffect(() => {
    const filteredData = countTheVangByNV(data);
    const labels = filteredData.map(item => item.pic_ho_ten); // Họ tên làm label
    const counts = filteredData.map(item => item.count); // Số lượng thẻ vàng

    const sortedIndices = counts
      .map((value, index) => ({ index, value }))
      .sort((a, b) => b.value - a.value)
      .map((item) => item.index);

    // Sort labels and counts accordingly
    const sortedLabels = sortedIndices.map(index => labels[index]);
    const sortedCounts = sortedIndices.map(index => counts[index]);

    setChartData({
      labels: sortedLabels,
      datasets: [
        {
          label: 'Số thẻ vàng',
          data: sortedCounts,
          backgroundColor: 'rgba(255,200, 0, 0.5 )', // Màu vàng
          borderColor: 'rgba(255, 206, 86, 1)',
          borderWidth: 1,
        },
      ],
    });
  }, [data]); // Chạy effect khi data thay đổi

  const options = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
      },
      title: {
        display: true,
        text: 'Biểu đồ số thẻ vàng theo nhân viên',
      },
      datalabels: {
        display: true, // Hiển thị nhãn dữ liệu
        color: 'black',
        anchor: 'center',
        align: 'center',
        formatter: (value) => value, // Định dạng nhãn dữ liệu
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        stepSize: 1,
        max: (Math.max(...chartData.datasets[0]?.data || [0])) + 1,
      },
    },
  };

  return (
    <div>
      <Bar
        data={chartData} options={options}
      />
    </div>
  );
};

export default The_vang;
