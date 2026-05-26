import React, { useState } from 'react';
import KetQua5s from './KetQua5s';
import QuanLyBaoCao from './QuanLyBaoCao';

const QuanLy5s = () => {
  // --- STATE ---
  // Chỉ còn 2 trạng thái: 'dashboard' (hiện 9 biểu đồ) và 'baocao' (hiện trang nhập liệu)
  const [view, setView] = useState('dashboard');

  // --- RENDER LOGIC ---
  
  // 1. Nếu người dùng bấm "Xem chi tiết", chuyển sang trang Quản Lý Báo Cáo
  if (view === 'baocao') {
    return <QuanLyBaoCao onBack={() => setView('dashboard')} />;
  }

  // 2. MẶC ĐỊNH: Vừa vào là hiển thị luôn màn hình 9 biểu đồ (KetQua5s)
  return (
    <div className="min-h-screen bg-slate-50 font-sans animate-in fade-in zoom-in duration-300">
      <KetQua5s 
        onViewDetails={() => setView('baocao')} 
      />
    </div>
  );
};

export default QuanLy5s;