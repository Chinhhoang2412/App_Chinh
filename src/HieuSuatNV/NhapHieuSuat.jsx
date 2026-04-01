// NhapHieuSuat.jsx (Sử dụng lại logic fetch ban đầu nhưng đã thêm các cải tiến khác)
import React, { useEffect, useState, useMemo } from "react";
import { Bar } from "react-chartjs-2";
import { useNavigate } from "react-router-dom";
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, PointElement, LineElement
} from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";

const lineOnTopPlugin = {
  id: "lineOnTop",
  afterDatasetsDraw: (chart) => {
    const ctx = chart.ctx;
    const lineDatasetIndex = chart.data.datasets.findIndex((dataset) => dataset.type === "line");
    if (lineDatasetIndex !== -1) {
      ctx.save();
      chart.getDatasetMeta(lineDatasetIndex).controller.draw();
      ctx.restore();
    }
  },
};

ChartJS.register(
  CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend, ChartDataLabels, lineOnTopPlugin
);

const token = "422e900aa1fee43:d0cc88ed0f4c948";
const baseUrlMayDuc = "http://apps.htmp.vn:8000/api/resource/May%20duc%20hs";
const baseUrlParentTable = "http://apps.htmp.vn:8000/api/resource/Theo%20doi%20san%20xuat";

const getRandomColor = () => {
  const letters = "0123456789ABCDEF";
  let color = "#";
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
};
const getTodayString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};
const getCurrentTimeString = () => {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, "0");
  const m = String(now.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
};
const parseTimeToMinutes = (timeStr) => {
  if (!timeStr) return null;
  const timeMatch = timeStr.match(/^(\d{1,2}):(\d{2})/);
  if (timeMatch) {
    return Number(timeMatch[1]) * 60 + Number(timeMatch[2]);
  }
  return null;
};

