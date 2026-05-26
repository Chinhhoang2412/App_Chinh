import React, { useState } from 'react';

// 1. IMPORT COMPONENT TỪ THƯ MỤC CON
import DaoTaoThayDoiCaiTien from './QuanLyMauBaoCao/DaoTaoThayDoiCaiTien';
import KeHoachDanhGiaNoiBo from './QuanLyMauBaoCao/KeHoachDanhGiaNoBo';
import QuanLy10PhutDauNgay from './QuanLyMauBaoCao/QuanLy10PhutDauNgay';
import KeHoachDanhGiaYThuc from './QuanLyMauBaoCao/KeHoachDanhGiaYThuc';
import DanhGiaNangLuc from './QuanLyMauBaoCao/DanhGiaNangLuc';
import Hangmuc5s from './QuanLyMauBaoCao/HangMuc5S'; 
import CaiTien5S from './QuanLyMauBaoCao/CaiTien5S';
import Quanly16tieuchi from './QuanLyMauBaoCao/Quanly16tieuchi';
import HangMucTrenCao from './QuanLyMauBaoCao/HangMucTrenCao';
import Danhgiahangngay from './QuanLyMauBaoCao/Danhgiahangngay'; // 🟢 Đã thêm import component mới

const QuanLyBaoCao = ({ onBack }) => {
  // --- STATE ---
  const [selectedZone, setSelectedZone] = useState("Checksheet 10 phút");

  // --- CONFIG ---
  const zones = [
    "Checksheet 10 phút",
    "Kế hoạch đánh giá nội bộ",
    "Kế hoạch đánh giá ý thức",
    "5S Hạng Mục trên cao",
    "Hạng mục 5s",
    "Cải tiến 5S",
    "Đào tạo thay đổi cải tiến",
    "Đánh giá năng lực",
    "Đánh giá 16 tiêu chí",
    "Đánh giá 10' hằng ngày" // 🟢 Thêm vào danh sách menu dưới 16 tiêu chí
  ];

  // --- ICONS ---
  const Icons = {
    ArrowLeft: ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>,
    FileText: ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>,
    Filter: ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
  };

  // --- RENDER CONTENT BODY ---
  const renderBody = () => {
    if (selectedZone === "Đào tạo thay đổi cải tiến") return <DaoTaoThayDoiCaiTien/>;
    if (selectedZone === "Kế hoạch đánh giá nội bộ") return <KeHoachDanhGiaNoiBo/>;
    if (selectedZone === "Checksheet 10 phút") return <QuanLy10PhutDauNgay/>;
    if (selectedZone === "Kế hoạch đánh giá ý thức") return <KeHoachDanhGiaYThuc/>;
    if (selectedZone === "Đánh giá năng lực") return <DanhGiaNangLuc/>;
    if (selectedZone === "Hạng mục 5s") return <Hangmuc5s/>; 
    if (selectedZone === "Cải tiến 5S") return <CaiTien5S/>;
    if (selectedZone === "5S Hạng Mục trên cao") return <HangMucTrenCao/>;
    if (selectedZone === "Đánh giá 16 tiêu chí") return <Quanly16tieuchi/>;
    if (selectedZone === "Đánh giá 10' hằng ngày") return <Danhgiahangngay/>; // 🟢 Bổ sung render cho component mới

    // Các nút khác -> Hiển thị Placeholder
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-10 text-center shadow-sm h-full flex flex-col items-center justify-center m-6">
          <div className="inline-block p-4 bg-gray-50 rounded-full mb-4">
              <Icons.Filter className="w-10 h-10 text-gray-400"/>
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
    <div className="h-screen bg-gray-50 font-sans flex flex-col animate-in fade-in slide-in-from-right-4 duration-300 overflow-hidden">
      
      
      <header className="bg-white border-b border-gray-200 px-6 py-3 shadow-sm shrink-0 z-20">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-800 transition-colors"
            title="Quay lại Dashboard"
          >
            <Icons.ArrowLeft className="w-6 h-6"/>
          </button>
          <div className="h-8 w-px bg-gray-300"></div>
          <div className="flex items-center gap-3">
            <div className="bg-green-600 p-2 rounded-lg text-white shadow-sm">
              <Icons.FileText className="w-5 h-5"/>
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-800 leading-tight">Nhập Báo Cáo</h1>
              <p className="text-[11px] text-gray-500 font-medium">Tạo & Quản lý các loại báo cáo</p>
            </div>
          </div>
        </div>
      </header>

      
      <div className="flex flex-1 overflow-hidden">
        
        
        <aside className="w-64 bg-white border-r border-gray-200 flex flex-col shrink-0 overflow-y-auto custom-scrollbar">
          <div className="p-4 flex flex-col gap-2">
            {zones.map((zone) => (
              <button
                key={zone}
                onClick={() => setSelectedZone(zone)}
                className={`
                  w-full text-left px-4 py-3 rounded-lg text-sm font-bold transition-all
                  ${selectedZone === zone 
                    ? 'bg-green-50 text-green-700 border-l-4 border-green-600 shadow-sm' 
                    : 'bg-transparent text-gray-600 border-l-4 border-transparent hover:bg-gray-50 hover:text-gray-900'
                  }
                `}
              >
                {zone}
              </button>
            ))}
          </div>
        </aside>

        
        <main className="flex-1 overflow-y-auto bg-gray-50/50 custom-scrollbar">
          
          <div className="h-full w-full">
              {renderBody()}
          </div>
        </main>
        
      </div>
    </div>
  );
};

export default QuanLyBaoCao;