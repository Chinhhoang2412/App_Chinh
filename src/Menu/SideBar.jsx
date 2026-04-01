import React, { useEffect, useState } from "react";
import {
  faBolt,
  faCalendarCheck,
  faChartBar,
  faDesktop,
  faExclamationCircle,
  faFireExtinguisher,
  faGlobe,
  faHome,
  faLightbulb,
  faPhone,
  faSignOutAlt,
  faStar,
  faTruck,
  faWarehouse,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link, useNavigate } from "react-router-dom";

const Sidebar = ({ showSidebar }) => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("employee");
    navigate("/login");
  };

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("employee"));
    if (storedUser) {
      setUser(storedUser);
    } else {
      navigate("/login");
    }
  }, [navigate]);

  if (!user) return null;

  const hasCoDien = () => user.bo_phan === "Cơ điện";
  const hasIT = () => user.bo_phan === "IT";
  const hasSystemManager = () => user.roles?.includes("System Manager");
  const hasQLShipping = () => user.roles?.includes("QL Shipping");
  const hasKehoach = () => user.roles?.includes("Ke hoach chay may duc");
  const hasQLMahang = () => user.roles?.includes("QL Ma hang");

  return (
    <div
      className={`fixed top-0 left-0 h-full w-60 bg-blue-900 text-white shadow-2xl transform transition-transform duration-300 z-50 ${
        showSidebar ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex flex-col justify-between h-full p-4 text-lg font-semibold">
        {/* --- Danh sách menu --- */}
        <div className="flex flex-col gap-4">
          <Link to="/" className="hover:text-yellow-300">
            <FontAwesomeIcon icon={faHome} /> Trang chủ
          </Link>

          <Link to="/calling-system" className="hover:text-yellow-300">
            <FontAwesomeIcon icon={faPhone} /> Calling System
          </Link>

          <Link to="/ql-shipping" className="hover:text-yellow-300">
            <FontAwesomeIcon icon={faTruck} /> Quản lý Shipping
          </Link>

          <Link to="/view-khsx" className="hover:text-yellow-300">
            <FontAwesomeIcon icon={faCalendarCheck} /> Kế hoạch chạy máy đúc
          </Link>

          {/*
          <Link to="/ql-5s" className="hover:text-yellow-300">
            <FontAwesomeIcon icon={faStar} /> Chấm điểm 5S
          </Link>

          <Link to="/phat-the" className="hover:text-yellow-300">
            <FontAwesomeIcon icon={faExclamationCircle} /> Phạt thẻ 5S
          </Link> */}

          <Link to="/select" className="hover:text-yellow-300">
            <FontAwesomeIcon icon={faWarehouse} /> Quản lý vật tư
          </Link>

          {(hasCoDien() || hasSystemManager()) && (
            <Link to="/co-dien" className="hover:text-yellow-300">
              <FontAwesomeIcon icon={faBolt} /> Sửa chữa thiết bị (CĐ)
            </Link>
          )}

          {(hasIT() || hasSystemManager()) && (
            <Link to="/it" className="hover:text-yellow-300">
              <FontAwesomeIcon icon={faDesktop} /> Quản lý công việc (IT)
            </Link>
          )}

          <Link to="/kaizen" className="hover:text-yellow-300">
            <FontAwesomeIcon icon={faLightbulb} /> Kaizen System
          </Link>

          <Link to="/dk-xe" className="hover:text-yellow-300">
            <FontAwesomeIcon icon={faTruck} /> Quản lý xe vào ra
          </Link>

          <Link to="/tong-hieu-suat" className="hover:text-yellow-300">
            <FontAwesomeIcon icon={faChartBar} /> Tổng hiệu suất
          </Link>

          <Link to="/pccc" className="hover:text-yellow-300">
            <FontAwesomeIcon icon={faFireExtinguisher} /> PCCC
          </Link>
        </div>

        <button
          onClick={handleLogout}
          className="text-red-300 hover:text-red-500 flex items-center gap-2"
        >
          <FontAwesomeIcon icon={faSignOutAlt} /> Đăng xuất
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
