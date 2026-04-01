import React, { useState, useRef } from 'react';
import NhapXuatVatTu from './NhapXuatVatTu';
import NhapNVLVAT from './NhapNVLVAT';
import DinhMuc from './DinhMuc';
import ThanhPhamXuatBan from './ThanhPhamXuatBan';
import TonKhoThanhPham from './TonKhoThanhPham';
import QuyTonNVL from './QuyTonNVL';
// 1. Import file mới của anh ở đây
import TongHop from './TongHop'; 

const Main = () => {
  const [activeTab, setActiveTab] = useState('NHAP_XUAT');
  
  const nhapXuatRef = useRef();
  const nhapVATRef = useRef();
  const dinhMucRef = useRef();
  const thanhPhamRef = useRef();
  const tonKhoTPRef = useRef();
  const quyTonRef = useRef();
  // 2. Tạo thêm Ref cho Tổng Hợp nếu bên trong TongHop.jsx anh có dùng forwardRef để xử lý nút bấm
  const tongHopRef = useRef();

  const tabs = [
    { id: 'TONG_HOP', label: 'TỔNG HỢP NHẬP XUẤT TỒN NVL' },
    { id: 'NHAP_XUAT', label: 'NHẬP NVL NHẬP KHẨU' },
    { id: 'NHAP_VAT', label: 'NHẬP NVL VAT' },
    { id: 'THANH_PHAM', label: 'THÀNH PHẨM XUẤT BÁN' },
    { id: 'DINH_MUC', label: 'ĐỊNH MỨC' },
    { id: 'QUY_TON', label: 'QUY TỒN NVL TỪ TP TỒN' },
    { id: 'TON_KHO_TP', label: 'TỒN KHO THÀNH PHẨM' },
  ];

  const getCurrentRef = () => {
    switch (activeTab) {
      case 'TONG_HOP': return tongHopRef; // Thêm vào switch case
      case 'NHAP_XUAT': return nhapXuatRef;
      case 'NHAP_VAT': return nhapVATRef;
      case 'DINH_MUC': return dinhMucRef;
      case 'THANH_PHAM': return thanhPhamRef;
      case 'TON_KHO_TP': return tonKhoTPRef;
      case 'QUY_TON': return quyTonRef;
      default: return null;
    }
  };

  const handleImportExcel = () => {
    getCurrentRef()?.current?.triggerFileInput?.();
  };

  const handleCreateNew = () => {
    getCurrentRef()?.current?.triggerAddNew?.();
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-900">
      <nav className="flex items-center justify-between bg-white px-6 py-3 shadow-md sticky top-0 z-50 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <button onClick={handleImportExcel} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-5 rounded-lg transition-all shadow-md active:scale-95 text-xs uppercase tracking-wider">
            Nhập Excel
          </button>
          <button onClick={handleCreateNew} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-5 rounded-lg transition-all shadow-md active:scale-95 text-xs uppercase tracking-wider">
            <span className="text-lg font-black">+</span> Thêm mới
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {tabs.map((btn) => (
            <button
              key={btn.id}
              onClick={() => setActiveTab(btn.id)}
              className={`px-4 py-2 text-[10px] font-black rounded-md transition-all border whitespace-nowrap uppercase tracking-tighter ${
                activeTab === btn.id ? 'bg-blue-800 text-white shadow-inner' : 'text-slate-500 bg-slate-50 hover:bg-slate-200'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="p-6 max-w-[1920px] mx-auto">
        {/* 3. Thay thế đoạn div placeholder bằng Component TongHop */}
        {activeTab === 'TONG_HOP' && <TongHop ref={tongHopRef} />}
        
        {activeTab === 'NHAP_XUAT' && <NhapXuatVatTu ref={nhapXuatRef} />}
        {activeTab === 'NHAP_VAT' && <NhapNVLVAT ref={nhapVATRef} />}
        {activeTab === 'DINH_MUC' && <DinhMuc ref={dinhMucRef} />}
        {activeTab === 'THANH_PHAM' && <ThanhPhamXuatBan ref={thanhPhamRef} />}
        {activeTab === 'TON_KHO_TP' && <TonKhoThanhPham ref={tonKhoTPRef} />}
        {activeTab === 'QUY_TON' && <QuyTonNVL ref={quyTonRef} />}
      </main>
    </div>
  );
};

export default Main;