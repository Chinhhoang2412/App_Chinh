import React, { useEffect, useState } from "react";
import MyKaizen from "./Crud/MyKaizen";
import Approve from "./Filter/Approve";
import DuyetBP from "./Filter/DuyetBP";
import RankS from "./Filter/RankS";
import DuyetAll from "./Filter/DuyetAll";
import { Link } from "react-router-dom";
import ChartParent from "./BaoCao/ChartParent";
import ApproveBP from "./Filter/ApproveBP";
import TongHop from "./Filter/TongHop";
import Check from "./Filter/Check";
import Sidebar from "../Menu/SideBar";
import { faHome } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import ListAllYear from "./Filter/ListAllYear";
import CheckAll from "./Filter/CheckAll";
import { normalizePB } from "../Utils/auth";

const TabKz = () => {
  const [activeTab, setActiveTab] = useState("chart");
  const [user, setUser] = useState(null);
  const [isManager, setIsManager] = useState(false);
  const [canViewBP, setCanViewBP] = useState(false);
  const [canAccessRankS, setCanAccessRankS] = useState(false);

  const [canAll, setCanAll] = useState(false);
  const [PGD, setPGD] = useState(false);
  const [GD, setGD] = useState(false);
  const [canCheck, setCanCheck] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("employee");
    navigate("/login");
  };
  useEffect(() => {
    const stored = localStorage.getItem("employee");
    if (stored) {
      const parsed = JSON.parse(stored);
      setUser(parsed);

      if (parsed.ma_nv === "HP3804") {
        setIsManager(true);
        setCanViewBP(true);
        setCanAccessRankS(true);
        setCanAll(true);
        setCanCheck(true);
        setPGD(true);
        setGD(true);
        return;
      }

      const allowedRoles = [
        "giám sát",
        "giám sát cấp cao",
        "trưởng phòng",
        "trưởng phòng cấp cao",
        "phó phòng",
        "nhân viên cấp cao",
        "nhân viên hỗ trợ quản lý",
      ];

      const allowedDepartments = ["cải tiến", "ban giám đốc", "kế toán-xnk"];

      const chucDanh = parsed.chuc_danh?.toLowerCase() || "";
      const isTP = chucDanh.includes("trưởng phòng");
      const isPP = chucDanh.includes("phó phòng");
      const isPGD = chucDanh.includes("phó giám đốc");
      const isTPCC = chucDanh.includes("trưởng phòng cấp cao");
      const isGSCC = chucDanh.includes("giám sát cấp cao");
      const isGD = chucDanh.includes("giám đốc");
      const phongBan = normalizePB(parsed.phong_ban);
      setPGD(isPGD);
      if (
        phongBan === "cải tiến" &&
        (chucDanh.includes("trưởng phòng") ||
          chucDanh.includes("giám sát cấp cao"))
      ) {
        setCanCheck(true);
      }
      if (
        allowedRoles.some((title) => chucDanh.includes(title)) &&
        !isPGD &&
        !isGD
      ) {
        setIsManager(true);
      }

      if (isPGD) {
        setCanAccessRankS(true);
      }

      if (
        isPGD ||
        isGD ||
        (allowedDepartments.includes(phongBan) &&
          (isTP || isPP || isTPCC || isGSCC))
      ) {
        setCanAll(true);
      }
      if ((isPGD || isGD) && activeTab === "my") {
        setActiveTab("quytrinh");
      }
      if (phongBan) {
        setCanViewBP(true);
      }
    }
  }, []);

  const renderTabButton = (key, label, condition = true) => {
    if (!condition) return null;

    const base = "bg-blue-500";
    const hover = "bg-green-500";
    const active = "bg-red-500";

    const tabClass =
      activeTab === key
        ? `border-2 border-red-700 rounded-md ${active} shadow-md text-white`
        : `rounded-md ${base} hover:${hover} text-white transition-colors`;

    return (
      <button
        className={`px-4 py-2 ml-2 font-semibold ${tabClass}`}
        onClick={() => setActiveTab(key)}
      >
        {label}
      </button>
    );
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "quytrinh":
        return (
          <div className="flex flex-col items-center gap-4">
            <img
              src="/quytrinhmoi.png"
              alt="Quy trình"
              className="w-3/4 rounded shadow"
            />
          </div>
        );
        
      case "image":
        return (
          <div className="flex flex-col items-center gap-4">
            <img
              src="/tieuchimoi.png"
              alt="Tiêu chí"
              className="w-3/4 rounded shadow"
            />
          </div>
        );
      case "my":
        return !(PGD || GD) ? (
          <MyKaizen />
        ) : (
          <div className="text-red-500 font-semibold">
            Bạn không có quyền truy cập tab này.
          </div>
        );
      case "bp":
        return canViewBP ? (
          <DuyetBP />
        ) : (
          <div className="text-red-500 font-semibold">
            Bạn không có quyền truy cập tab này.
          </div>
        );
      case "rs":
        return canAccessRankS || canAll ? (
          <RankS />
        ) : (
          <div className="text-red-500 font-semibold">
            Bạn không có quyền truy cập tab này.
          </div>
        );

      case "all":
        return canAll ? (
          <DuyetAll />
        ) : (
          <div className="text-red-500 font-semibold">
            Bạn không có quyền truy cập tab này.
          </div>
        );
      case "approve":
        return canAll ? (
          <Approve />
        ) : (
          <div className="text-red-500 font-semibold">
            Bạn không có quyền truy cập tab này.
          </div>
        );
      case "approvebp":
        return canViewBP ? (
          <ApproveBP />
        ) : (
          <div className="text-red-500 font-semibold">
            Bạn không có quyền truy cập tab này.
          </div>
        );
      case "tonghop":
        return <TongHop />;

      case "listyear":
        return <ListAllYear />;

      case "check":
        return canCheck ? (
          <Check />
        ) : (
          <div className="text-red-500 font-semibold">
            Bạn không có quyền truy cập tab này.
          </div>
        );
      case "checkall":
        return canCheck ? (
          <CheckAll />
        ) : (
          <div className="text-red-500 font-semibold">
            Bạn không có quyền truy cập tab này.
          </div>
        );
      case "chart":
        return <ChartParent />;

      default:
        return <ChartParent />;
    }
  };

  return (
    <div className="relative">
      {/* Thanh header có sidebar */}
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
        <h1 className="text-white text-2xl font-bold">KAIZEN SYSTEM</h1>
        {user && (
          <div className="flex items-center gap-2">
            <span className="text-blue-200 italic text-sm">
              Xin chào, {user.ho_va_ten}
            </span>
          </div>
        )}
      </div>

      <div className="flex border-b bg-gray-100 border-gray-400 mb-1 pb-1">
        {renderTabButton("quytrinh", "Quy trình")}
        {renderTabButton("image", "Tiêu chí")}
        {renderTabButton("my", "Tạo cải tiến", !(PGD || GD))}
        {renderTabButton("bp", "Chưa duyệt (bộ phận)", canViewBP)}
        {renderTabButton("approvebp", "Đã duyệt (bộ phận)", canViewBP)}
        {renderTabButton("rs", "Duyệt rank S", canAccessRankS || canAll)}
        {renderTabButton("check", "Kiểm tra (xác nhận 5%)", canCheck)}
        {renderTabButton("checkall", "Kiểm tra (All)", canCheck)}
        {renderTabButton("all", "Tổng hợp cải tiến (chờ duyệt)", canAll)}
        {renderTabButton("approve", "Tổng hợp cải tiến (đã duyệt)", canAll)}
        {renderTabButton("tonghop", "Tổng cải tiến nhà máy")} {/* bỏ hcns */}
        {renderTabButton("chart", "Tổng hợp báo cáo")} {/* bỏ view */}
        {renderTabButton("listyear", "Danh sách cả năm")}
      </div>
      {renderTabContent()}
    </div>
  );
};

export default TabKz;
