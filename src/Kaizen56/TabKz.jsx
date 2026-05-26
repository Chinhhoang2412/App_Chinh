import React, { useEffect, useState } from "react";
import MyKaizen from "./Crud/MyKaizen";
import Approve from "./Filter/Approve";
import DuyetBP from "./Filter/DuyetBP";
import RankS from "./Filter/RankS";
import DuyetAll from "./Filter/DuyetAll";
import ChartParent from "./BaoCao/ChartParent";
import ApproveBP from "./Filter/ApproveBP";
import TongHop from "./Filter/TongHop";
import Check from "./Filter/Check";
import CheckAll from "./Filter/CheckAll";
import ListAllYear from "./Filter/ListAllYear";
import CheckDuplicate from "./Filter/CheckDuplicate";

const TabKz = () => {
  const [activeTab, setActiveTab] = useState("my");
  const [user, setUser] = useState(null);
  const [isManager, setIsManager] = useState(false);
  const [canViewBP, setCanViewBP] = useState(false);
  const [canAccessRankS, setCanAccessRankS] = useState(false);

  const [canAll, setCanAll] = useState(false);
  const [PGD, setPGD] = useState(false);
  const [GD, setGD] = useState(false);
  const [canCheck, setCanCheck] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("employee");
    if (stored) {
      const parsed = JSON.parse(stored);
      setUser(parsed);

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
      const phongBan = parsed.phong_ban?.toLowerCase() || "";
      setPGD(isPGD);
      if (phongBan.includes("cải tiến") && chucDanh.includes("trưởng phòng")) {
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

      const isAllowedDepartment = allowedDepartments.some((dep) =>
        phongBan.includes(dep)
      );

      if (
        isPGD ||
        isGD ||
        (isAllowedDepartment &&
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

    const isActive = activeTab === key;

    return (
      <button
        className={`
        px-4 py-2 font-semibold ml-4 rounded-md transition
        ${
          isActive
            ? "bg-red-500 text-white"
            : "bg-blue-500 text-white hover:bg-blue-600"
        }
      `}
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
      case "check-duplicate":
        return canCheck ? (
          <CheckDuplicate />
        ) : (
          <div className="text-red-500 font-semibold">
            Bạn không có quyền truy cập tab này.
          </div>
        );
      case "chart":
        return <ChartParent />;
      case "year":
        return <ListAllYear />;

      default:
        return <MyKaizen />;
    }
  };

  return (
    <div className="p-2">
      <div className="flex border-b border-gray-400 mb-4 pb-1">
        {renderTabButton("quytrinh", "Quy trình")}
        {renderTabButton("image", "Tiêu chí")}
        {renderTabButton("my", "Tạo cải tiến", !(PGD || GD))}
        {renderTabButton("bp", "Chưa duyệt (bộ phận)", canViewBP)}
        {renderTabButton("approvebp", "Đã duyệt (bộ phận)", canViewBP)}
        {renderTabButton("rs", "Duyệt rank S", canAccessRankS || canAll)}
        {renderTabButton("check", "Kiểm tra (xác nhận 5%)", canCheck)}
        {renderTabButton("checkall", "Kiểm tra (all)", canCheck)}
        {renderTabButton("check-duplicate", "Kiểm tra trùng lặp", canCheck)}
        {renderTabButton("all", "Tổng cải tiến (chờ duyệt)", canAll)}
        {renderTabButton("approve", "Tổng cải tiến (đã duyệt)", canAll)}
        {renderTabButton("tonghop", "Tổng cải tiến nhà máy")}
        {renderTabButton("chart", "Tổng hợp báo cáo")}
        {renderTabButton("year", "Danh sách cả năm")}
      </div>

      {renderTabContent()}
    </div>
  );
};

export default TabKz;
