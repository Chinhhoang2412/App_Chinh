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
// import Annotation from "chartjs-plugin-annotation";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

const Kho = () => {
  const [data, setData] = useState({
    labels: ["Tổng số máy", "Tổng số lệnh", "Thực hiện","Thời gian trung bình (phút)"],
    datasets: [
      {
        label: "Số lượng",
        data: [0, 0, 0, 0], // Dữ liệu mặc định
        backgroundColor: ["#4CAF50", "#FF9800", "#a9e3ea", "#2196F3"],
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
        `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.getlisterror.get_summary?start_datetime=${formattedStart}&end_datetime=${formattedEnd}`,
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

      // Kiểm tra dữ liệu trả về
      if (!result.message) {
        console.error("Dữ liệu không hợp lệ:", result);
        return;
      }

      const { total_may_duc, total_data, total_with_tg_ket_thuc, total_processing_time } =
        result.message;

        const thoi_gian_trung_binh = 
        total_data > 0 ? total_processing_time / total_data : 0;

      setData((prevData) => ({
        ...prevData,
        datasets: [
          {
            ...prevData.datasets[0],
            data: [total_may_duc , total_data, total_with_tg_ket_thuc, thoi_gian_trung_binh.toFixed(2)],
          },
        ],
      }));
    } catch (error) {
      console.error("Lỗi khi gọi API:", error);
    }
  };

  useEffect(() => {
    fetchData(); // Gọi API khi component được render lần đầu
  }, []);

  return (
    <div className="chart-container">
      <div className="filter-container flex space-x-4 mb-4">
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
              text: "Tóm tắt dữ liệu",
            },
            datalabels: {
              anchor: 'end', // Vị trí nhãn
              align: 'end', // Căn chỉnh nhãn
              formatter: (value, context) => 
                context.dataIndex === 0 ? `${value}/111` : value, // Hiển thị giá trị
              color: 'black', // Màu chữ
              font: {
                weight: 'bold',
                size: 14, // Kích thước chữ
              },
            },
          },
        }}
      />
    </div>
  );
};

export default Kho;
