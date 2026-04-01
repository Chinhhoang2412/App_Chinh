import React, { useEffect, useState } from "react";
import ChuaGiao from "./ChuaGiao";
import DaGiao from "./DaGiao";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Sidebar from "../Menu/SideBar";
import { faHome } from "@fortawesome/free-solid-svg-icons";

const QL_Shipping = () => {
  const [activeTab, setActiveTab] = useState("chua");
  const [showSidebar, setShowSidebar] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("employee");
    navigate("/login");
  };

  return (
    <div>
      <div className="flex justify-between p-2">
        <div
          className="flex items-center gap-2 relative"
          onMouseEnter={() => setShowSidebar(true)}
          onMouseLeave={() => setShowSidebar(false)}
        >
          <FontAwesomeIcon
            icon={faHome}
            className="h-7 w-7 text- hover:text-yellow-300 cursor-pointer"
          />
          <Sidebar showSidebar={showSidebar} handleLogout={handleLogout} />
        </div>
        <button
          onClick={() => setActiveTab("chua")}
          className={`px-4 py-2 rounded-lg font-bold ${
            activeTab === "chua" ? "bg-blue-600 text-white" : "bg-gray-300"
          }`}
        >
          CHUẨN BỊ HÀNG
        </button>

        <button
          onClick={() => setActiveTab("da")}
          className={`px-4 py-2 rounded-lg font-bold ${
            activeTab === "da" ? "bg-green-600 text-white" : "bg-gray-300"
          }`}
        >
          GIAO HÀNG
        </button>
        <div></div>
      </div>
      <div className="">
        {activeTab === "chua" && <ChuaGiao  />}
        {activeTab === "da" && <DaGiao  />}
      </div>
    </div>
  );
};

export default QL_Shipping;
