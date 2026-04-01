import React, { useEffect, useState } from "react";
import ListHCNS from "./List/ListHCNS";

import Personal from "./List/Personal";
import ListPheDuyet from "./List/ListPheDuyet";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHome } from "@fortawesome/free-solid-svg-icons";
import Sidebar from "../Menu/SideBar";
import ListDaDuyet from "./List/ListDaDuyet";
import HDSD from "./HDSD";
import ListBP from "./List/ListBP";

const TabMain = () => {
  const [activeTab, setActiveTab] = useState("hcns");
  const [showSidebar, setShowSidebar] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("employee");
    if (stored) {
      const parsed = JSON.parse(stored);
      setUser(parsed);
    }
  }, []);
  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("employee");
    navigate("/login");
  };

  return (
    <div>
      <div className="flex items-center justify-between bg-blue-600 p-2 rounded-md mb-2">
        <div
          className="flex items-center gap-2 relative"
          onMouseEnter={() => setShowSidebar(true)}
          onMouseLeave={() => setShowSidebar(false)}
        >
          <FontAwesomeIcon
            icon={faHome}
            className="h-7 w-7 text-white hover:text-yellow-300 cursor-pointer"
          />
          <Sidebar showSidebar={showSidebar} handleLogout={handleLogout} />
        </div>
        <h1 className="text-white text-2xl font-bold">ĐƠN XIN NGHỈ</h1>
        {user && (
          <div className="flex items-center gap-2">
            <span className="text-blue-200 italic text-sm">
              Xin chào, {user.ho_va_ten}
            </span>
          </div>
        )}
      </div>
      <div className="flex border-b border-gray-300 mb-4">
        <button
          className={`px-4 py-2 font-medium ${
            activeTab === "HDSD"
              ? "border-b-2 border-blue-600 text-blue-600"
              : "text-gray-500 hover:text-blue-600"
          }`}
          onClick={() => setActiveTab("HDSD")}
        >
          HDSD
        </button>
        <button
          className={`px-4 py-2 font-medium ${
            activeTab === "personal"
              ? "border-b-2 border-blue-600 text-blue-600"
              : "text-gray-500 hover:text-blue-600"
          }`}
          onClick={() => setActiveTab("personal")}
        >
          Cá nhân
        </button>
        <button
          className={`px-4 py-2 font-medium ${
            activeTab === "phong-ban"
              ? "border-b-2 border-blue-600 text-blue-600"
              : "text-gray-500 hover:text-blue-600"
          }`}
          onClick={() => setActiveTab("phong-ban")}
        >
          Phòng ban
        </button>
        <button
          className={`px-4 py-2 font-medium ${
            activeTab === "phe-duyet"
              ? "border-b-2 border-blue-600 text-blue-600"
              : "text-gray-500 hover:text-blue-600"
          }`}
          onClick={() => setActiveTab("phe-duyet")}
        >
          Phê duyệt
        </button>

        <button
          className={`px-4 py-2 font-medium ${
            activeTab === "da-duyet"
              ? "border-b-2 border-blue-600 text-blue-600"
              : "text-gray-500 hover:text-blue-600"
          }`}
          onClick={() => setActiveTab("da-duyet")}
        >
          Đã duyệt
        </button>

        <button
          className={`px-4 py-2 font-medium ${
            activeTab === "hcns"
              ? "border-b-2 border-blue-600 text-blue-600"
              : "text-gray-500 hover:text-blue-600"
          }`}
          onClick={() => setActiveTab("hcns")}
        >
          Danh sách (HCNS)
        </button>
      </div>

      {/* --- Nội dung tab --- */}
      <div>
        {activeTab === "HDSD" && <HDSD />}
        {activeTab === "personal" && <Personal />}
        {activeTab === "phong-ban" && <ListBP />}
        {activeTab === "phe-duyet" && <ListPheDuyet />}
        {activeTab === "da-duyet" && <ListDaDuyet />}

        {activeTab === "hcns" && <ListHCNS />}
      </div>
    </div>
  );
};

export default TabMain;
