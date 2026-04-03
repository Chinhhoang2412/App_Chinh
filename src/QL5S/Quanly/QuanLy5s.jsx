import React, { useState } from "react";
import KetQua5s from "./KetQua5s";
import QuanLyBaoCao from "./QuanLyBaoCao"; // <-- 1. IMPORT MỚI
import Header from "../Components/Header.jsx";

const QuanLy5s = () => {
  // --- STATE ---
  // view: 'dashboard' | 'ketqua' | 'baocao'
  const [view, setView] = useState("dashboard");

  // --- CONFIG ---
  const menuItems = Array.from({ length: 16 }, (_, index) => ({
    id: index + 1,
    title: index === 0 ? "Kết Quả 5S" : `Chức năng ${index + 1}`,
    colorClass:
      "bg-white hover:bg-blue-50 border-gray-200 text-gray-600 hover:text-blue-600 hover:border-blue-200",
  }));

  // --- ACTIONS ---
  const handleItemClick = (id) => {
    if (id === 1) {
      setView("ketqua");
    } else {
      alert(`Tính năng số ${id} đang được xây dựng!`);
    }
  };

  // --- ICONS ---
  const Icons = {
    Grid: ({ className }) => (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
      >
        <rect width="7" height="7" x="3" y="3" rx="1" />
        <rect width="7" height="7" x="14" y="3" rx="1" />
        <rect width="7" height="7" x="14" y="14" rx="1" />
        <rect width="7" height="7" x="3" y="14" rx="1" />
      </svg>
    ),
    // Đổi icon User thành Edit/Pen cho phù hợp với hành động Nhập báo cáo
    Edit: ({ className }) => (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
      >
        <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
      </svg>
    ),
    Logout: ({ className }) => (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
      >
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" x2="9" y1="12" y2="12" />
      </svg>
    ),
  };

  // --- RENDER LOGIC ---

  if (view === "ketqua") {
    return <KetQua5s onBack={() => setView("dashboard")} />;
  }

  // 2. Thêm logic hiển thị trang Báo cáo
  if (view === "baocao") {
    return <QuanLyBaoCao onBack={() => setView("dashboard")} />;
  }

  // Mặc định: Hiển thị Dashboard chính
  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col animate-in fade-in zoom-in duration-300">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg text-white">
            <Icons.Grid className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">
              Quản Trị 5S & Vận Hành
            </h1>
            <p className="text-xs text-gray-500">
              Dashboard điều hành trung tâm
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          {/* 3. Sửa phần hiển thị tên thành Nút bấm chuyển trang */}
          <button
            onClick={() => setView("baocao")}
            className="flex items-center gap-2 px-4 py-2 bg-green-50 hover:bg-green-100 border border-green-200 rounded-full transition-all active:scale-95 group"
          >
            <Icons.Edit className="w-4 h-4 text-green-600 group-hover:text-green-700" />
            <span className="text-sm font-bold text-green-700 group-hover:text-green-800">
              Nhập báo cáo
            </span>
          </button>

          <button
            className="text-gray-400 hover:text-red-600 transition-colors"
            title="Đăng xuất"
          >
            <Icons.Logout className="w-6 h-6" />
          </button>
        </div>
      </header>

      <Header title="Thông tin nhân viên" />

      {/* Main Grid */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-4 gap-6">
            {menuItems.map((item) => (
              <div
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={`
                  group relative h-40 rounded-2xl border shadow-sm cursor-pointer transition-all duration-300 ease-out
                  hover:shadow-lg hover:-translate-y-1 active:scale-95 flex flex-col items-center justify-center gap-3
                  ${item.colorClass}
                `}
              >
                <span className="absolute top-2 right-4 text-6xl font-black text-gray-100 opacity-50 group-hover:opacity-20 transition-opacity select-none">
                  {item.id}
                </span>
                <div className="w-12 h-12 rounded-full bg-gray-100 group-hover:bg-blue-100 group-hover:text-blue-600 flex items-center justify-center transition-colors z-10">
                  <span className="font-bold text-lg">{item.id}</span>
                </div>
                <span className="font-bold text-lg text-center z-10 px-4 group-hover:text-blue-700 transition-colors">
                  {item.title}
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="text-center py-4 text-gray-400 text-xs border-t border-gray-200">
        Hệ thống quản lý 5S - Phiên bản Manager 1.0
      </footer>
    </div>
  );
};

export default QuanLy5s;
