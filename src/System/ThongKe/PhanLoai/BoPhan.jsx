import React, { useEffect, useState } from 'react'
import { Bar } from 'react-chartjs-2';
import {
    Chart,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
  } from "chart.js";
  
  Chart.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const BoPhan = ({ startDate, endDate,topN }) => {
    const [chartData, setChartData] = useState({ labels: [], datasets: [] });

  // Hàm lấy dữ liệu từ API
  const fetchDataDungMay = async () => {
    try {
      const apiUrl = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.getlisterror.get_total_time_by_bo_phan?ngay_bat_dau=${startDate}&ngay_ket_thuc=${endDate}`;
      const response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
      });
      const result = await response.json();

      if (result.message) {
        const sortedData = result.message.sort(
          (a, b) => b.total_time - a.total_time
        );
        const topData = sortedData.slice(0, topN); // Get top N results

        const labels = topData.map((item) => item.bpql_loi);
        const data = topData.map((item) => item.total_time);

        setChartData({
          labels: labels,
          datasets: [
            {
              label: "Tổng thời gian dừng máy (phút)",
              data: data,
              backgroundColor: "rgba(255, 91,0, 0.7)",
              borderColor: "rgba(255, 91,0, 1)",
              borderWidth: 1,
            },
          ],
        });
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    if (startDate && endDate) {
      fetchDataDungMay();
    }
  }, [startDate, endDate, topN]); // Fetch data again when topN changes

  return (
    <div className="chart-container">
      <h2 className="text-xl font-bold my-2">Biểu đồ theo bộ phận</h2>
      <Bar data={chartData} />
    </div>
  );
}

export default BoPhan
