import React, { useState } from 'react';

// 1. IMPORT COMPONENT TỪ THƯ MỤC CON
import BieuGhiChepDaoTaoYThuc from './QuanLyMauBaoCao/BieuGhiChepDaoTaoYThuc';
import KeHoachDanhGiaNoiBo from './QuanLyMauBaoCao/KeHoachDanhGiaNoBo';
import QuanLy10PhutDauNgay from './QuanLyMauBaoCao/QuanLy10PhutDauNgay';
import KeHoachDanhGiaYThuc from './QuanLyMauBaoCao/KeHoachDanhGiaYThuc';
import DanhGiaNangLuc from './QuanLyMauBaoCao/DanhGiaNangLuc'; // 🟢 Bổ sung Import mới

const QuanLyBaoCao = ({ onBack }) => {
  // --- STATE ---
  // Mặc định vào là chọn "Biểu ghi chép đào tạo" (Hoặc IS A cũ của bạn)
  const [selectedZone, setSelectedZone] = useState("Biểu ghi chép đào tạo");

  // --- CONFIG ---
  // 🟢 Đã đổi "IS E" thành "Đánh giá năng lực"
  const zones = [
    "Biểu ghi chép đào tạo", 
    "Kế hoạch đánh giá nội bộ", 
    "Checksheet 10 phút", 
    "Kế hoạch đánh giá ý thức", 
    "Đánh giá năng lực", 
    "IS F", 
    "IS G", 
    "IS H"
  ];

  // --- ICONS ---
  const Icons = {
    ArrowLeft: ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>,
    FileText: ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>,
    Filter: ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
  };

  // --- RENDER CONTENT BODY ---
  const renderBody = () => {
    if (selectedZone === "Biểu ghi chép đào tạo") {
      return <BieuGhiChepDaoTaoYThuc />;
    }
    if (selectedZone === "Kế hoạch đánh giá nội bộ") {
      return <KeHoachDanhGiaNoiBo />;
    }
    if (selectedZone === "Checksheet 10 phút") {
      return <QuanLy10PhutDauNgay />;
    }
    if (selectedZone === "Kế hoạch đánh giá ý thức") {
      return <KeHoachDanhGiaYThuc />;
    }
    // 🟢 Xử lý hiển thị Component mới
    if (selectedZone === "Đánh giá năng lực") {
      return <DanhGiaNangLuc />;
    }

    // Các nút khác -> Hiển thị Placeholder
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-10 text-center shadow-sm h-full flex flex-col items-center justify-center">
          <div className="inline-block p-4 bg-gray-50 rounded-full mb-4">
              <Icons.Filter className="w-10 h-10 text-gray-400" />
          </div>
          <h2 className="text-xl font-bold text-gray-800">
              Khu vực <span className="text-green-600">{selectedZone}</span>
          </h2>
          <p className="text-gray-500 mt-2">
              Chức năng nhập báo cáo cho khu vực này đang được xây dựng.
          </p>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col animate-in fade-in slide-in-from-right-4 duration-300">
      
      {/* --- HEADER --- */}
      <header className="bg-white border-b border-gray-200 px-6 py-3 shadow-sm sticky top-0 z-20">
        <div className="flex items-center justify-between">
          
          {/* CỤM TRÁI */}
          <div className="flex items-center gap-4 shrink-0">
            <button 
              onClick={onBack}
              className="p-2 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-800 transition-colors"
              title="Quay lại Dashboard"
            >
              <Icons.ArrowLeft className="w-6 h-6" />
            </button>
            <div className="h-8 w-px bg-gray-300"></div>
            <div className="flex items-center gap-3">
              <div className="bg-green-600 p-2 rounded-lg text-white shadow-sm">
                <Icons.FileText className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-800 leading-tight">Nhập Báo Cáo</h1>
                <p className="text-[11px] text-gray-500 font-medium">Tạo báo cáo quản trị mới</p>
              </div>
            </div>
          </div>

          {/* CỤM PHẢI: BUTTONS */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 hide-scrollbar">
             {zones.map((zone) => (
               <button
                 key={zone}
                 onClick={() => setSelectedZone(zone)}
                 className={`
                    px-4 py-2 rounded-lg text-sm font-bold transition-all whitespace-nowrap border shadow-sm
                    ${selectedZone === zone 
                      ? 'bg-green-600 text-white border-green-600 shadow-md transform scale-105' 
                      : 'bg-white text-gray-600 border-gray-200 hover:bg-green-50 hover:text-green-700 hover:border-green-200'
                    }
                 `}
               >
                 {zone}
               </button>
             ))}
          </div>

        </div>
      </header>

      {/* --- CONTENT BODY --- */}
      <main className="flex-1 p-6 overflow-y-auto">
        <div className=" mx-auto">
            {renderBody()}
        </div>
      </main>
    </div>
  );
};

export default QuanLyBaoCao;