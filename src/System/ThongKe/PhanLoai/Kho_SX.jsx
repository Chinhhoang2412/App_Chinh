import React, { useEffect, useState } from "react";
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

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const Kho_SX = () => {
  const [data, setData] = useState({
    labels: ["Tổng thời gian kho xử lý", "Tổng thời gian sản xuất xử lý", "Tổng số lệnh SX chưa xác nhận"],
    datasets: [
      {
        label: "Thời gian (phút) và số lượng",
        data: [0, 0, 0], // Default data
        backgroundColor: ["#4CAF50", "#FF9800", "#2196F3"],
      },
    ],
  });

  const [startDatetime, setStartDatetime] = useState("");
  const [endDatetime, setEndDatetime] = useState("");

  const fetchData = async () => {
    try {
      const formattedStart = startDatetime.replace("T", " ") + ":00";
      const formattedEnd = endDatetime.replace("T", " ") + ":00";

      const response = await fetch(
        `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.getlisterror.get_sxkho?start_dt=${formattedStart}&end_dt=${formattedEnd}`,
        {
          method: "GET",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        }
      );
      if (!response.ok) {
        throw new Error("Lỗi khi lấy dữ liệu");
      }

      const result = await response.json();

      // Check if result.message is available
      if (!result.message) {
        console.error("Dữ liệu không hợp lệ:", result);
        return;
      }

      const { total_xu_ly, total_xac_nhan, count_data } = result.message;

      // Update chart data
      setData((prevData) => ({
        ...prevData,
        datasets: [
          {
            ...prevData.datasets[0],
            data: [total_xu_ly, total_xac_nhan, count_data],
          },
        ],
      }));
    } catch (error) {
      console.error("Lỗi khi gọi API:", error);
    }
  };

  useEffect(() => {
    fetchData(); // Fetch data when the component is first rendered
  }, []);

  return (
    <div>
      <div className="flex space-x-4 mb-4">
        <input
          type="datetime-local"
          value={startDatetime}
          onChange={(e) => setStartDatetime(e.target.value)}
          className="border p-2 rounded"
        />
        <input
          type="datetime-local"
          value={endDatetime}
          onChange={(e) => setEndDatetime(e.target.value)}
          className="border p-2 rounded"
        />
        <button
          onClick={fetchData}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Lọc
        </button>
      </div>
      <Bar
        data={data}
        options={{
          responsive: true,
          plugins: {
            legend: {
              position: "top",
            },
            title: {
              display: true,
              text: "Tóm tắt dữ liệu kho và sản xuất",
            },
          },
        }}
      />
    </div>
  );
};

export default Kho_SX;