function NhapHieuSuat() {
  const navigate = useNavigate();
  const [zone, setZone] = useState("1");
  const [selectedDate, setSelectedDate] = useState(getTodayString());
  const [selectedTime, setSelectedTime] = useState(getCurrentTimeString());
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [maxYValue, setMaxYValue] = useState(1);
  const [maxZValue, setMaxZValue] = useState(1);

  useEffect(() => {
    if (!selectedDate || !zone) return;
    setLoading(true);
    setError(null);

    const fetchAllData = async () => {
      try {
        const urlMayDuc = `${baseUrlMayDuc}?fields=["may_duc"]&filters=[["zone","=","${zone}"]]&limit_page_length=200`;
        const mayDucResponse = await fetch(urlMayDuc, { headers: { Authorization: `token ${token}` } }).then(res => res.json());
        const allMachinesInZone = (mayDucResponse.data || []).map(item => item.may_duc).sort();
        if (allMachinesInZone.length === 0) {
          setError(`Không tìm thấy máy nào trong Zone ${zone}.`);
          setLoading(false);
          return;
        }

        const prevDateObj = new Date(selectedDate);
        prevDateObj.setDate(prevDateObj.getDate() - 1);
        const prevDate = prevDateObj.toISOString().slice(0, 10);

        // --- QUAY LẠI PHƯƠNG PHÁP FETCH N+1 BAN ĐẦU ---
        // 1. Lấy danh sách cha
        const urlParentNames = `${baseUrlParentTable}?fields=["name","kip","date"]&filters=[["date","in",["${prevDate}","${selectedDate}"]]]&limit_page_length=500`;
        const parentNamesResponse = await fetch(urlParentNames, { headers: { Authorization: `token ${token}` } }).then(res => res.json());
        const parentRecords = parentNamesResponse.data || [];

        if (parentRecords.length === 0) {
          setError(`Không có dữ liệu sản xuất cho ngày ${selectedDate}.`);
          setChartData({ labels: allMachinesInZone.map(m => `Máy ${m}`), datasets: [] });
          setLoading(false);
          return;
        }

        // 2. Lấy chi tiết cho từng bản ghi cha
        const detailPromises = parentRecords.map(rec =>
          fetch(`${baseUrlParentTable}/${rec.name}`, { headers: { Authorization: `token ${token}` } }).then(res => res.json())
        );
        const detailResponses = await Promise.all(detailPromises);

        let assignments = [];
        detailResponses.forEach(res => {
          const data = res.data;
          if (data && data.table_hieusuat && Array.isArray(data.table_hieusuat)) {
            const kip = data.kip;
            const date = data.date;
            assignments = assignments.concat(data.table_hieusuat.map(a => ({ ...a, kip, date })));
          }
        });

        if (assignments.length === 0) {
          setError(`Không có dữ liệu phân công nhân viên.`);
          setChartData({ labels: allMachinesInZone.map(m => `Máy ${m}`), datasets: [] });
          setLoading(false);
          return;
        }
        
        const selMinRaw = parseTimeToMinutes(selectedTime);
        let filteredAssignments = [];

        if (selMinRaw < 480) { // 00:00 -> 07:59
          filteredAssignments = assignments.filter(entry => entry.date === prevDate && entry.kip === "Kíp đêm");
        } else if (selMinRaw >= 480 && selMinRaw < 1200) { // 08:00 -> 19:59
          filteredAssignments = assignments.filter(entry => entry.date === selectedDate && entry.kip === "Kíp ngày");
        } else { // 20:00 -> 23:59
          filteredAssignments = assignments.filter(entry => entry.date === selectedDate && entry.kip === "Kíp đêm");
        }
        
        if (filteredAssignments.length === 0) {
          setError(`Không có nhân viên nào đang làm việc tại thời điểm này.`);
          setChartData({ labels: allMachinesInZone.map(m => `Máy ${m}`), datasets: [] });
          setLoading(false);
          return;
        }

        const employeeMachineCount = filteredAssignments.reduce((acc, entry) => {
          if (entry.ma_nv) acc[entry.ma_nv] = (acc[entry.ma_nv] || 0) + 1;
          return acc;
        }, {});

        const datasetsByEmployee = filteredAssignments.reduce((acc, entry) => {
          const { may_duc, ma_nv } = entry;
          if (!may_duc || !ma_nv) return acc;
          const count = employeeMachineCount[ma_nv] || 1;
          let contribution = 1 / count;
          if (count > 2) contribution = Math.floor(contribution * 10) / 10;

          if (!acc[ma_nv]) {
            acc[ma_nv] = {
              label: ma_nv,
              data: Array(allMachinesInZone.length).fill(0),
              backgroundColor: getRandomColor(),
              stack: "stack1",
            };
          }
          const machineIndex = allMachinesInZone.indexOf(may_duc);
          if (machineIndex !== -1) acc[ma_nv].data[machineIndex] += contribution;
          return acc;
        }, {});

        const finalDatasets = Object.values(datasetsByEmployee).map(ds => ({
          ...ds, data: ds.data.map(v => (v === 0 ? null : v)),
        }));
        
        const cumulativeTargets = [];
        let runningTotal = 0;
        if (finalDatasets.length > 0) {
          const numLabels = finalDatasets[0].data.length;
          for (let i = 0; i < numLabels; i++) {
            let currentStackTotal = 0;
            for (const ds of finalDatasets) if (ds.data[i] !== null) currentStackTotal += ds.data[i];
            runningTotal += currentStackTotal;
            runningTotal = Math.round(runningTotal * 10) / 10;
            cumulativeTargets.push(runningTotal);
          }
        }

        const targetDataset = {
          label: "Target cộng dồn",
          data: cumulativeTargets,
          type: "line",
          borderColor: "red",
          backgroundColor: "red",
          yAxisID: "z",
          fill: false,
          tension: 0.3,
          pointRadius: 3,
          borderWidth: 2,
        };

        const activeEmployeeDatasets = finalDatasets.filter(ds => 
            ds.data.some(value => value !== null && value > 0)
        );

        let maxStackValue = 0;
        if (activeEmployeeDatasets.length > 0) {
          const numLabels = activeEmployeeDatasets[0].data.length;
          for (let i = 0; i < numLabels; i++) {
            let sum = 0;
            for (const ds of activeEmployeeDatasets) if (ds.data[i] !== null) sum += ds.data[i];
            if (sum > maxStackValue) maxStackValue = sum;
          }
        }

        setMaxYValue(Math.ceil(maxStackValue) + 1);
        setMaxZValue(cumulativeTargets.length ? Math.ceil(Math.max(...cumulativeTargets)) + 1 : 1);
        
        setChartData({ 
            labels: allMachinesInZone.map(m => `Máy ${m}`), 
            datasets: [...activeEmployeeDatasets, targetDataset] 
        });

        setError(null);

      } catch (err) {
        console.error(err);
        setError("Có lỗi xảy ra khi tải dữ liệu.");
        setChartData({ labels: [], datasets: [] });
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, [zone, selectedDate, selectedTime]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            const raw = context.raw;
            if (raw === null || raw === undefined) return "";
            return `${context.dataset.label}: ${Number(raw).toFixed(1)}`;
          },
        },
      },
      datalabels: {
        color: (context) => (context.dataset.type === 'line' ? 'red' : 'black'),
        font: { weight: "bold", size: 12 },
        formatter: (value, context) => {
            if (context.dataset.type === 'line') return Math.round(value);
            return value === null || value === undefined ? "" : Number(value).toFixed(1);
        },
        anchor: 'center',
        align: (context) => (context.dataset.type === 'line' ? 'bottom' : 'center'),
        offset: (context) => (context.dataset.type === 'line' ? -20 : 0),
        display: (ctx) => ctx.raw !== null,
      },
    },
    scales: {
      x: { stacked: true, ticks: { font: { size: 9 } }, grid: { display: false } },
      y: { stacked: true, beginAtZero: true, ticks: { stepSize: 0.5 }, max: maxYValue, title: { display: true, text: "NV đứng máy" } },
      z: { beginAtZero: true, max: maxZValue, position: "right", title: { display: true, text: "Target cộng dồn" }, grid: { drawOnChartArea: false } },
    },
  }), [maxYValue, maxZValue]);

  return (
    <div className="p-6 space-y-4 bg-gray-50 min-h-screen">
      <div className="flex flex-wrap items-center gap-4">
        <div>
          <label className="mr-2 font-semibold text-gray-700">Chọn Zone:</label>
          <select value={zone} onChange={(e) => setZone(e.target.value)} className="border rounded px-2 py-1 shadow-sm">
            <option value="1">Zone 1</option><option value="2">Zone 2</option><option value="3">Zone 3</option>
          </select>
        </div>
        <div>
          <label className="mr-2 font-semibold text-gray-700">Chọn Ngày:</label>
          <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="border rounded px-2 py-1 shadow-sm" />
        </div>
        <div>
          <label className="mr-2 font-semibold text-gray-700">Chọn Giờ:</label>
          <input type="time" value={selectedTime} onChange={(e) => setSelectedTime(e.target.value)} className="border rounded px-2 py-1 shadow-sm" />
        </div>
        <button onClick={() => navigate("/maydung")} className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700 transition">
          Xem Máy Dựng
        </button>
      </div>

      <div className="w-full h-[500px] bg-white rounded-xl shadow-lg p-4">
        {loading ? (
          <div className="flex items-center justify-center h-full">Đang tải dữ liệu...</div>
        ) : error ? (
          <div className="flex items-center justify-center h-full text-red-600">{error}</div>
        ) : (
          <div className="w-full h-full overflow-x-auto">
            <div style={{ height: "100%", minWidth: `${Math.max(600, chartData.labels.length * 40)}px` }}>
              <Bar
                key={`${zone}-${selectedDate}-${selectedTime}`}
                data={chartData}
                options={options}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default NhapHieuSuat;