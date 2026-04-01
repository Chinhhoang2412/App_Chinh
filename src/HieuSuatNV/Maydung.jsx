import React, { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
} from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";
import { Bar } from "react-chartjs-2";
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  ChartDataLabels
);


function MayChayTheoNgay() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [selectedTime, setSelectedTime] = useState("08:00");
  const [latestFileId, setLatestFileId] = useState("");

  const [zones, setZones] = useState([]);
  const [selectedZone, setSelectedZone] = useState("");
  const [machineZoneMap, setMachineZoneMap] = useState({});

  const apiKey = "422e900aa1fee43";
  const apiSecret = "d0cc88ed0f4c948";
  const authHeader = { Authorization: `token ${apiKey}:${apiSecret}` };

  const ddMMyy = (d) => {
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yy = String(d.getFullYear()).slice(-2);
    return `${dd}${mm}${yy}`;
  };

  const fetchMachines = async () => {
    try {
      const res = await fetch(
        "http://apps.htmp.vn:8000/api/resource/May duc hs?fields=" +
          JSON.stringify(["may_duc", "zone"]) +
          "&limit_page_length=1000",
        { headers: authHeader }
      );
      const json = await res.json();
      if (res.ok && json.data) {
        const map = {};
        const zoneSet = new Set();

        json.data.forEach((m) => {
          const normalized = String(parseInt(m.may_duc, 10));
          map[normalized] = m.zone;
          zoneSet.add(m.zone);
        });

        setMachineZoneMap(map);
        setZones([...zoneSet]);
        if (!selectedZone && zoneSet.size > 0) {
          setSelectedZone([...zoneSet][0]);
        }
      } else {
        console.error("API May duc hs lỗi:", json);
      }
    } catch (err) {
      console.error("Lỗi fetch máy đúc:", err);
    }
  };

  const fetchLatestRowsForDate = async (dateObj) => {
    try {
      const prefix = ddMMyy(dateObj);
      const apiUrl = "http://apps.htmp.vn:8000/api/resource/File KHSX";
      const params = new URLSearchParams({
        fields: JSON.stringify(["name", "creation"]),
        filters: JSON.stringify([["name", "like", `${prefix}%`]]),
        limit_page_length: 100,
      });
      const fullUrl = `${apiUrl}?${params}`;
      const res = await fetch(fullUrl, { headers: authHeader });
      const json = await res.json();
      if (!res.ok) {
        return { name: null, rows: [] };
      }
      const docs = json.data || [];
      if (!docs.length) return { name: null, rows: [] };

      docs.sort((a, b) => new Date(b.creation) - new Date(a.creation));
      const latestDoc = docs[0];

      const detailRes = await fetch(
        `http://apps.htmp.vn:8000/api/resource/File KHSX/${latestDoc.name}`,
        { headers: authHeader }
      );
      const detailJson = await detailRes.json();
      if (detailRes.ok && detailJson.data) {
        const child = detailJson.data.ke_hoach_chay_may || [];
        const mapped = child.map((r) => ({
          may: (r.may || "").toString().trim(),
          nhanSu: parseFloat(r.nhan_su_sx || 0) || 0,
          tg_bd: parseFloat(r.tg_bd || 0) || 0,
          tg_kt: parseFloat(r.tg_kt || 0) || 0,
          fileDate: dateObj.toISOString().split("T")[0],
        }));
        return { name: latestDoc.name, rows: mapped };
      } else {
        return { name: latestDoc.name, rows: [] };
      }
    } catch (err) {
      return { name: null, rows: [] };
    }
  };

  const fetchData = async (dateStr) => {
    try {
      setLoading(true);
      setRows([]);
      setLatestFileId("");

      const dateObj = new Date(dateStr);
      const prevDateObj = new Date(dateObj);
      prevDateObj.setDate(prevDateObj.getDate() - 1);

      const [resToday, resPrev] = await Promise.all([
        fetchLatestRowsForDate(dateObj),
        fetchLatestRowsForDate(prevDateObj),
      ]);

      if (resToday.name) setLatestFileId(resToday.name);
      else if (resPrev.name) setLatestFileId(resPrev.name);

      setRows([...resPrev.rows, ...resToday.rows]);
    } catch (err) {
      console.error("Lỗi lấy data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMachines();
  }, []);

  useEffect(() => {
    fetchData(selectedDate);
  }, [selectedDate]);

  const buildLocalDateTime = (dateStr, hour, minute = 0) => {
    const d = new Date(dateStr);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate(), hour, minute, 0);
  };

  const getRunWindow = (row) => {
    const tg_bd = Number(row.tg_bd || 0);
    const tg_kt = Number(row.tg_kt || 0);
    if (tg_bd === 0 && tg_kt === 0) return null;

    const start = buildLocalDateTime(
      row.fileDate,
      Math.floor(tg_bd),
      Math.round((tg_bd % 1) * 60) || 0
    );
    let end = buildLocalDateTime(
      row.fileDate,
      Math.floor(tg_kt),
      Math.round((tg_kt % 1) * 60) || 0
    );
    if (tg_kt <= tg_bd) {
      end.setDate(end.getDate() + 1);
    }
    return { start, end };
  };

  const machinesInZone = Object.keys(machineZoneMap)
    .filter((m) => machineZoneMap[m] === selectedZone)
    .sort((a, b) => Number(a) - Number(b));

  const [selHourStr, selMinStr] = selectedTime.split(":");
  const checkTime = buildLocalDateTime(
    selectedDate,
    Number(selHourStr || 0),
    Number(selMinStr || 0)
  );

  const dataPerMachine = machinesInZone.map((machineNormalized) => {
    const matchedRows = rows.filter((r) => {
      const rNormalized = String(parseInt(r.may, 10));
      return rNormalized === String(machineNormalized);
    });
    let total = 0;
    for (const r of matchedRows) {
      const window = getRunWindow(r);
      if (!window) continue;
      if (checkTime >= window.start && checkTime < window.end) {
        total += Number(r.nhanSu || 0);
      }
    }
    return { machine: machineNormalized, value: total };
  });

  // --- cộng dồn nhân sự cho line ---
  let runningTotal = 0;
  const cumulativeValues = dataPerMachine.map((d) => {
    runningTotal += d.value;
    return runningTotal;
  });

  const chartData = {
    labels: dataPerMachine.map((d) => d.machine),
    datasets: [
      {
        type: "bar",
        label: `Số nhân sự tại ${selectedTime} (${selectedDate})`,
        data: dataPerMachine.map((d) => d.value),
        backgroundColor: "rgb(180, 180, 180, 0.8)",
        borderColor: "rgb(180, 180, 180, 1)",
        borderWidth: 1,
        yAxisID: "y",
      },
      {
        type: "line",
        label: "Tổng cộng dồn",
        data: cumulativeValues,
        borderColor: "rgb(255, 165, 0)",
        backgroundColor: "rgb(255, 165, 0, 0.3)",
        borderWidth: 2,
        fill: false,
        tension: 0.3,
        yAxisID: "y1",
      },
    ],
  };

  const chartOptions = {
  responsive: true,
  plugins: {
    legend: { position: "top" },
    title: {
      display: true,
      text: `Biểu đồ số nhân sự theo máy - Zone: ${selectedZone || ""}`,
    },
    datalabels: {
      display: (context) => context.dataset.type === "line", // chỉ hiển thị cho line
      align: "top",       // đưa số lên trên chấm
      anchor: "end",      // neo theo hướng lên
      font: {
        weight: "bold",
      },
      color: "black",
      formatter: (value) => value.toFixed(1), // hiển thị 1 chữ số thập phân
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      position: "left",
      title: { display: true, text: "Số nhân sự" },
    },
    y1: {
      beginAtZero: true,
      position: "right",
      grid: { drawOnChartArea: false },
      title: { display: true, text: "Cộng dồn" },
    },
  },
};


  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">
        Biểu đồ số nhân sự theo máy (bản mới nhất)
      </h2>

      <div className="mb-4 flex gap-4 items-center">
        <div>
          <label className="mr-2 font-semibold">Chọn ngày:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border px-2 py-1 rounded"
          />
        </div>

        <div>
          <label className="mr-2 font-semibold">Chọn giờ:</label>
          <input
            type="time"
            value={selectedTime}
            onChange={(e) => setSelectedTime(e.target.value)}
            className="border px-2 py-1 rounded"
          />
        </div>

        {zones.length > 0 && (
          <div>
            <label className="mr-2 font-semibold">Chọn zone:</label>
            <select
              value={selectedZone}
              onChange={(e) => setSelectedZone(e.target.value)}
              className="border px-2 py-1 rounded"
            >
              {zones.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {latestFileId && (
        <p className="mb-4">
          <span className="font-semibold">File đang dùng (ngày chọn):</span>{" "}
          <span className="bg-gray-100 px-2 py-1 rounded border">
            {latestFileId}
          </span>
        </p>
      )}

      {loading ? (
        <p>Đang tải...</p>
      ) : machinesInZone.length === 0 ? (
        <p>Không có máy trong zone này</p>
      ) : (
        <>
          <Bar data={chartData} options={chartOptions} height={100} />
          <p className="mt-2 text-sm text-gray-600">
            Ghi chú: máy không chạy tại thời điểm được gán giá trị 0. Các record
            tg_bd=0 và tg_kt=0 bị bỏ qua.
          </p>
        </>
      )}
    </div>
  );
}

export default MayChayTheoNgay;
