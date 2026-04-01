import React, { useState, useEffect } from 'react';
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);
import ChartDataLabels from 'chartjs-plugin-datalabels';
ChartJS.register(ChartDataLabels);
ChartJS.defaults.set('plugins.datalabels', {
  color: 'black',
  font: { weight: 'normal' },
});


// --- BIỂU ĐỒ TỔNG HỢP (Khối A) ---
const DailySummaryChart = ({ chartData }) => {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: true, text: 'Tổng lượt xe ra vào', font: { size: 18 }, color: 'black' },
    },
    scales: { 
        y: { 
            beginAtZero: true, 
            ticks: { stepSize: 1, color: 'black' }
        },
        x: { 
            ticks: { color: 'black' }
        }
    }
  };
  return (
    <div className="bg-white p-4 rounded-lg shadow-md flex flex-col h-full">
      <div className="relative flex-1"><Bar options={options} data={chartData} /></div>
    </div>
  );
};

// --- BIỂU ĐỒ TẦN SUẤT ĐƠN VỊ (Khối B) ---
const VehicleFrequencyChart = ({ chartData }) => {
  const options = {
    indexAxis: 'y', 
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { color: 'black' } },
      title: { display: true, text: 'Số lượng xe đã vào của Đơn vị vận chuyển', font: { size: 18 }, color: 'black' },
    },
    scales: { 
        x: { 
            beginAtZero: true, 
            ticks: { stepSize: 1, color: 'black' }
        },
        y: { 
            ticks: { autoSkip: false, color: 'black' }
        }
    }
  };
  return (
    <div className="bg-white p-4 rounded-lg shadow-md flex flex-col h-full">
      <div className="relative flex-1"><Bar options={options} data={chartData} /></div>
    </div>
  );
};

// --- BIỂU ĐỒ TỶ LỆ RA TRỄ (Khối C) ---
const DepartureStatusChart = ({ chartData }) => {
    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: 'top', labels: { color: 'black' } },
            title: { display: true, text: 'Tỷ Lệ Xe Ra Trễ', font: { size: 18 }, color: 'black' },
            tooltip: {
                callbacks: {
                    label: function(context) {
                        const label = context.label || '';
                        const value = context.raw || 0;
                        const total = context.chart.getDatasetMeta(0).total;
                        const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                        return `${label}: ${value} xe (${percentage}%)`;
                    }
                }
            }
        }
    };
    return (
        <div className="bg-white p-4 rounded-lg shadow-md flex flex-col h-full justify-center items-center">
             <div className="relative w-full h-full max-h-80"><Pie data={chartData} options={options} /></div>
        </div>
    );
}

// --- BIỂU ĐỒ ĐƠN VỊ RA TRỄ (Khối D) ---
const LateDepartureUnitsChart = ({ chartData }) => {
    const options = {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: 'top', labels: { color: 'black' } },
            title: { display: true, text: 'Số lượng xe ra trễ của Đơn vị vận chuyển', font: { size: 18 }, color: 'black' },
        },
        scales: { 
            x: { 
                beginAtZero: true, 
                ticks: { stepSize: 1, color: 'black' }
            },
            y: { 
                ticks: { autoSkip: false, color: 'black' }
            }
        }
    };
    return (
        <div className="bg-white p-4 rounded-lg shadow-md flex flex-col h-full">
            <div className="relative flex-1"><Bar options={options} data={chartData} /></div>
        </div>
    );
};

// --- Các hàm tiện ích để xử lý ngày tháng ---
const toYYYYMMDD = (date) => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
};

// Hàm lấy số tuần trong năm từ một Date object
const getWeekNumber = (d) => {
    d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    return [d.getUTCFullYear(), weekNo];
};


