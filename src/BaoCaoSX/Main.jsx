// import React, { useState } from "react";
// import BieuDoDuLieu from "./BieuDoDuLieu";
// import TongDuLieu from "./TongDuLieu";
// import LichSuDuLieu from "./LichSuDuLieu";
// import NhapDuLieu from "./NhapDuLieu";
// // Thêm import cho component Báo cáo tổng hợp
// import BaoCaoTongHop from "./BaoCaoTongHop"; 

// export default function Main() {
//   // Thêm 'baocaotổnghop' vào các case có thể có, mặc định vẫn là 'bieudo'
//   const [currentPage, setCurrentPage] = useState("bieudo"); 

//   const renderPage = () => {
//     switch (currentPage) {
//       case "tong":
//         return <TongDuLieu />;
//       case "lichsu":
//         return <LichSuDuLieu />;
//       case "nhap":
//         return <NhapDuLieu />;
//       // Thêm case cho Báo cáo tổng hợp
//       case "baocaotonghop": 
//         return <BaoCaoTongHop />;
//       default:
//         return <BieuDoDuLieu />;
//     }
//   };

//   // Hàm xử lý việc quay về Trang chủ
//   const handleGoHome = () => {
//     // Chuyển hướng trình duyệt về link Trang chủ
//     window.location.href = "http://apps.htmp.vn:8080/";
//   };

//   return (
//     <div className="min-h-screen bg-gray-100">
//       {/* Header */}
//       <div className="flex gap-2 p-3 bg-white shadow-md  w-full z-10">
        
//         {/* NÚT HOME MỚI ĐƯỢC THÊM VÀO (ngoài cùng bên trái) */}
//         <button
//           onClick={handleGoHome}
//           className="px-3 py-1 text-sm rounded-md bg-gray-200 hover:bg-gray-300 transition-colors"
//           title="Về Trang chủ" 
//         >
//           {/* Dùng ký tự Unicode cho ngôi nhà */}
//           <span className="text-lg">🏠</span> 
//         </button>
        
//         {/* CÁC NÚT ĐIỀU HƯỚNG NỘI BỘ (giữ nguyên chức năng) */}
//         <button
//           onClick={() => setCurrentPage("bieudo")}
//           className={`px-3 py-1 text-sm rounded-md ${
//             currentPage === "bieudo"
//               ? "bg-blue-500 text-white"
//               : "bg-gray-200 hover:bg-gray-300"
//           }`}
//         >
//           Biểu đồ
//         </button>
        
//         {/* NÚT BÁO CÁO TỔNG HỢP MỚI (bên phải nút Biểu đồ) */}
//         <button
//           onClick={() => setCurrentPage("baocaotonghop")}
//           className={`px-3 py-1 text-sm rounded-md ${
//             currentPage === "baocaotonghop"
//               ? "bg-blue-500 text-white"
//               : "bg-gray-200 hover:bg-gray-300"
//           }`}
//         >
//           Báo cáo tổng hợp
//         </button>
        
//         <button
//           onClick={() => setCurrentPage("tong")}
//           className={`px-3 py-1 text-sm rounded-md ${
//             currentPage === "tong"
//               ? "bg-blue-500 text-white"
//               : "bg-gray-200 hover:bg-gray-300"
//           }`}
//         >
//           Tổng báo cáo
//         </button>
//         <button
//           onClick={() => setCurrentPage("lichsu")}
//           className={`px-3 py-1 text-sm rounded-md ${
//             currentPage === "lichsu"
//               ? "bg-blue-500 text-white"
//               : "bg-gray-200 hover:bg-gray-300"
//           }`}
//         >
//           Lịch sử nhập
//         </button>
//         <button
//           onClick={() => setCurrentPage("nhap")}
//           className={`px-3 py-1 text-sm rounded-md ${
//             currentPage === "nhap"
//               ? "bg-blue-500 text-white"
//               : "bg-gray-200 hover:bg-gray-300"
//           }`}
//         >
//           Nhập báo cáo
//         </button>
//       </div>

//       {/* Nội dung */}
//       <div className="pt-16 p-0">{renderPage()}</div>
//     </div>
//   );
// }

import React from "react";
import { Tabs } from "antd";
import BieuDoDuLieu from "./BieuDoDuLieu";
import TongDuLieu from "./TongDuLieu";
import LichSuDuLieu from "./LichSuDuLieu";
import NhapDuLieu from "./NhapDuLieu";
import BaoCaoTongHop from "./BaoCaoTongHop";

const Main = () => {
  const items = [
    {
      key: "bieudo",
      label: "Biểu đồ",
      children: <BieuDoDuLieu />,
    },
    {
      key: "baocaotonghop",
      label: "Báo cáo tổng hợp",
      children: <BaoCaoTongHop />,
    },
    {
      key: "tong",
      label: "Tổng báo cáo",
      children: <TongDuLieu />,
    },
    {
      key: "lichsu",
      label: "Lịch sử nhập",
      children: <LichSuDuLieu />,
    },
    {
      key: "nhap",
      label: "Nhập báo cáo",
      children: <NhapDuLieu />,
    },
  ];

  return (
    <div className="h-screen bg-gray-100">
      <Tabs
        defaultActiveKey="bieudo"
        tabPlacement="left"
        items={items}
        style={{ height: "100%" }}
        tabBarStyle={{ width: 200 }}
      />

      {/* override content height */}
      <style>
        {`
          .ant-tabs-content-holder {
            height: calc(100vh - 53px);
            overflow: auto;
          }
        `}
      </style>
    </div>
  );
};

export default Main;