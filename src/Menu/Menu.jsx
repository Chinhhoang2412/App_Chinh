import React, { useEffect, useState } from "react";
import {
  faBolt,
  faBoxesPacking,
  faCalendarCheck,
  faChartBar,
  faDesktop,
  faExclamationCircle,
  faFireExtinguisher,
  faGlobe,
  faLightbulb,
  faPhone,
  faSignOutAlt,
  faStar,
  faTruck,
  faWarehouse,
  faBookOpen,
  faFilePen,
  faVideo,
  faFlask,
  faTriangleExclamation,
  faClipboardCheck,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link, useNavigate } from "react-router-dom";
import axiosClient2 from "../Authentication/axiosClien2";

const Menu = () => {
  const [user, setUser] = useState(null);
  const [hasCamPermission, setHasCamPermission] = useState(false);
  const navigate = useNavigate();

  const API_TOKEN = "422e900aa1fee43:d0cc88ed0f4c948";
  const API_URL =
    'https://apps.htmp.vn:444/api/resource/Danh%20sac%20nhan%20vien%20duoc%20xem%20cam?fields=["ma_nv"]';

  // ---- Logout ----
  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("employee");
    window.location.replace("https://apps.htmp.vn:448/login");
  };

  // ---- Lấy user từ localStorage ----
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("employee"));
    if (storedUser) {
      setUser(storedUser);
    } else {
      navigate("/login");
    }
  }, [navigate]);

  // ---- Kiểm tra quyền Quản lý cam ----
  useEffect(() => {
    const checkCamPermission = async () => {
      if (!user?.ma_nv) return;

      try {
        const response = await fetch(API_URL, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `token ${API_TOKEN}`,
          },
        });

        if (!response.ok) {
          console.error("Lỗi khi gọi API:", response.status);
          return;
        }

        const data = await response.json();
        const allEmployees = data.data || [];

        // So sánh không phân biệt hoa thường
        const found = allEmployees.some(
          (item) => item.ma_nv?.toLowerCase() === user.ma_nv?.toLowerCase()
        );

        setHasCamPermission(found);
        console.log("Kiểm tra quyền Quản lý cam:", {
          user: user.ma_nv,
          found,
        });
      } catch (error) {
        console.error("Lỗi khi kiểm tra quyền Quản lý cam:", error);
      }
    };

    checkCamPermission();
  }, [user]);

  // ---- Hàm role ----
  const hasCoDien = () => user?.phong_ban === "CƠ ĐIỆN";
  const hasIT = () => user?.phong_ban === "IT";
  const hasSystemManager = () =>
    user?.roles && user.roles.includes("System Manager");

  const hasKehoach = () =>
    user?.roles && user.roles.includes("Ke hoach chay may duc");
  const hasQLMahang = () => user?.roles && user.roles.includes("QL Ma hang");

  if (!user) return null;
  // ---- Render ----
  return (
    <div className="flex flex-col">
      {/* HEADER */}
      <div className="flex flex-row h-20 items-center justify-between bg-purple-600 w-full">
        <div></div>
        <div className="flex flex-row items-center gap-4">
          <img src="/logo.jpg" className="h-14 w-16 ml-5" alt="logo " />
          <h1 className="text-white text-3xl font-bold">
            DANH SÁCH CÁC CHỨC NĂNG
          </h1>
        </div>
        <div className="font-bold mr-5 flex flex-col">
          <button onClick={handleLogout}>
            <FontAwesomeIcon
              className="h-8 text-gray-700"
              icon={faSignOutAlt}
            />
          </button>
          <div className="text-blue-400 ">Xin chào {user.ho_va_ten}</div>
        </div>
      </div>

      {/* MENU GRID */}
      <div className="mx-8 my-8 font-bold">
        <div className="grid grid-rows-9 grid-cols-3 grid-flow-col gap-6">
          <Link
            to="/chon-may-duc"
            className="bg-red-400 rounded-lg gap-2 text-gray-800 p-2 justify-start pl-12 text-lg flex items-center"
          >
            <FontAwesomeIcon icon={faPhone} /> Calling System
          </Link>

          <Link
            to="/ql-shipping"
            className="bg-red-400 rounded-lg text-gray-800 gap-2 p-2 text-lg justify-start pl-12 flex items-center"
          >
            <FontAwesomeIcon icon={faTruck} /> Quản lý Shipping
          </Link>

          <Link
            to="/view-khsx"
            className="bg-red-400 rounded-lg text-gray-800 gap-2 p-2 text-lg justify-start pl-12 flex items-center"
          >
            <FontAwesomeIcon icon={faCalendarCheck} /> Kế hoạch chạy máy đúc
          </Link>

          <Link
            to="/select"
            className="bg-red-400 rounded-lg text-gray-800 p-2 gap-2 justify-start pl-12 text-lg flex items-center"
          >
            <FontAwesomeIcon icon={faWarehouse} /> Quản lý vật tư
          </Link>

          <Link
            to="/ban-tem-vt"
            className="bg-red-400 rounded-lg text-gray-800 p-2 gap-2 justify-start pl-12 text-lg flex items-center"
          >
            <FontAwesomeIcon icon={faWarehouse} /> Bắn tem vật tư
          </Link>

          {hasCoDien() || hasSystemManager() ? (
            <Link
              to="/co-dien"
              className="bg-red-400 rounded-lg text-gray-800 p-2 gap-2 justify-start pl-12 text-lg flex items-center"
            >
              <FontAwesomeIcon icon={faBolt} /> Sửa chữa thiết bị (CĐ)
            </Link>
          ) : (
            <div className="bg-gray-400 rounded-lg gap-2 text-gray-800 p-2 justify-start pl-12 text-lg flex items-center cursor-not-allowed">
              <FontAwesomeIcon icon={faBolt} /> Sửa chữa thiết bị (CĐ)
            </div>
          )}

          {hasIT() || hasSystemManager() ? (
            <Link
              to="/it"
              className="bg-red-400 rounded-lg text-gray-800 p-2 gap-2 justify-start pl-12 text-lg flex items-center"
            >
              <FontAwesomeIcon icon={faDesktop} /> Quản lý công việc (IT)
            </Link>
          ) : (
            <div className="bg-gray-400 rounded-lg gap-2 text-gray-800 p-2 justify-start pl-12 text-lg flex items-center cursor-not-allowed">
              <FontAwesomeIcon icon={faDesktop} /> Quản lý công việc (IT)
            </div>
          )}
          {/* ✅ Quản lý cam - kiểm tra quyền theo ma_nv */}
          {hasCamPermission ? (
            <Link
              to="/quan-ly-cam"
              className="bg-red-400 rounded-lg text-gray-800 p-2 gap-2 justify-start pl-12 text-lg flex items-center"
            >
              <FontAwesomeIcon icon={faVideo} /> Quản lý cam
            </Link>
          ) : (
            <div className="bg-gray-400 rounded-lg text-gray-800 p-2 gap-2 justify-start pl-12 text-lg flex items-center cursor-not-allowed">
              <FontAwesomeIcon icon={faVideo} /> Quản lý Camera
            </div>
          )}
          <Link
            to="/tong-hieu-suat"
            className="bg-red-400 rounded-lg text-gray-800 p-2 gap-2 justify-start pl-12 text-lg flex items-center"
          >
            <FontAwesomeIcon icon={faChartBar} /> Tổng hiệu suất
          </Link>
          <Link
            to="/pccc"
            className="bg-red-400 rounded-lg text-gray-800 p-2 gap-2 justify-start pl-12 text-lg flex items-center"
          >
            <FontAwesomeIcon icon={faFireExtinguisher} /> PCCC
          </Link>

          <Link
            to="/kaizen"
            className="bg-red-400 rounded-lg text-gray-800 p-2 gap-2 justify-start pl-12 text-lg flex items-center"
          >
            <FontAwesomeIcon icon={faLightbulb} /> Kaizen System
          </Link>
          <Link
            to="/dk-xe"
            className="bg-red-400 rounded-lg text-gray-800 p-2 gap-2 justify-start pl-12 text-lg flex items-center"
          >
            <FontAwesomeIcon icon={faTruck} /> Quản lý xe vào ra
          </Link>

          <Link
            to="/ton-kh"
            className="bg-red-400 rounded-lg text-gray-800 p-2 gap-2 justify-start pl-12 text-lg flex items-center"
          >
            <FontAwesomeIcon icon={faBoxesPacking} /> Quản lý tồn khách hàng
          </Link>
          <Link
            to="/quan-ly-dao-tao"
            className="bg-red-400 rounded-lg text-gray-800 p-2 gap-2 justify-start pl-12 text-lg flex items-center"
          >
            <FontAwesomeIcon icon={faBookOpen} /> Quản lý đào tạo
          </Link>
          <Link
            to="/baocaosx"
            className="bg-red-400 rounded-lg text-gray-800 p-2 gap-2 justify-start pl-12 text-lg flex items-center"
          >
            <FontAwesomeIcon icon={faFilePen} /> Báo cáo sản xuất
          </Link>
          <Link
            to="/don-xin-nghi"
            className="bg-red-400 rounded-lg text-gray-800 p-2 gap-2 justify-start pl-12 text-lg flex items-center"
          >
            <FontAwesomeIcon icon={faFilePen} /> Đơn xin nghỉ
          </Link>

          {hasKehoach() || hasSystemManager() || hasQLMahang() ? (
            <a
              className="bg-red-400 rounded-lg text-gray-800 p-2 gap-2 justify-start pl-12 text-lg flex items-center"
              href="https://apps.htmp.vn:444/app/ql---ma-hang"
              target="_blank"
              rel="noopener noreferrer"
            >
              <FontAwesomeIcon icon={faGlobe} />
              Quản lý Mã hàng
            </a>
          ) : (
            <div className="bg-gray-400 rounded-lg gap-2 text-gray-800 p-2 justify-start pl-12 text-lg flex items-center cursor-not-allowed">
              <FontAwesomeIcon icon={faGlobe} />
              Quản lý Mã hàng
            </div>
          )}

          <Link
            to="/ql-5s"
            className="bg-red-400 rounded-lg text-gray-800 p-2 gap-2 justify-start pl-12 text-lg flex items-center"
          >
            <FontAwesomeIcon icon={faStar} /> Chấm điểm 5S
          </Link>
          <Link
            to="/phat-the"
            className="bg-red-400 rounded-lg text-gray-800 p-2 gap-2 justify-start pl-12 text-lg flex items-center"
          >
            <FontAwesomeIcon icon={faExclamationCircle} /> Phạt thẻ 5S
          </Link>
          <Link
            to="/tay-nong"
            className="bg-red-400 rounded-lg text-gray-800 p-2 gap-2 justify-start pl-12 text-lg flex items-center"
          >
            <FontAwesomeIcon icon={faFlask} /> Tẩy nòng
          </Link>
           <Link
            to="/xuat-tp"
            className="bg-red-400 rounded-lg text-gray-800 p-2 gap-2 justify-start pl-12 text-lg flex items-center"
          >
            <FontAwesomeIcon icon={faFlask} /> Kế toán
          </Link>    
          <Link
            to="/ql-dung-may"
            className="bg-red-400 rounded-lg text-gray-800 p-2 gap-2 justify-start pl-12 text-lg flex items-center"
          >
            <FontAwesomeIcon icon={faTriangleExclamation} />Quản lý dừng máy
          </Link>  
          <Link
            to="/ql-10-phut"
            className="bg-red-400 rounded-lg text-gray-800 p-2 gap-2 justify-start pl-12 text-lg flex items-center"
          >
            <FontAwesomeIcon icon={faClipboardCheck} />Quản lý 5S
          </Link>    
        </div>
      </div>
    </div>
  );
};

export default Menu;
