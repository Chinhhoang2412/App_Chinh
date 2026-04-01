import React, { useEffect, useState, useMemo } from "react";
import { Bar } from "react-chartjs-2";
import { useNavigate } from "react-router-dom";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  LineController,
} from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";

const lineOnTopPlugin = {
  id: "lineOnTopPlugin",
  afterDatasetsDraw: (chart) => {
    const ctx = chart.ctx;
    chart.data.datasets.forEach((dataset, i) => {
      if (dataset.type === "line") {
        const meta = chart.getDatasetMeta(i);
        ctx.save();
        meta.controller.draw();
        ctx.restore();
      }
    });
  },
};

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ChartDataLabels,
  lineOnTopPlugin,
  LineController,
);

const token = "422e900aa1fee43:d0cc88ed0f4c948";
const authHeader = { Authorization: `token ${token}` };

const baseUrlMayDuc = "https://apps.htmp.vn:444/api/resource/May%20duc%20hs";
const baseUrlTheoDoiSanXuat = "https://apps.htmp.vn:444/api/resource/Theo%20doi%20san%20xuat";
const baseUrlKHSX = "https://apps.htmp.vn:444/api/resource/File KHSX";

const getRandomColor = () => {
  const letters = "0123456789ABCDEF";
  let color = "#";
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
};

const getTodayString = () => new Date().toISOString().split("T")[0];
const getCurrentTimeString = () =>
  new Date().toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
const parseTimeToMinutes = (timeStr) => {
  if (!timeStr) return 0;
  const [hours, minutes] = timeStr.split(":").map(Number);
  return hours * 60 + minutes;
};
const ddMMyy = (d) => {
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yy = String(d.getFullYear()).slice(-2);
  return `${dd}${mm}${yy}`;
};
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

const buildHourRange08 = () =>
  Array.from({ length: 24 }, (_, i) => String((8 + i) % 24).padStart(2, "0"));

const hourToIndex08 = (hour) => (hour >= 8 ? hour - 8 : hour + 16);

const avg = (arr) => {
  const valid = arr.filter((v) => typeof v === "number");
  return valid.length
    ? (valid.reduce((a, b) => a + b, 0) / valid.length).toFixed(1)
    : "-";
};

