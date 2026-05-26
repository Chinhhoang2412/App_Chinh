import React, { useEffect, useState } from "react";
import { Line, Bar, Pie } from "react-chartjs-2";
import axios from "axios";
import ChartDataLabels from "chartjs-plugin-datalabels";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Tooltip,
  Legend,
  ChartDataLabels
);

const Dashboard = () => {
  const [option, setOption] = useState("ngay");
  const [date, setDate] = useState(getToday());
  const [data, setData] = useState(null);

  function getToday() {
    const d = new Date();
    return d.toISOString().slice(0, 10);
  }

  useEffect(() => {
    const delay = setTimeout(() => {
      fetchData();
    }, 300);

    return () => clearTimeout(delay);
  }, [option, date]);

  const fetchData = async () => {
    try {
      const res = await axios.get(
        "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.nhuataynong.get_dashboard",
        {
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          params: { option, date },
        }
      );
      setData(res.data.message);
    } catch (err) {
      console.error(err);
    }
  };

  const buildSingleTypeData = (typeKey, timeKey, label, color) => {
    if (!data || !data[typeKey] || !data[typeKey][timeKey]) return {};

    const source = data[typeKey][timeKey];

    return {
      labels: source.labels,
      datasets: [
        {
          label,
          data: source.datasets,
          backgroundColor: color,
          borderRadius: 10,
          borderWidth: 1,
        },
      ],
    };
  };

  // ====== build line chart ======
  const buildLineData = () => {
    if (!data) return {};

    return {
      labels: data.chart.labels,
      datasets: [
        {
          label: "Phát sinh",
          data: data.chart.datasets.phat_sinh,
          borderColor: "#3b82f6",
          backgroundColor: "rgba(59,130,246,0.2)",
          tension: 0.4,
          pointRadius: 4,
          borderWidth: 2,
          fill: true,
        },
        {
          label: "Thay khuôn",
          data: data.chart.datasets.thay_khuon,
          borderColor: "#10b981",
          backgroundColor: "rgba(16,185,129,0.2)",
          tension: 0.4,
          pointRadius: 4,
          borderWidth: 2,
          fill: true,
        },
        {
          label: "Thử khuôn",
          data: data.chart.datasets.thu_khuon,
          borderColor: "#f59e0b",
          backgroundColor: "rgba(245,158,11,0.2)",
          tension: 0.4,
          pointRadius: 4,
          borderWidth: 2,
          fill: true,
        },
      ],
    };
  };

  // ====== bar: thực tế vs tiêu chuẩn ======
  const buildBarData = () => {
    if (!data || !data.today_compare) return {};

    return {
      labels: ["Tiêu chuẩn", "Thực tế"],
      datasets: [
        {
          data: [
            data.today_compare.tieu_chuan || 0,
            data.today_compare.thuc_te || 0,
          ],
          backgroundColor: [
            "rgba(34,197,94,0.8)", // xanh
            "rgba(239,68,68,0.8)", // đỏ
          ],
          borderRadius: 12,
        },
      ],
    };
  };

  const barOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },

      tooltip: {
        backgroundColor: "#111827",
        titleColor: "#fff",
        bodyColor: "#fff",
      },

      datalabels: {
        color: "#111827", // chữ đen
        anchor: "end",
        align: "top",
        offset: 4,
        clamp: true,
        font: {
          weight: "bold",
          size: 13,
        },
        formatter: (value) => value,
      },
    },

    scales: {
      y: {
        beginAtZero: true,
        grace: "15%", // chừa khoảng trên để hiện số
        grid: {
          color: "#e5e7eb",
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Dashboard Nhựa Tay Nòng</h2>

      {/* filter */}
      <div style={{ marginBottom: 20 }}>
        <select value={option} onChange={(e) => setOption(e.target.value)}>
          <option value="ngay">Ngày</option>
          <option value="tuan">Tuần</option>
          <option value="thang">Tháng</option>
        </select>

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          style={{ marginLeft: 10 }}
        />
      </div>

      {/* 1. line chart */}
      <div className="grid grid-cols-2">
        <div style={{ marginBottom: 40 }}>
          <h3>Biểu đồ theo loại</h3>
          {data && (
            <Bar
              key={option}
              data={buildLineData()}
              options={{
                responsive: true,
                plugins: {
                  legend: {
                    position: "top",
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                  },
                },
              }}
            />
          )}
        </div>

        {/* 2. bar chart */}
        <div style={{ marginBottom: 40 }}>
          <h3>Thực tế vs Tiêu chuẩn (Ngày hiện tại)</h3>
          {data && <Bar options={barOptions} data={buildBarData()} />}
        </div>
      </div>

      {/* 3. phát sinh */}
      <h3>Thay khuôn</h3>
      <div className="grid grid-cols-3 gap-4">
        <div style={{ marginBottom: 40 }}>
          <h4>Theo ngày</h4>
          {data && (
            <Bar
              options={barOptions}
              data={buildSingleTypeData(
                "thay_khuon_data",
                "ngay",
                "Thay khuôn - Ngày",
                "rgba(16,185,129,0.8)"
              )}
            />
          )}
        </div>

        <div style={{ marginBottom: 40 }}>
          <h4>Theo tuần</h4>
          {data && (
            <Bar
              options={barOptions}
              data={buildSingleTypeData(
                "thay_khuon_data",
                "tuan",
                "Thay khuôn - Tuần",
                "rgba(16,185,129,0.8)"
              )}
            />
          )}
        </div>

        <div style={{ marginBottom: 40 }}>
          <h4>Theo tháng</h4>
          {data && (
            <Bar
              options={barOptions}
              data={buildSingleTypeData(
                "thay_khuon_data",
                "thang",
                "Thay khuôn - Tháng",
                "rgba(16,185,129,0.8)"
              )}
            />
          )}
        </div>
      </div>

      {/* 4. thay khuôn */}
      <h3>Phát sinh</h3>
      <div className="grid grid-cols-3 gap-4">
        <div style={{ marginBottom: 40 }}>
          <h4>Theo ngày</h4>
          {data && (
            <Bar
              options={barOptions}
              data={buildSingleTypeData(
                "phat_sinh_data",
                "ngay",
                "Phát sinh - Ngày",
                "rgba(59,130,246,0.8)"
              )}
            />
          )}
        </div>

        <div style={{ marginBottom: 40 }}>
          <h4>Theo tuần</h4>
          {data && (
            <Bar
              options={barOptions}
              data={buildSingleTypeData(
                "phat_sinh_data",
                "tuan",
                "Phát sinh - Tuần",
                "rgba(59,130,246,0.8)"
              )}
            />
          )}
        </div>

        <div style={{ marginBottom: 40 }}>
          <h4>Theo tháng</h4>
          {data && (
            <Bar
              options={barOptions}
              data={buildSingleTypeData(
                "phat_sinh_data",
                "thang",
                "Phát sinh - Tháng",
                "rgba(59,130,246,0.8)"
              )}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
