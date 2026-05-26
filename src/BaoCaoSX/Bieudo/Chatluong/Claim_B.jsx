import React, { useState, useEffect } from "react";

const API_TOKEN = "422e900aa1fee43:d0cc88ed0f4c948";

// ============================================================================
// PHẦN 1: CÁC HÀM TIỆN ÍCH & CẤU HÌNH
// ============================================================================
const getCurrentWeekStr = () => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + 3 - (date.getDay() + 6) % 7);
  const week1 = new Date(date.getFullYear(), 0, 4);
  const weekNb = 1 + Math.round(((date.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
  return `${date.getFullYear()}-W${String(weekNb).padStart(2, '0')}`;
};

const getDaysFromWeekStr = (weekStr) => {
  if (!weekStr) return [];
  const [year, week] = weekStr.split('-W').map(Number);
  const simple = new Date(year, 0, 1 + (week - 1) * 7);
  const dow = simple.getDay();
  const ISOweekStart = simple;
  if (dow <= 4) ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);
  else ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());

  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(ISOweekStart);
    d.setDate(d.getDate() + i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    days.push(`${y}-${m}-${day}`);
  }
  return days;
};

const targetLocations = [
  { name: "Tầng 1", color: "bg-blue-400" },
  { name: "Tầng 2", color: "bg-green-400" },
  { name: "EERO", color: "bg-yellow-400", label: "eero" },
  { name: "Phòng In", color: "bg-red-400" },
];

// --- CẤU HÌNH CỘT CHO CLAIM (cl1, cl2, l3) ---
const CHART_COLUMNS = [
    { key: 'cl1', label: 'Tổng' }, 
    { key: 'cl2', label: 'Đã XL' }, 
    { key: 'l3',  label: 'Chưa XL' } // Dùng l3 theo yêu cầu
];