function NhapHieuSuat() {
  const navigate = useNavigate();
  const [zone, setZone] = useState("1");
  const [selectedDate, setSelectedDate] = useState(getTodayString());
  const [selectedTime, setSelectedTime] = useState(getCurrentTimeString());

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [allMachinesInZone, setAllMachinesInZone] = useState([]);
  const [actualData, setActualData] = useState([]);
  const [plannedData, setPlannedData] = useState([]);
  const [latestFileId, setLatestFileId] = useState("");

  const fetchPlannedDataForDate = async (dateObj) => {
    try {
      const prefix = ddMMyy(dateObj);
      const params = new URLSearchParams({
        fields: JSON.stringify(["name", "creation"]),
        filters: JSON.stringify([["name", "like", `${prefix}%`]]),
        limit_page_length: 100,
      });
      const res = await fetch(`${baseUrlKHSX}?${params}`, {
        headers: authHeader,
      });
      const json = await res.json();
      if (!res.ok || !json.data || json.data.length === 0)
        return { name: null, rows: [] };

      const latestDoc = json.data.sort(
        (a, b) => new Date(b.creation) - new Date(a.creation)
      )[0];

      const detailRes = await fetch(`${baseUrlKHSX}/${latestDoc.name}`, {
        headers: authHeader,
      });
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
      }
      return { name: latestDoc.name, rows: [] };
    } catch (err) {
      console.error("Lỗi fetch KHSX:", err);
      return { name: null, rows: [] };
    }
  };

  useEffect(() => {
    if (!selectedDate || !zone) return;

    const fetchCombinedData = async () => {
      setLoading(true);
      setError(null);
      try {
        const urlMayDuc = `${baseUrlMayDuc}?fields=["may_duc"]&filters=[["zone","=","${zone}"]]&limit_page_length=200`;
        const mayDucResponse = await fetch(urlMayDuc, {
          headers: authHeader,
        }).then((res) => res.json());
        const machines = (mayDucResponse.data || [])
          .map((item) => item.may_duc)
          .sort((a, b) => Number(a) - Number(b));

        if (machines.length === 0) {
          setError(`Không tìm thấy máy nào trong Zone ${zone}.`);
          setAllMachinesInZone([]);
          setActualData([]);
          setPlannedData([]);
          setLoading(false);
          return;
        }
        setAllMachinesInZone(machines);

        const prevDateObj = new Date(selectedDate);
        prevDateObj.setDate(prevDateObj.getDate() - 1);
        const prevDate = prevDateObj.toISOString().slice(0, 10);

        const [actualResult, plannedResultToday, plannedResultPrev] =
          await Promise.all([
            (async () => {
              const urlParentNames = `${baseUrlTheoDoiSanXuat}?fields=["name"]&filters=[["date","in",["${prevDate}","${selectedDate}"]]]&limit_page_length=500`;
              const parentNamesResponse = await fetch(urlParentNames, {
                headers: authHeader,
              }).then((res) => res.json());
              const parentRecords = parentNamesResponse.data || [];
              if (parentRecords.length === 0) return [];

              const detailPromises = parentRecords.map((rec) =>
                fetch(`${baseUrlTheoDoiSanXuat}/${rec.name}`, {
                  headers: authHeader,
                }).then((res) => res.json())
              );
              const detailResponses = await Promise.all(detailPromises);

              let assignments = [];
              detailResponses.forEach((res) => {
                const data = res.data;
                if (data && data.table_hieusuat) {
                  assignments = assignments.concat(
                    data.table_hieusuat.map((a) => ({
                      ...a,
                      kip: data.kip,
                      date: data.date,
                    }))
                  );
                }
              });
              return assignments;
            })(),
            fetchPlannedDataForDate(new Date(selectedDate)),
            fetchPlannedDataForDate(prevDateObj),
          ]);

        setActualData(actualResult);
        setPlannedData([...plannedResultPrev.rows, ...plannedResultToday.rows]);
        if (plannedResultToday.name) setLatestFileId(plannedResultToday.name);
        else if (plannedResultPrev.name)
          setLatestFileId(plannedResultPrev.name);
      } catch (err) {
        console.error(err);
        setError("Có lỗi xảy ra khi tải dữ liệu.");
        setAllMachinesInZone([]);
        setActualData([]);
        setPlannedData([]);
      } finally {
        setLoading(false);
      }
    };
    fetchCombinedData();
  }, [zone, selectedDate]);

  const chartDataAndOptions = useMemo(() => {
    if (allMachinesInZone.length === 0) {
      const emptyHeaders = Array(26)
        .fill(null)
        .map((_, i) => `Cột ${i + 1}`);
      const emptyRows = Array(3)
        .fill(null)
        .map((_, i) => ({ label: `Hàng ${i + 1}`, data: Array(26).fill("-") }));
      const emptyHourHeaders = Array(26)
        .fill(null)
        .map((_, i) => String(i).padStart(2, "0"));

      return {
        chartData: { labels: allMachinesInZone, datasets: [] },
        options: { plugins: { legend: { display: false } } },
        personnelCount: { chinh: 0, tangCa: 0 },
        tableData: {
          headers26: emptyHeaders,
          rows26: emptyRows,
          hourHeaders: emptyHourHeaders,
        },
      };
    }

    const selectedTimeInMinutes = parseTimeToMinutes(selectedTime);

    // Bước 1: Vẫn lọc theo ca làm việc như cũ để lấy đúng danh sách nhân viên của ca đó
    let assignmentsInShift = [];
    if (selectedTimeInMinutes < 480) {
      // Trước 8h sáng, lấy ca đêm hôm trước
      const prevDate = new Date(selectedDate);
      prevDate.setDate(prevDate.getDate() - 1);
      assignmentsInShift = actualData.filter(
        (e) =>
          e.date === prevDate.toISOString().slice(0, 10) && e.kip === "Kíp đêm"
      );
    } else if (selectedTimeInMinutes >= 480 && selectedTimeInMinutes < 1200) {
      // Từ 8h sáng đến 8h tối, lấy ca ngày
      assignmentsInShift = actualData.filter(
        (e) => e.date === selectedDate && e.kip === "Kíp ngày"
      );
    } else {
      // Sau 8h tối, lấy ca đêm hôm nay
      assignmentsInShift = actualData.filter(
        (e) => e.date === selectedDate && e.kip === "Kíp đêm"
      );
    }

    // Bước 2: Từ danh sách đã lọc, kiểm tra chi tiết start_time và end_time
    const filteredActualAssignments = assignmentsInShift.filter(
      (assignment) => {
        // Bỏ qua nếu không có start_time
        if (!assignment.start_time) {
          return false;
        }

        const startTimeInMinutes = parseTimeToMinutes(assignment.start_time);

        // Điều kiện 1: Thời gian chọn phải sau hoặc bằng lúc nhân viên bắt đầu làm
        const started = selectedTimeInMinutes >= startTimeInMinutes;
        if (!started) {
          return false;
        }

        // Điều kiện 2: Nhân viên chưa kết thúc công việc
        // Nếu end_time là null hoặc rỗng, coi như chưa kết thúc
        if (!assignment.end_time) {
          return true;
        }

        const endTimeInMinutes = parseTimeToMinutes(assignment.end_time);
        const notEnded = selectedTimeInMinutes < endTimeInMinutes;

        return notEnded;
      }
    );

    // --- LOGIC TÍNH TỔNG NHÂN SỰ ---
    const lamChinhSet = new Set();
    const tangCaSet = new Set();

    // 1. Lọc các phân công thuộc zone hiện tại
    const assignmentsInZone = filteredActualAssignments.filter((assignment) =>
      allMachinesInZone.includes(assignment.may_duc)
    );

    // 2. Lặp qua danh sách đã lọc để đếm
    assignmentsInZone.forEach((entry) => {
      if (entry.ma_nv) {
        // Chỉ đếm nếu có mã nhân viên
        if (entry.cong_viec === "Làm chính") {
          lamChinhSet.add(entry.ma_nv);
        } else if (entry.cong_viec === "Tăng ca") {
          tangCaSet.add(entry.ma_nv);
        }
      }
    });

    const personnelCount = {
      chinh: lamChinhSet.size,
      tangCa: tangCaSet.size,
    };
    // --- KẾT THÚC LOGIC TÍNH TỔNG NHÂN SỰ ---

    // --- PHẦN TÍNH TOÁN DỮ LIỆU BIỂU ĐỒ ---
    const checkTime = new Date(`${selectedDate}T${selectedTime}`);
    const plannedValues = allMachinesInZone.map((machineId) => {
      let plannedNs = 0;
      const matchedPlannedRows = plannedData.filter(
        (r) => parseInt(r.may, 10) === parseInt(machineId, 10)
      );
      for (const r of matchedPlannedRows) {
        const window = getRunWindow(r);
        if (window && checkTime >= window.start && checkTime < window.end) {
          plannedNs += r.nhanSu;
        }
      }
      return plannedNs;
    });

    const employeeMachineCount = assignmentsInZone.reduce((acc, entry) => {
      if (entry.ma_nv) acc[entry.ma_nv] = (acc[entry.ma_nv] || 0) + 1;
      return acc;
    }, {});

    const actualDatasetsByEmployee = assignmentsInZone.reduce((acc, entry) => {
      const { may_duc, ma_nv } = entry;
      if (!may_duc || !ma_nv) return acc;

      if (!acc[ma_nv]) {
        acc[ma_nv] = {
          label: ma_nv,
          data: Array(allMachinesInZone.length).fill(0),
          backgroundColor: getRandomColor(),
          stack: "Thực tế",
          yAxisID: "y",
        };
      }

      const machineIndex = allMachinesInZone.indexOf(may_duc);
      if (machineIndex !== -1) {
        const count = employeeMachineCount[ma_nv] || 1;
        acc[ma_nv].data[machineIndex] += 1 / count;
      }
      return acc;
    }, {});

    const actualEmployeeDatasets = Object.values(actualDatasetsByEmployee);
    const totalActualValues = Array(allMachinesInZone.length).fill(0);
    actualEmployeeDatasets.forEach((ds) => {
      ds.data.forEach((val, index) => {
        totalActualValues[index] += val;
      });
    });

    const cumulativePlanned = plannedValues.reduce(
      (acc, val) => [...acc, (acc.length > 0 ? acc[acc.length - 1] : 0) + val],
      []
    );
    const cumulativeActual = totalActualValues.reduce(
      (acc, val) => [...acc, (acc.length > 0 ? acc[acc.length - 1] : 0) + val],
      []
    );

    const normalizeMay = (v) =>
      String(v).trim().replace(/\D/g, "").padStart(3, "0");
    const machineSetInZone = new Set(allMachinesInZone.map(normalizeMay));

    const chartData = {
      labels: allMachinesInZone.map((m) => `Máy ${m}`),
      datasets: [
        {
          label: "Nhân sự Kế hoạch",
          data: plannedValues,
          backgroundColor: "rgb(180, 180, 180, 0.8)",
          borderColor: "rgb(180, 180, 180, 1)",
          stack: "Kế hoạch",
          yAxisID: "y",
        },
        ...actualEmployeeDatasets,
        {
          type: "line",
          label: "Cộng dồn Kế hoạch",
          data: cumulativePlanned,
          borderColor: "rgb(255, 165, 0)",
          backgroundColor: "rgb(255, 165, 0)",
          yAxisID: "y1",
          tension: 0.2,
        },
        {
          type: "line",
          label: "Cộng dồn Thực tế",
          data: cumulativeActual,
          borderColor: "rgb(255, 0, 0)",
          backgroundColor: "rgb(255, 0, 0)",
          yAxisID: "y1",
          tension: 0.2,
        },
      ],
    };

    const maxBarValue = Math.max(...plannedValues, ...totalActualValues);
    const maxLineValue = Math.max(...cumulativePlanned, ...cumulativeActual);

    const options = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            filter: (legendItem) => {
              const mainLabels = [
                "Nhân sự Kế hoạch",
                "Cộng dồn Kế hoạch",
                "Cộng dồn Thực tế",
              ];
              if (mainLabels.includes(legendItem.text)) {
                return true;
              }

              const dataset = chartData.datasets[legendItem.datasetIndex];
              if (dataset && dataset.stack === "Thực tế") {
                const dataSum = dataset.data.reduce((a, b) => a + b, 0);
                return dataSum > 0;
              }
              return false;
            },
          },
        },
        title: {
          display: true,
          text: `So sánh Hiệu suất Nhân sự - Zone ${zone}`,
        },
        datalabels: {
          display: (context) => {
            return context.dataset.data[context.dataIndex] > 0;
          },
          color: (context) => {
            if (context.dataset.stack) {
              return "#000000";
            }
            return context.dataset.borderColor;
          },
          font: (context) => {
            if (context.dataset.type === "line") {
              return { weight: "bold", size: 12 };
            }

            const barWidth = context.chart.getDatasetMeta(context.datasetIndex)
              .data[context.dataIndex]?.width;
            if (!barWidth) {
              return { weight: "bold", size: 12 };
            }

            if (barWidth < 8) {
              return { weight: "bold", size: 0 };
            }

            const calculatedSize = Math.round(barWidth / 3.5);
            const size = Math.max(7, Math.min(12, calculatedSize));

            return { weight: "bold", size: size };
          },
          anchor: (context) =>
            context.dataset.type === "line" ? "end" : "center",
          align: (context) =>
            context.dataset.type === "line" ? "top" : "center",
          offset: (context) => {
            if (context.dataset.type === "line") {
              if (context.dataset.label === "Cộng dồn Thực tế") {
                return 0;
              }
              return -2;
            }
            return 0;
          },
          formatter: (value, context) => {
            if (context.dataset.type === "line") {
              if (value % 1 === 0) {
                return value;
              }
              return value.toFixed(1);
            }
            return value.toFixed(1);
          },
        },
      },
      scales: {
        x: {
          stacked: true,
          grid: { display: false },
          ticks: {
            maxRotation: 45,
            minRotation: 45,
          },
        },
        y: {
          stacked: true,
          beginAtZero: true,
          max: Math.ceil(maxBarValue) + 5,
          title: { display: true, text: "Số lượng Nhân sự" },
        },
        y1: {
          position: "right",
          grid: { drawOnChartArea: false },
          title: { display: true, text: "Nhân sự Cộng dồn" },
          max: Math.ceil(maxLineValue * 1.15),
          beginAtZero: false,
          min: -15,
        },
      }, // 'scales' object closes here
    };

    // --- LOGIC TẠO DỮ LIỆU BẢNG (3 HÀNG x 26 CỘT) ---
    // const NUM_COLS = 26;

    // // 1. Dữ liệu 3 hàng
    // const rows26 = [
    //     { label: "KH", data: Array(NUM_COLS).fill(0).map((_, i) => plannedValues[i] !== undefined ? plannedValues[i].toFixed(1) : "-") },
    //     { label: "TT", data: Array(NUM_COLS).fill(0).map((_, i) => totalActualValues[i] !== undefined ? totalActualValues[i].toFixed(1) : "-") },
    //     {
    //         label: "Chênh",
    //         data: Array(NUM_COLS).fill(0).map((_, i) =>
    //             (plannedValues[i] !== undefined && totalActualValues[i] !== undefined) ?
    //                 (plannedValues[i] - totalActualValues[i]).toFixed(1) :
    //                 "-")
    //     }
    // ];

    // // 2. Hàng Tiêu đề Giờ (26 cột)
    // const hourHeaders = Array(NUM_COLS).fill(null).map((_, i) => String(i).padStart(2, '0'));

    // return {
    //     chartData,
    //     options,
    //     personnelCount,
    //     tableData: { rows26, hourHeaders } // Chỉ cần rows26 và hourHeaders
    // };

    const hourHeaders24 = buildHourRange08();

    // KH / TT theo giờ
    const plannedByHour = Array(24).fill(0);
    const actualByHour = Array(24).fill(0);

    // ---- KẾ HOẠCH ----
    // plannedData.forEach((r) => {
    //   const window = getRunWindow(r);
    //   if (!window) return;

    //   for (let i = 0; i < 24; i++) {
    //     const hour = (8 + i) % 24;
    //     const t = new Date(selectedDate);
    //     t.setHours(hour, 0, 0, 0);
    //     if (hour < 8) t.setDate(t.getDate() + 1);

    //     if (t >= window.start && t < window.end) {
    //       plannedByHour[i] += r.nhanSu;
    //     }
    //   }
    // });

    plannedData.forEach((r) => {
      // ❗ CHỈ LẤY KẾ HOẠCH THUỘC ZONE ĐANG CHỌN
      if (!machineSetInZone.has(normalizeMay(r.may))) return;

      const window = getRunWindow(r);
      if (!window) return;

      for (let i = 0; i < 24; i++) {
        const hour = (8 + i) % 24;
        const t = new Date(selectedDate);
        t.setHours(hour, 0, 0, 0);
        if (hour < 8) t.setDate(t.getDate() + 1);

        if (t >= window.start && t < window.end) {
          plannedByHour[i] += r.nhanSu;
        }
      }
    });

    // ---- THỰC TẾ ----
    assignmentsInZone.forEach((a) => {
      if (!a.start_time) return;
      const h = parseInt(a.start_time.split(":")[0], 10);
      const idx = hourToIndex08(h);
      actualByHour[idx] += 1;
    });

    // ---- CA ----
    const avgDayKH = avg(plannedByHour.slice(0, 12));
    const avgNightKH = avg(plannedByHour.slice(12, 24));
    const avgDayTT = avg(actualByHour.slice(0, 12));
    const avgNightTT = avg(actualByHour.slice(12, 24));

    // ---- ROWS ----
    const rows26 = [
      {
        label: "KH",
        data: [...plannedByHour.map((v) => v.toFixed(1)), avgDayKH, avgNightKH],
      },
      {
        label: "TT",
        data: [...actualByHour.map((v) => v.toFixed(1)), avgDayTT, avgNightTT],
      },
      {
        label: "Chênh",
        data: [
          ...plannedByHour.map((v, i) => (v - actualByHour[i]).toFixed(1)),
          (avgDayKH - avgDayTT).toFixed(1),
          (avgNightKH - avgNightTT).toFixed(1),
        ],
      },
    ];

    // ---- HEADER ----
    const hourHeaders = [...hourHeaders24, "Ca ngày", "Ca đêm"];
    console.log("Machines in zone:", allMachinesInZone);
    console.log("Sample planned may:", plannedData[0]?.may);
    return {
      chartData,
      options,
      personnelCount,
      tableData: {
        rows26,
        hourHeaders,
      },
    };
  }, [
    allMachinesInZone,
    actualData,
    plannedData,
    selectedDate,
    selectedTime,
    zone,
  ]);

  return (
    <div className="p-6 space-y-4 bg-gray-50 min-h-screen">
      <div className="flex flex-wrap items-center gap-4">
        <div>
          <label className="mr-2 font-semibold text-gray-700">Chọn Zone:</label>
          <select
            value={zone}
            onChange={(e) => setZone(e.target.value)}
            className="border rounded px-2 py-1 shadow-sm"
          >
            {[1, 2, 3].map((z) => (
              <option key={z} value={z}>
                Zone {z}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mr-2 font-semibold text-gray-700">Chọn Ngày:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border rounded px-2 py-1 shadow-sm"
          />
        </div>
        <div>
          <label className="mr-2 font-semibold text-gray-700">Chọn Giờ:</label>
          <input
            type="time"
            value={selectedTime}
            onChange={(e) => setSelectedTime(e.target.value)}
            className="border rounded px-2 py-1 shadow-sm"
          />
        </div>
        <div className="font-semibold text-gray-800">
          <span>Tổng nhân sự: </span>
          <span>{chartDataAndOptions.personnelCount.chinh} làm chính, </span>
          <span>{chartDataAndOptions.personnelCount.tangCa} tăng ca</span>
        </div>
      </div>

      {latestFileId && (
        <p className="text-sm">
          <span className="font-semibold">File KHSX đang dùng:</span>
          <span className="ml-2 bg-gray-200 px-2 py-1 rounded border text-gray-700">
            {latestFileId}
          </span>
        </p>
      )}

      <div className="w-full h-[550px] bg-white rounded-xl shadow-lg p-4">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            Đang tải dữ liệu...
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-full text-red-600">
            {error}
          </div>
        ) : (
          <div className="w-full h-full">
            <div style={{ height: "100%" }}>
              <Bar
                key={`${zone}-${selectedDate}-${selectedTime}`}
                data={chartDataAndOptions.chartData}
                options={chartDataAndOptions.options}
              />
            </div>
          </div>
        )}
      </div>

      {/* BẢNG 4 HÀNG (1 TIÊU ĐỀ + 3 DỮ LIỆU) x 27 CỘT */}
      <div className="w-full bg-white rounded-xl shadow-lg mt-4 p-4 overflow-x-auto">
        <h3 className="text-lg font-bold mb-2 text-gray-700">
          Chi tiết Nhân sự theo Giờ (Kế hoạch - Thực tế)
        </h3>
        <table className="min-w-full divide-y divide-gray-200 border border-gray-300">
          <thead>
            {/* HÀNG TIÊU ĐỀ DUY NHẤT: Gạch chéo và GIỜ (00 -> 25) */}
            <tr className="bg-gray-200 border-b border-gray-300">
              {/* Ô GẠCH CHÉO: Ô đầu tiên, thay thế "Máy/Giờ" bằng "Nhân sự/Giờ" */}
              <th
                className="px-2 py-1 text-xs font-medium text-gray-500 uppercase tracking-wider sticky left-0 bg-gray-200 z-20 w-[70px] border-r"
                style={{ position: "sticky", left: 0, zIndex: 20 }}
              >
                <div className="relative h-6">
                  {/* Đường gạch chéo */}
                  <div
                    className="absolute top-0 left-0 w-full h-full border-r border-b border-gray-300 transform -rotate-180"
                    style={{
                      backgroundImage:
                        "linear-gradient(to top right, transparent 49.5%, #d1d5db 50%, #d1d5db 50.5%, transparent 51%)",
                    }}
                  ></div>
                  {/* Chữ NS (Bên trái) */}
                  <span
                    className="absolute bottom-0 left-0 text-[10px] font-bold text-gray-700 p-0.5"
                    style={{ transform: "translateY(-2px)" }}
                  >
                    NS
                  </span>
                  {/* Chữ GIỜ (Bên phải) */}
                  <span
                    className="absolute top-0 right-0 text-[10px] font-bold text-gray-700 p-0.5"
                    style={{ transform: "translateY(2px)" }}
                  >
                    GIỜ
                  </span>
                </div>
              </th>
              {/* 26 Ô GIỜ (00 -> 25) */}
              {chartDataAndOptions.tableData.hourHeaders.map((hour, index) => (
                <th
                  key={`hour-${index}`}
                  className="px-2 py-1 text-xs font-bold text-gray-700 uppercase tracking-wider text-center border-l border-b border-gray-300 w-[50px] min-w-[50px] max-w-[50px]"
                >
                  {hour}
                </th>
              ))}
            </tr>

            {/* HÀNG TIÊU ĐỀ MÁY ĐÃ BỊ LOẠI BỎ */}
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {/* 3 HÀNG DỮ LIỆU (KH, TT, Chênh) */}
            {chartDataAndOptions.tableData.rows26.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                className={rowIndex % 2 === 0 ? "bg-white" : "bg-gray-50"}
              >
                {/* Cột đầu tiên (nhãn hàng) cố định */}
                <td className="px-2 py-1 whitespace-nowrap text-sm font-bold text-gray-900 sticky left-0 bg-white z-10 w-[70px] border-r border-gray-300">
                  {row.label}
                </td>
                {/* Các ô dữ liệu (đã là dữ liệu của 26 máy/giờ) */}
                {row.data.map((cell, cellIndex) => (
                  <td
                    key={`data-${rowIndex}-${cellIndex}`}
                    className={`px-2 py-1 whitespace-nowrap text-sm text-center border-l border-gray-300 w-[50px] min-w-[50px] max-w-[50px]
                                    ${
                                      row.label === "Chênh" &&
                                      parseFloat(cell) < 0 &&
                                      cell !== "-"
                                        ? "text-red-600 font-bold"
                                        : "text-gray-700"
                                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* KẾT THÚC PHẦN BẢNG */}
    </div>
  );
}

export default NhapHieuSuat;
