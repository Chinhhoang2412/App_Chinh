import React, { useEffect, useState } from "react";
import { Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  ArcElement,
  LineElement,
  PointElement,
  LineController,
} from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  ChartDataLabels,
  LineElement,
  PointElement,
  LineController
);

const ChartSection = ({ api, year, month, week, label }) => {
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });
  const pieApis = [
    "check_theo_thang",
    "kz_duyet_theo_tuan",
    "kz_duyet_theo_thang",
    "kz_duyet_theo_nam",
  ];
  const stackedApis = ["check_tuan", "check_thang", "check_nam"];
  const isPieChart = pieApis.includes(api);

  useEffect(() => {
    const fetchData = async () => {
      const params = new URLSearchParams(
        api.includes("_thang")
          ? { month, year }
          : api.includes("_tuan")
          ? { week, year }
          : { year }
      ).toString();

      const url = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.kaizen.${api}?${params}`;

      try {
        const res = await fetch(url, {
          method: "GET",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        });
        const json = await res.json();
        const { labels, data, targets, percent, OK, NG, total } = json.message;

        let processedTargets = targets || [];
        let processedPercent = percent || [];

        if (stackedApis.includes(api)) {
          setChartData({
            labels,
            datasets: [
              {
                label: "NG",
                data: NG,
                backgroundColor: "rgba(239,68,68,0.75)",
                stack: "result",
                datalabels: {
  color: "#000",
  font: {
    weight: "bold", // Đậm
    size: 12,       // Kích cỡ (tăng lên tùy ý)
  },
  formatter: (v) => (v > 0 ? v : ""),
},
              },
              {
                label: "OK",
                data: OK,
                backgroundColor: "rgba(34,197,94,0.75)",
                stack: "result",
                datalabels: {
  anchor: "start",
  align: "top",
  color: "#000",
  font: {
    weight: "bold", // Đã có bold
    size: 12,       // THÊM DÒNG NÀY: Chỉnh size to hơn hẳn để nổi bật
  },
  formatter: (v) => (v > 0 ? v : ""),
},
              },
              // ⭐ TOTAL DATASET (ẨN CỘT – CHỈ HIỆN SỐ)
              {
                label: "Tổng",
                data: total,
                backgroundColor: "transparent",
                stack: "result",
                datalabels: {
    anchor: "start",
    align: "top",
    color: "#000",
    font: {
      weight: "bold", // THÊM DÒNG NÀY: Làm đậm số trên cột
      size: 12,       // THÊM DÒNG NÀY: Làm to số trên cột
    },
    formatter: (value) => value.toLocaleString(),
  },
              },
            ],
          });
          return;
        }

        if (isPieChart) {
          const pieLabels = labels?.length ? labels : ["Trả lại", "Duyệt"];
          const pieData = data?.length ? data : [0, 0];

          const pieColors = [
            "rgba(239,68,68,0.75)", // Trả lại - đỏ
            "rgba(34,197,94,0.75)", // Duyệt - xanh
          ];

          setChartData({
            labels: pieLabels,
            datasets: [
              {
                label,
                data: pieData,
                backgroundColor: pieColors,
                borderWidth: 1,
                datalabels: {
        color: "#000", // Màu chữ (trắng cho dễ nhìn trên nền đỏ/xanh)
        font: {
          weight: "bold",
          size: 14,     // Chỉnh kích cỡ 16 cho đồng bộ
        },
        formatter: (value) => value.toLocaleString(),
      },
              },
            ],
          });
        } else {
          // Màu cột theo target
          const backgroundColors = data.map((v, i) => {
            const targetVal = processedTargets?.[i] ?? 0;
            return v < targetVal
              ? "rgba(239,68,68,0.7)"
              : "rgba(59,131,246,0.7)";
          });

          // Chuyển Target thành object {x, y}
          const lineData = processedTargets.map((v, i) => ({
            x: labels[i],
            y: v,
          }));

          const datasets = [];

          // ✅ Đẩy dataset line vào trước dataset bar
          if (processedTargets.length > 0) {
            datasets.push({
              type: "line",
              label: "Target",
              data: lineData,
              borderColor: "red",
              backgroundColor: "red",
              borderWidth: 2,
              pointRadius: 3,
              pointHoverRadius: 4,
              fill: false,
              tension: 0.2,
              yAxisID: "y",
              order: 1, // Gán order nhỏ hơn
              clip: false,
              parsing: { xAxisKey: "x", yAxisKey: "y" },
              datalabels: {
                anchor: "end",
                align: "top",
                padding: -5,
                color: "red",
                font: { weight: "bold", size: 14 },
                formatter: (value) => value.y.toLocaleString(),
              },
            });
          }

          // ✅ Đẩy dataset bar vào sau
          datasets.push({
            type: "bar",
            label,
            data,
            backgroundColor: backgroundColors,
            yAxisID: "y",
            order: 2, // Gán order lớn hơn
            datalabels: {
              anchor: "end",
              align: "top",
              color: "#000",
              font: {
      weight: "bold", // Làm đậm số (ví dụ: 'Ca C' sẽ có số 3 đậm hơn)
      size: 14,       // Làm to số (thay đổi giá trị 16 này tùy ý bạn)
    },
              formatter: (value) => value.toLocaleString(),
            },
          });

          setChartData({ labels, datasets });
        }
      } catch (err) {
        console.error("Fetch error:", err);
      }
    };

    fetchData();
  }, [api, year, month, week, label]);

  return (
    <div className="border p-4 rounded shadow bg-white">
      <h3 className="font-semibold mb-2 text-center">{label}</h3>
      {isPieChart ? (
        <div className="flex justify-center items-center">
          <div style={{ width: "300px", height: "300px" }}>
            <Pie
              data={chartData}
              options={{
                responsive: true,
                plugins: { legend: { display: true, position: "top" } },
              }}
            />
          </div>
        </div>
      ) : (
        <Bar
          data={chartData}
          options={{
            responsive: true,
            interaction: { mode: "index" },
            plugins: {
              legend: { display: true, position: "top" },
              datalabels: { color: "#000" },
            },
            // scales: { y: { beginAtZero: true } },
            scales: {
  x: { 
    stacked: true,
    ticks: {
      color: "black",          // <--- Đổi màu chữ tên cột ở đây
      font: {
        weight: "normal",      // <--- Đổi độ đậm chữ ở đây
        size: 12             // <--- Đổi kích cỡ chữ nếu muốn
      }
    }
  },
  y: { stacked: true, beginAtZero: true },
},
          }}
        />
      )}
    </div>
  );
};

export default ChartSection;
