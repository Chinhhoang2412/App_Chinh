import React, { useState } from "react";
import BieuDoGV from "./GiangVien/BieuDoGV";
import Heatmap from "./GiangVien/Heatmap";
import DangKy from "./GiangVien/DanhSachDangKy";
import LopHoc from "./GiangVien/DanhSachLop";
import DanhSachLopHoanThanh from "./GiangVien/DanhSachLopHoanThanh";
import XacNhan from "./QuanLy/XacNhanDangKy";

export default function BieuDo() {
  // ✅ Mặc định luôn là trang Biểu đồ
  const [active, setActive] = useState("A");

  const renderContent = () => {
    switch (active) {
      case "A":
        return <BieuDoGV />; 
      case "B":
        return <Heatmap />;
      case "C":
        return <DangKy />;
      case "D":
        return <LopHoc />;
      case "E":
        return <XacNhan />;
      case "F":
        return <DanhSachLopHoanThanh />;
      default:
        return <BieuDoGV />; 
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Menu nút điều hướng */}
      <div className="fixed top-4 left-4 z-50">
        <div className="flex flex-row gap-2">
          <button
            onClick={() => setActive("A")}
            className={`px-3 py-1 rounded-md ${
              active === "A" ? "bg-blue-600 text-white" : "bg-blue-400"
            }`}
          >
            Biểu đồ
          </button>
          <button
            onClick={() => setActive("B")}
            className={`px-3 py-1 rounded-md ${
              active === "B" ? "bg-blue-600 text-white" : "bg-blue-400"
            }`}
          >
            Heatmap
          </button>
          <button
            onClick={() => setActive("C")}
            className={`px-3 py-1 rounded-md ${
              active === "C" ? "bg-blue-600 text-white" : "bg-blue-400"
            }`}
          >
            Danh sách đăng ký
          </button>
          <button
            onClick={() => setActive("D")}
            className={`px-3 py-1 rounded-md ${
              active === "D" ? "bg-blue-600 text-white" : "bg-blue-400"
            }`}
          >
            Danh sách lớp
          </button>
          <button
            onClick={() => setActive("E")}
            className={`px-3 py-1 rounded-md ${
              active === "E" ? "bg-blue-600 text-white" : "bg-blue-400"
            }`}
          >
            Xác nhận lớp
          </button>
          <button
            onClick={() => setActive("F")}
            className={`px-3 py-1 rounded-md ${
              active === "F" ? "bg-blue-600 text-white" : "bg-blue-400"
            }`}
          >
            Lịch sử lớp
          </button>
        </div>
      </div>

      {/* Nội dung hiển thị */}
      <main className="pt-14 px-4">
        <div className="w-full">{renderContent()}</div>
      </main>
    </div>
  );
}
