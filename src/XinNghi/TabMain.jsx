import React, { useEffect, useState } from "react";
import ListHCNS from "./List/ListHCNS";
import Personal from "./List/Personal";
import ListPheDuyet from "./List/ListPheDuyet";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHome } from "@fortawesome/free-solid-svg-icons";
import ListDaDuyet from "./List/ListDaDuyet";
import HDSD from "./HDSD";
import ListBP from "./List/ListBP";

const TabMain = () => {
  const [activeTab, setActiveTab] = useState("HDSD");
  const [user, setUser] = useState(null);
  const [isHCNS, setIsHCNS] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("employee");

    if (stored) {
      const parsed = JSON.parse(stored);
      setUser(parsed);

      const phongBan = parsed.phong_ban?.toLowerCase() || "";

      if (phongBan.includes("hành chính nhân sự")) {
        setIsHCNS(true);
      }
    }
  }, []);

  const renderTabButton = (key, label, condition = true) => {
    if (!condition) return null;

    const isActive = activeTab === key;

    return (
      <button
        onClick={() => setActiveTab(key)}
        className={`whitespace-nowrap px-5 py-2.5 rounded-2xl text-sm font-medium transition-all duration-200
        ${
          isActive
            ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md"
            : "text-gray-600 hover:bg-blue-50 hover:text-blue-600"
        }`}
      >
        {label}
      </button>
    );
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "HDSD":
        return <HDSD />;
      case "personal":
        return <Personal />;
      case "phong-ban":
        return <ListBP />;
      case "phe-duyet":
        return <ListPheDuyet />;
      case "da-duyet":
        return <ListDaDuyet />;
      case "hcns":
        return isHCNS ? (
          <ListHCNS />
        ) : (
          <div className="text-red-500 font-semibold">
            Bạn không có quyền truy cập tab này.
          </div>
        );
      default:
        return <HDSD />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      {/* TAB BAR */}
      <div className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-200 shadow-sm">
        <div className="flex items-center gap-2 overflow-x-auto px-4 py-3">
          {renderTabButton("HDSD", "📘 HDSD")}
          {renderTabButton("personal", "👤 Cá nhân")}
          {renderTabButton("phong-ban", "🏢 Phòng ban")}
          {renderTabButton("phe-duyet", "✅ Phê duyệt")}
          {renderTabButton("da-duyet", "📋 Đã duyệt")}
          {renderTabButton("hcns", "🛡️ Danh sách (HCNS)", isHCNS)}
        </div>
      </div>

      {/* CONTENT */}
      <div className="p-4">{renderTabContent()}</div>
    </div>
  );
};

export default TabMain;