const Dashboard = () => {
  const [allVehicles, setAllVehicles] = useState([]);
  const [dailySummaryData, setDailySummaryData] = useState({ labels: [], datasets: [] });
  const [frequencyChartData, setFrequencyChartData] = useState({ labels: [], datasets: [] });
  const [departureChartData, setDepartureChartData] = useState({ labels: [], datasets: [] });
  const [lateUnitsChartData, setLateUnitsChartData] = useState({ labels: [], datasets: [] });
  
  // State quản lý bộ lọc
  const [viewMode, setViewMode] = useState('day'); // 'day', 'week', 'month', 'year'
  const [selectedDate, setSelectedDate] = useState(toYYYYMMDD(new Date()));
  const [selectedWeek, setSelectedWeek] = useState(() => {
    const [year, weekNo] = getWeekNumber(new Date());
    return `${year}-W${String(weekNo).padStart(2, '0')}`;
  });
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());


  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const apiUrl = 'https://apps.htmp.vn:444/api/resource/Dang Ky Xe';
      const token = 'token 422e900aa1fee43:d0cc88ed0f4c948';
      const limit = 500;
      let allData = [];
      let hasMore = true;
      let start = 0;

      try {
        while (hasMore) {
          const response = await fetch(`${apiUrl}?fields=["name", "trang_thai", "don_vi_chu_quan", "ngay_vao", "tg_ra", "tg_ra_dk"]&limit=${limit}&limit_start=${start}`, {
            method: 'GET',
            headers: { 'Authorization': token },
          });

          if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
          const result = await response.json();
          const data = result.data || [];
          
          if (data.length > 0) {
            allData = [...allData, ...data];
            start += limit;
          }
          if (data.length < limit) hasMore = false;
        }
        
        setAllVehicles(allData);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (allVehicles.length === 0) return;

    // --- Logic lọc dữ liệu mới dựa trên viewMode ---
    let vehiclesForSelectedPeriod;
    switch (viewMode) {
        case 'week':
            const [yearW, weekW] = selectedWeek.split('-W').map(Number);
            vehiclesForSelectedPeriod = allVehicles.filter(v => {
                if (!v.ngay_vao) return false;
                const [vehicleYear, vehicleWeek] = getWeekNumber(new Date(v.ngay_vao));
                return vehicleYear === yearW && vehicleWeek === weekW;
            });
            break;
        case 'month':
             vehiclesForSelectedPeriod = allVehicles.filter(v => v.ngay_vao?.startsWith(selectedMonth));
            break;
        case 'year':
            vehiclesForSelectedPeriod = allVehicles.filter(v => v.ngay_vao?.startsWith(selectedYear));
            break;
        default: // 'day'
            vehiclesForSelectedPeriod = allVehicles.filter(v => v.ngay_vao === selectedDate);
            break;
    }
    
    // --- Các hàm tính toán giữ nguyên, chỉ thay đổi nguồn dữ liệu ---
    const processTopNData = (dataMap, topN = 10) => {
        const sortedData = Object.entries(dataMap).sort(([, a], [, b]) => b - a);
        const topData = sortedData.slice(0, topN);
        const otherCount = sortedData.slice(topN).reduce((sum, [, count]) => sum + count, 0);

        const processedMap = Object.fromEntries(topData);
        if (otherCount > 0) {
            processedMap['Các đơn vị khác'] = otherCount;
        }
        return processedMap;
    };

    const totalRegistered = vehiclesForSelectedPeriod.length;
    const enteredVehiclesList = vehiclesForSelectedPeriod.filter(v => ['Đã vào', 'Đã ra'].includes(v.trang_thai?.trim()));
    const totalEntered = enteredVehiclesList.length;
    const totalExited = vehiclesForSelectedPeriod.filter(v => v.trang_thai?.trim() === 'Đã ra').length;
    
    setDailySummaryData({
        labels: ['Tổng đăng ký xe', 'Xe vào', 'Xe ra'],
        datasets: [{
            label: 'Số lượng',
            data: [totalRegistered, totalEntered, totalExited],
            backgroundColor: ['rgba(59, 130, 246, 0.8)','rgba(234, 179, 8, 0.8)','rgba(168, 85, 247, 0.8)'],
            borderColor: ['rgba(59, 130, 246, 1)','rgba(234, 179, 8, 1)','rgba(168, 85, 247, 1)'],
            borderWidth: 1,
            barPercentage: 0.5
        }]
    });

    const frequencyMap = enteredVehiclesList.reduce((acc, v) => {
      const unit = (v.don_vi_chu_quan || 'Không xác định').trim().toUpperCase();
      acc[unit] = (acc[unit] || 0) + 1;
      return acc;
    }, {});
    const top10Frequency = processTopNData(frequencyMap);
    setFrequencyChartData({
      labels: Object.keys(top10Frequency),
      datasets: [{
          label: 'Số lượng xe vào',
          data: Object.values(top10Frequency),
          backgroundColor: 'rgba(234, 179, 8, 0.8)',
          borderColor: 'rgba(234, 179, 8, 1)',
          borderWidth: 1,
      }],
    });
    
    const departedVehicles = vehiclesForSelectedPeriod.filter(v => v.trang_thai?.trim() === 'Đã ra');
    const lateDeparturesList = [];
    let onTimeDepartures = 0;

    departedVehicles.forEach(v => {
        if (v.tg_ra && v.tg_ra_dk) {
            if (v.tg_ra > v.tg_ra_dk) lateDeparturesList.push(v);
            else onTimeDepartures++;
        }
    });
    setDepartureChartData({
        labels: ['Xe ra trễ', 'Xe ra đúng giờ'],
        datasets: [{
            label: 'Số lượng xe',
            data: [lateDeparturesList.length, onTimeDepartures],
            backgroundColor: ['rgba(239, 68, 68, 0.9)', 'rgba(34, 197, 94, 0.9)'],
            borderColor: ['rgba(239, 68, 68, 1)', 'rgba(34, 197, 94, 1)'],
            borderWidth: 1,
        }]
    });

    const lateUnitsMap = lateDeparturesList.reduce((acc, v) => {
        const unit = (v.don_vi_chu_quan || 'Không xác định').trim().toUpperCase();
        acc[unit] = (acc[unit] || 0) + 1;
        return acc;
    }, {});
    const top10LateUnits = processTopNData(lateUnitsMap);
    setLateUnitsChartData({
        labels: Object.keys(top10LateUnits),
        datasets: [{
            label: 'Số lượng xe ra trễ',
            data: Object.values(top10LateUnits),
            backgroundColor: 'rgba(239, 68, 68, 0.8)',
            borderColor: 'rgba(239, 68, 68, 1)',
            borderWidth: 1,
            
        }]
    });

  }, [allVehicles, viewMode, selectedDate, selectedWeek, selectedMonth, selectedYear]);

  if (loading) return <div className="flex items-center justify-center min-h-screen">Đang tải dữ liệu...</div>;
  if (error) return <div className="flex items-center justify-center min-h-screen text-red-500">Lỗi: {error}</div>;

  return (
    <div className="p-4 bg-gray-100 min-h-screen text-black">
       <div className="max-w-7xl mx-auto">
        <div className="mb-4 flex items-center gap-4 flex-wrap p-4 bg-white rounded-lg shadow-md">
            <div className="flex items-center gap-2">
                <label htmlFor="view-mode-select" className="font-semibold">Xem theo:</label>
                <select
                    id="view-mode-select"
                    value={viewMode}
                    onChange={(e) => setViewMode(e.target.value)}
                    className="p-2 border rounded-md shadow-sm bg-white"
                >
                    <option value="day">Ngày</option>
                    <option value="week">Tuần</option>
                    <option value="month">Tháng</option>
                    <option value="year">Năm</option>
                </select>
            </div>
            
            <div className="flex items-center gap-2">
                 {viewMode === 'day' && (
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="p-2 border rounded-md shadow-sm"
                    />
                 )}
                 {viewMode === 'week' && (
                    <input
                        type="week"
                        value={selectedWeek}
                        onChange={(e) => setSelectedWeek(e.target.value)}
                        className="p-2 border rounded-md shadow-sm"
                    />
                 )}
                 {viewMode === 'month' && (
                    <input
                        type="month"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="p-2 border rounded-md shadow-sm"
                    />
                 )}
                 {viewMode === 'year' && (
                    <input
                        type="number"
                        placeholder="Nhập năm"
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(e.target.value)}
                        className="p-2 border rounded-md shadow-sm w-28"
                    />
                 )}
            </div>
        </div>

        {/* --- Container cho các biểu đồ, chia thành 2 hàng --- */}
        <div className="flex flex-col gap-4">
          {/* Hàng trên: Khối A và Khối B */}
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="w-full lg:w-1/3 h-96">
              <DailySummaryChart chartData={dailySummaryData} />
            </div>
            <div className="w-full lg:w-2/3 h-96">
              <VehicleFrequencyChart chartData={frequencyChartData} />
            </div>
          </div>
          
          {/* Hàng dưới: Khối C và Khối D */}
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="w-full lg:w-1/3 h-96">
              <DepartureStatusChart chartData={departureChartData} />
            </div>
            <div className="w-full lg:w-2/3 h-96">
              <LateDepartureUnitsChart chartData={lateUnitsChartData} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

