import React from "react";
import { Routes, Route, Link } from "react-router-dom";
// Tải các thành phần ChartJS
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartDataLabels
);

// Import components
import { CheckSheet } from "./CheckSheet"; 
import { NoiQuy, HuongDan, BieuDo } from "./BieuDoPCCC"; 
import SoDoPhanBo from "./SoDoPhanBo";
import DanhSachPCCC from "./DanhSachPCCC";

// --- Component Helper ---
const PlaceholderImage = ({ alt, width, src, style }) => {
  const imageSrc = `/${src}`;
  return (
    <img 
      src={imageSrc} 
      alt={alt}
      style={{ ...style, maxWidth: width }} 
      className="rounded-lg shadow-lg mx-auto" 
    />
  );
}

// --- 1. COMPONENT MỚI: Phân bố thiết bị ---
// Hiển thị ảnh 125.png full chiều ngang
function PhanBoThietBi() {
  return (
    // mt-20 để tránh bị Header che mất phần trên của ảnh
    <div className="w-[1500px] mt-0 px-10"> 
      <img 
        src="/125.png" 
        alt="Phân bố thiết bị" 
        className="w-full h-auto object-cover" // w-full để full màn hình
      />
    </div>
  );
}

function QuyTrinh() {
  return (
    <div className="flex justify-center mt-20 p-4">
      <PlaceholderImage
        src="Quytrinh.jpg" 
        alt="Quy trình PCCC"
        width="800px"
        style={{maxWidth: '800px'}}
      />
    </div>
  );
}

// --- 2. HEADER ĐÃ CẬP NHẬT ---
function Header() {
  return (
    <header className="bg-white text-white fixed top-0 left-0 right-0 z-30 shadow">
      <nav className="container mx-auto flex items-center flex-wrap space-x-4 py-3 px-4">
        <Link
          to="/"
          title="Về trang chủ"
          className="bg-red-700 px-3 py-1 rounded-md text-sm font-bold hover:bg-red-500 transition-colors duration-200"
        >
          &#8592;
        </Link>
        <Link
          to="quy-trinh"
          className="bg-red-700 px-3 py-1 rounded-md text-sm hover:bg-red-500 transition-colors duration-200"
        >
          Quy trình
        </Link>
        <Link
          to="so-do"
          className="bg-red-700 px-3 py-1 rounded-md text-sm hover:bg-red-500 transition-colors duration-200"
        >
          Sơ đồ phân bố
        </Link>

        {/* --- NÚT MỚI THÊM VÀO ĐÂY --- */}
        <Link
          to="phan-bo-thiet-bi"
          className="bg-red-700 px-3 py-1 rounded-md text-sm hover:bg-red-500 transition-colors duration-200"
        >
          Phân bố thiết bị
        </Link>
        {/* ----------------------------- */}

        <Link
          to="pccc"
          className="bg-red-700 px-3 py-1 rounded-md text-sm hover:bg-red-500 transition-colors duration-200"
        >
          Danh sách PCCC
        </Link>
        <Link
          to="noi-quy"
          className="bg-red-700 px-3 py-1 rounded-md text-sm hover:bg-red-500 transition-colors duration-200"
        >
          Nội quy
        </Link>
        <Link
          to="huong-dan"
          className="bg-red-700 px-3 py-1 rounded-md text-sm hover:bg-red-500 transition-colors duration-200"
        >
          Hướng dẫn công việc
        </Link>
        <Link
          to="check-sheet"
          className="bg-red-700 px-3 py-1 rounded-md text-sm hover:bg-red-500 transition-colors duration-200"
        >
          Check sheet
        </Link>
        <Link
          to="bieu-do"
          className="bg-red-700 px-3 py-1 rounded-md text-sm hover:bg-red-500 transition-colors duration-200"
        >
          Biểu đồ
        </Link>
      </nav>
    </header>
  );
}

// --- 3. ROUTES ĐÃ CẬP NHẬT ---
function ViewPccc() {
  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <main className="w-full p-0 pt-20"> 
        <Routes>
          <Route path="quy-trinh" element={<QuyTrinh />} />
          <Route path="so-do" element={<SoDoPhanBo />} />
          
          {/* Route cho trang mới */}
          <Route path="phan-bo-thiet-bi" element={<PhanBoThietBi />} />
          
          <Route path="pccc/*" element={<DanhSachPCCC />} />
          <Route path="noi-quy" element={<NoiQuy />} />
          <Route path="huong-dan" element={<HuongDan />} />
          <Route path="check-sheet" element={<CheckSheet />} />
          <Route path="bieu-do" element={<BieuDo />} />
          
          <Route index element={<QuyTrinh/>} /> 
        </Routes>
      </main>
      </div>
  );
}

export default ViewPccc;