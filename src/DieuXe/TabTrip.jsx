import React, { useEffect, useState } from "react";
import PendingTrip from "./Trip/PendingTrip";
import ApprovedTrip from "./Trip/ApprovedTrip";
import { Link, useSearchParams } from "react-router-dom";
import MyOrder from "./Trip/MyOrder";
import { dieuXeCard, dieuXeSecondaryButton, dieuXeShell } from "./ui";
import Start from "./ChuyenXe/Start";
import End from "./ChuyenXe/End";
import History from "./ChuyenXe/History";
import BieuDo from "./BieuDo/BieuDo";
import HDSD from "./HDSD/HDSD";

const TabTrip = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [openMenu, setOpenMenu] = useState(false);
  const [isHCNS, setIsHCNS] = useState(false);
  const activeTab = searchParams.get("tab") || "pending";

  useEffect(() => {
    const stored = localStorage.getItem("employee");

    if (stored) {
      const parsed = JSON.parse(stored);
      const phongBan = parsed.phong_ban?.toLowerCase() || "";

      if (phongBan.includes("hành chính nhân sự")) {
        setIsHCNS(true);
      }
    }
  }, []);

  const tabs = [
    { key: "hdsd", label: "Hướng dẫn sử dụng" },
    { key: "order", label: "Tạo yêu cầu" },
    { key: "pending", label: "Chờ duyệt" },
    { key: "approved", label: "Đã duyệt" },
    { key: "start", label: "Bắt đầu", condition: isHCNS },
    { key: "end", label: "Kết thúc", condition: isHCNS },
    { key: "complete", label: "Hoàn thành", condition: isHCNS },
    { key: "bieudo", label: "Biểu đồ", condition: isHCNS },
  ];

  const handleTabChange = (key) => {
    setSearchParams({ tab: key });
  };


  const renderTabContent = () => {
    switch (activeTab) {
      case "hdsd":
        return <HDSD />;
      case "order":
        return <MyOrder />;
      case "pending":
        return <PendingTrip />;
      case "approved":
        return <ApprovedTrip />;
      case "start":
        return isHCNS ? (
          <Start />
        ) : (
          <div className="text-red-500 font-semibold">
            Bạn không có quyền truy cập tab này.
          </div>
        );
      case "end":
        return isHCNS ? (
          <End />
        ) : (
          <div className="text-red-500 font-semibold">
            Bạn không có quyền truy cập tab này.
          </div>
        );
      case "complete":
        return isHCNS ? (
          <History />
        ) : (
          <div className="text-red-500 font-semibold">
            Bạn không có quyền truy cập tab này.
          </div>
        );
      case "bieudo":
        return isHCNS ? (
          <BieuDo />
        ) : (
          <div className="text-red-500 font-semibold">
            Bạn không có quyền truy cập tab này.
          </div>
        );
      default:
        return <PendingTrip />;
    }
  };

  return (
    <div className={dieuXeShell}>
      <div className={`${dieuXeCard} overflow-hidden`}>
        <div className="border-b border-white/60 bg-white/70 p-2 backdrop-blur md:px-4">
          <div className="flex justify-between items-center">
            <button
              className="md:hidden rounded-lg px-4 py-2 bg-cyan-500 text-white"
              onClick={() => setOpenMenu(true)}
            >
              ☰ Menu
            </button>

            <div className="hidden md:flex flex-wrap gap-3">
              <Link to="/" className={dieuXeSecondaryButton}>
                Quay lại
              </Link>

              {tabs.map((tab) => {
                if (tab.condition === false) return null;

                return (
                  <button
                    key={tab.key}
                    onClick={() => handleTabChange(tab.key)}
                    className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                      activeTab === tab.key
                        ? "bg-gradient-to-r from-cyan-500 to-emerald-500 text-white shadow-lg"
                        : "bg-white text-slate-600 shadow-sm hover:bg-cyan-50"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4">{renderTabContent()}</div>

      <div
        className={`fixed inset-0 bg-black/40 z-40 transition-opacity duration-300 ${
          openMenu ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
        onClick={() => setOpenMenu(false)}
      />

      <div
        className={`fixed top-0 left-0 h-full w-64 bg-white z-50 shadow-lg transition-all duration-300 ${
          openMenu ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-4 border-b font-bold text-lg">Chức năng</div>

        <div className="flex flex-col gap-2 p-3">
          <Link
            to="/"
            className="px-3 py-2 rounded bg-gray-100"
            onClick={() => setOpenMenu(false)}
          >
            Quay lại
          </Link>

          {tabs.map((tab) => {
            if (tab.condition === false) return null;

            return (
              <button
                key={tab.key}
                onClick={() => {
                  handleTabChange(tab.key);
                  setOpenMenu(false);
                }}
                className={`px-3 py-2 rounded text-left ${
                  activeTab === tab.key
                    ? "bg-cyan-500 text-white"
                    : "bg-gray-100"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TabTrip;
