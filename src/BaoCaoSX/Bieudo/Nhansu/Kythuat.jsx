import React from "react";

// Component con hiển thị biểu đồ nhỏ Kỹ Thuật (kt1, kt3, kt4, kt6)
export default function Kythuat({ data, loading, error }) {
  if (loading) return <span className="text-xs text-gray-500 animate-pulse">Đang tải...</span>;
  if (error) return <span className="text-[9px] text-red-500 text-center">Lỗi Data</span>;
  if (!Array.isArray(data) || data.length === 0) return <span className="text-xs text-gray-400">Trống</span>;

  const targetLocations = [
    { name: "Tầng 1", color: "bg-blue-400" },
    { name: "Tầng 2", color: "bg-green-400" },
    { name: "EERO", color: "bg-yellow-400" },
    { name: "Phòng In", color: "bg-red-400" },
  ];

  let chartData = [];
  let maxColumnValue = 1;

  try {
      const dataMap = {};
      data.forEach((item) => { if(item && item.vi_tri) dataMap[item.vi_tri] = item; });
      
      const columns = [
          { key: "kt1", label: "Kế hoạch" }, 
          { key: "kt3", label: "Thực tế" }, 
          { key: "kt4", label: "Nghỉ" },
          { key: "kt6", label: "Làm thêm" }
      ];

      chartData = columns.map((col) => {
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
      <div className="flex justify-around items-end h-[95%] w-full gap-0.5">
        {chartData.map((col, idx) => (
          <div key={idx} className="flex flex-col items-center justify-end h-full w-1/4 relative group/col">
            <div className="absolute -top-3 text-[12px] font-bold text-red-500 z-10">{col.totalValue}</div>
            <div className="w-full flex flex-col-reverse justify-start rounded-t-sm overflow-hidden bg-gray-100 relative h-full">
              {col.segments.map((seg, segIdx) => {
                const heightPercent = (seg.value / maxColumnValue) * 100;
                if (seg.value <= 0) return null;
                return (
                  <div key={segIdx} style={{ height: `${heightPercent}%` }} className={`${seg.color} w-full text-[10px] flex items-center justify-center text-gray-800 font-bold border-b border-white/10`}>
                    {/* Chỉ hiện số nếu cột đủ lớn để tránh rối vì có tới 4 cột */}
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