// ============================================================================
// PHẦN 2: COMPONENT MODAL CHI TIẾT (Claim_B_Model)
// ============================================================================
export function Claim_B_Model({ isOpen, onClose }) {
  const [selectedWeek, setSelectedWeek] = useState(getCurrentWeekStr());
  const [weeklyData, setWeeklyData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [maxVal, setMaxVal] = useState(1);

  const dayNames = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "CN"];

  useEffect(() => {
    if (!isOpen) return;

    const fetchWeekDays = async () => {
      setLoading(true);
      const days = getDaysFromWeekStr(selectedWeek);
      let globalMax = 0;
      
      try {
        const requests = days.map(day => 
           fetch(`http://apps.htmp.vn:8000/api/method/ql_cong_viec_htmp.api.baocaosx.get_daily_aggregated_report?report_date=${day}`, {
             headers: { 'Authorization': `token ${API_TOKEN}` }
           }).then(res => res.json().then(data => ({ day, data })))
        );

        const results = await Promise.all(requests);
        
        const processedData = results.map(({ day, data }) => {
          const rawData = (data.message || data || []);
          const dataMap = {};
          if(Array.isArray(rawData)) {
            rawData.forEach(item => { if(item.vi_tri) dataMap[item.vi_tri] = item; });
          }

          const cols = CHART_COLUMNS.map(col => {
             let sum = 0;
             targetLocations.forEach(loc => {
                const val = dataMap[loc.name] ? (Number(dataMap[loc.name][col.key]) || 0) : 0;
                sum += val;
             });
             return sum;
          });
          const dayMax = Math.max(...cols);
          if (dayMax > globalMax) globalMax = dayMax;

          return { date: day, dataMap };
        });

        setMaxVal(globalMax > 0 ? globalMax : 1);
        setWeeklyData(processedData);

      } catch (error) {
        console.error("Lỗi tải dữ liệu tuần:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWeekDays();
  }, [selectedWeek, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full h-full max-w-[95vw] max-h-[90vh] rounded-xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center gap-4">
             <h2 className="text-xl font-bold text-gray-800">Chi tiết Claim Khách Hàng - Theo Tuần</h2>
             <div className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-lg border border-gray-300">
                <span className="text-sm font-semibold text-gray-600">Chọn tuần:</span>
                <input type="week" value={selectedWeek} onChange={(e) => setSelectedWeek(e.target.value)} className="bg-transparent text-sm font-bold text-gray-800 outline-none cursor-pointer" />
             </div>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-red-500 text-3xl font-bold px-3 leading-none">&times;</button>
        </div>

        {/* Body */}
        <div className="flex-1 p-4 bg-white relative">
          {loading ? (
             <div className="w-full h-full flex items-center justify-center text-gray-500 flex-col"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500 mb-2"></div>Đang tải dữ liệu tuần...</div>
          ) : (
            <div className="flex h-full pb-8 pt-4 items-end justify-between px-2 gap-2">
              {weeklyData.map((dayData, index) => (
                <div key={index} className="flex flex-col h-full justify-end group border-r border-dashed border-gray-100 last:border-0 hover:bg-gray-50 transition-colors flex-1 min-w-[100px]">
                  <div className="text-center mb-2"><span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">{dayNames[index]}</span></div>
                  <div className="flex items-end justify-center gap-1 h-[85%] w-full px-1"> 
                    {CHART_COLUMNS.map((col) => {
                        let colTotal = 0;
                        const segments = targetLocations.map(loc => {
                            const val = dayData.dataMap[loc.name] ? (Number(dayData.dataMap[loc.name][col.key]) || 0) : 0;
                            colTotal += val;
                            return { ...loc, value: val };
                        });
                        return (
                           <div key={col.key} className="flex flex-col items-center justify-end h-full w-1/3 relative group/col">
                              {/* Số tổng trên đỉnh */}
                              <div className="w-full flex justify-center mb-1 h-3 items-end"><span className="text-[10px] font-bold text-gray-800 leading-none">{colTotal > 0 ? colTotal : ''}</span></div>
                              
                              {/* Cột dữ liệu fixed height 80% */}
                              <div className="w-full flex flex-col-reverse justify-start bg-gray-100 rounded-sm overflow-hidden shadow-inner relative h-[95%]">
                                {segments.map((seg, i) => {
                                   if (seg.value <= 0) return null;
                                   const hPercent = (maxVal > 0) ? (seg.value / maxVal) * 100 : 0;
                                   return (<div key={i} style={{ height: `${hPercent}%` }} className={`${seg.color} w-full flex items-center justify-center border-b border-white/20 relative`} title={`${dayData.date} - ${col.label}: ${seg.value}`}>
                                         {seg.value > 0 && <span className="text-[10px] text-gray-800 font-bold drop-shadow-md leading-none z-10">{seg.value}</span>}
                                     </div>)
                                })}
                              </div>
                              <span className="text-[10px] text-black font-bold mt-1 truncate w-full text-center h-4">{col.label}</span>
                           </div>
                        );
                    })}
                  </div>
                  <div className="text-center mt-2 border-t border-gray-300 pt-1 w-full">
                     <div className="text-sm font-bold text-gray-800">{dayData.date.split('-')[2]}</div>
                     <div className="text-[10px] text-gray-500">{dayData.date.split('-')[1]}/{dayData.date.split('-')[0]}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Legend */}
        <div className="p-3 border-t border-gray-200 bg-gray-50 flex justify-center gap-6">
             {targetLocations.map(loc => (<div key={loc.name} className="flex items-center gap-2"><div className={`w-3 h-3 rounded-full ${loc.color} shadow-sm`}></div><span className="text-xs text-gray-700 font-semibold">{loc.label || loc.name}</span></div>))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PHẦN 3: COMPONENT BIỂU ĐỒ NHỎ (Claim_B)
// ============================================================================
export default function Claim_B({ data, loading, error }) {
  if (loading) return <span className="text-xs text-gray-500 animate-pulse">Đang tải...</span>;
  if (error) return <span className="text-[9px] text-red-500 text-center">Lỗi Data</span>;
  if (!Array.isArray(data) || data.length === 0) return <span className="text-xs text-gray-400">Trống</span>;

  let chartData = [];
  let maxColumnValue = 1;

  try {
      const dataMap = {};
      data.forEach((item) => { if(item && item.vi_tri) dataMap[item.vi_tri] = item; });
      
      chartData = CHART_COLUMNS.map((col) => {
          let totalValue = 0;
          const segments = targetLocations.map((loc) => {
              const val = dataMap[loc.name] ? Number(dataMap[loc.name][col.key]) || 0 : 0;
              totalValue += val;
              return { ...loc, value: val };
          });
          if (totalValue > maxColumnValue) maxColumnValue = totalValue;
          return { ...col, totalValue, segments };
      });
      if (maxColumnValue === 0) maxColumnValue = 1;
      maxColumnValue = maxColumnValue * 1.02;
  } catch (err) { return null; }

  return (
    <div className="w-full h-full flex flex-col justify-end px-1 pb-1 pointer-events-none">
      <div className="flex justify-around items-end h-[95%] w-full gap-1">
        {chartData.map((col, idx) => (
          <div key={idx} className="flex flex-col items-center justify-end h-full w-1/3 relative group/col">
            <div className="absolute -top-3 text-[12px] font-bold text-red-500 z-10">{col.totalValue}</div>
            <div className="w-full flex flex-col-reverse justify-start rounded-t-sm overflow-hidden bg-gray-100 relative h-full">
              {col.segments.map((seg, segIdx) => {
                const heightPercent = (seg.value / maxColumnValue) * 100;
                if (seg.value <= 0) return null;
                return (
                  <div key={segIdx} style={{ height: `${heightPercent}%` }} className={`${seg.color} w-full text-[10px] flex items-center justify-center text-gray-800 font-bold border-b border-white/10`}>
                    {seg.value > 0 && <span className="drop-shadow-md z-10 leading-none">{seg.value}</span>}
                  </div>
                );
              })}
            </div>
            <div className="text-[12px] text-black font-bold mt-1 text-center truncate w-full">{col.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}