import React from 'react';

const KetQua5s = ({ onBack }) => {
  // --- CONFIG ---
  // Tạo 16 nút con cho phần Kết Quả
  const subMenuItems = Array.from({ length: 16 }, (_, index) => ({
    id: index + 1,
    title: `Báo cáo ${index + 1}`,
    // Dùng màu khác (Ví dụ: Tông xanh lá hoặc tím) để người dùng biết đang ở trang con
    colorClass: "bg-white hover:bg-indigo-50 border-gray-200 text-gray-600 hover:text-indigo-600 hover:border-indigo-200"
  }));

  // --- ACTIONS ---
  const handleSubItemClick = (id) => {
    alert(`Bạn đang xem chi tiết Báo cáo số ${id}`);
    // Sau này code tiếp logic hiển thị biểu đồ/bảng số liệu tại đây
  };

  // --- ICONS ---
  const Icons = {
    ArrowLeft: ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>,
    PieChart: ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col animate-in fade-in slide-in-from-right-4 duration-300">
      
      {/* Header có nút Back */}
      <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center gap-4 shadow-sm sticky top-0 z-10">
        <button 
          onClick={onBack}
          className="p-2 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-800 transition-colors"
          title="Quay lại menu chính"
        >
          <Icons.ArrowLeft className="w-6 h-6" />
        </button>
        
        <div className="h-8 w-px bg-gray-300 mx-2"></div>

        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg text-white">
            <Icons.PieChart className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">Kết Quả 5S</h1>
            <p className="text-xs text-gray-500">Chi tiết số liệu & Thống kê</p>
          </div>
        </div>
      </header>

      {/* Grid Content 4x4 */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-4 gap-6">
            {subMenuItems.map((item) => (
              <div 
                key={item.id}
                onClick={() => handleSubItemClick(item.id)}
                className={`
                  group relative h-40 rounded-2xl border shadow-sm cursor-pointer transition-all duration-300 ease-out
                  hover:shadow-lg hover:-translate-y-1 active:scale-95 flex flex-col items-center justify-center gap-3
                  ${item.colorClass}
                `}
              >
                {/* Số nền */}
                <span className="absolute top-2 right-4 text-6xl font-black text-gray-100 opacity-50 group-hover:opacity-20 transition-opacity select-none">
                  {item.id}
                </span>

                {/* Icon giả lập */}
                <div className="w-12 h-12 rounded-full bg-gray-100 group-hover:bg-indigo-100 group-hover:text-indigo-600 flex items-center justify-center transition-colors z-10">
                   <span className="font-bold text-lg">{item.id}</span>
                </div>

                {/* Title */}
                <span className="font-bold text-lg text-center z-10 px-4 group-hover:text-indigo-700 transition-colors">
                  {item.title}
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default KetQua5s;