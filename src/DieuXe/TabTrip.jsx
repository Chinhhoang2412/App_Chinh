import React, { useEffect, useMemo, useState } from "react";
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
import TongHop from "./Trip/TongHop";

const restrictedTabs = ["approved", "start", "end", "complete", "bieudo"];

const normalizeText = (value = "") =>
  value
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const isHanhChinhNhanSu = (employee) => {
  const phongBan = normalizeText(employee?.phong_ban);
  const boPhan = normalizeText(employee?.bo_phan);

  return (
    boPhan === "hcns" ||
    boPhan.includes("hanh chinh nhan su") ||
    phongBan.includes("hanh chinh nhan su")
  );
};

const TabTrip = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [openMenu, setOpenMenu] = useState(false);
  const [employee, setEmployee] = useState(null);

  const activeTab = searchParams.get("tab") || "pending";

  useEffect(() => {
    const stored = localStorage.getItem("employee");

    if (!stored) return;

    try {
      const parsedEmployee = JSON.parse(stored);
      setEmployee(parsedEmployee);
    } catch (error) {
      console.error("Không parse được employee:", error);
      setEmployee(null);
    }
  }, []);

  const isHCNS = useMemo(() => {
    return isHanhChinhNhanSu(employee);
  }, [employee]);

  useEffect(() => {
    if (!isHCNS && restrictedTabs.includes(activeTab)) {
      setSearchParams({ tab: "pending" }, { replace: true });
    }
  }, [activeTab, isHCNS, setSearchParams]);

  const tabs = [
    { key: "hdsd", label: "Hướng dẫn sử dụng" },
    { key: "order", label: "Tạo yêu cầu" },
    { key: "pending", label: "Chờ duyệt" },
    { key: "tonghop", label: "Tổng hợp" },
    { key: "approved", label: "Đã duyệt", hcnsOnly: true },

    // Chỉ HCNS được thấy và vào các tab này
    { key: "start", label: "Bắt đầu", hcnsOnly: true },
    { key: "end", label: "Kết thúc", hcnsOnly: true },
    { key: "complete", label: "Hoàn thành", hcnsOnly: true },
    { key: "bieudo", label: "Biểu đồ", hcnsOnly: true },
  ];

  const visibleTabs = tabs.filter((tab) => !tab.hcnsOnly || isHCNS);

  const handleTabChange = (key) => {
    if (restrictedTabs.includes(key) && !isHCNS) {
      setSearchParams({ tab: "pending" });
      return;
    }

    setSearchParams({ tab: key });
  };

  const renderTabContent = () => {
    if (restrictedTabs.includes(activeTab) && !isHCNS) {
      return <PendingTrip />;
    }

    switch (activeTab) {
      case "hdsd":
        return <HDSD />;

      case "order":
        return <MyOrder />;

      case "pending":
        return <PendingTrip />;

      case "tonghop":
        return <TongHop />;

      case "approved":
        return <ApprovedTrip />;

      case "start":
        return <Start />;

      case "end":
        return <End />;

      case "complete":
        return <History />;

      case "bieudo":
        return <BieuDo />;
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

              {visibleTabs.map((tab) => (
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
              ))}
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

          {visibleTabs.map((tab) => (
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
          ))}
        </div>
      </div>
    </div>
  );
};

export default TabTrip;