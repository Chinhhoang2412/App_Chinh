import React, { useEffect, useState } from "react";
import { FloatButton, Tabs, Tooltip } from "antd";
import { MenuFoldOutlined, MenuUnfoldOutlined } from "@ant-design/icons";
import MyKaizen from "./Crud/MyKaizen";
import Approve from "./Filter/Approve";
import DuyetBP from "./Filter/DuyetBP";
import RankS from "./Filter/RankS";
import DuyetAll from "./Filter/DuyetAll";
import ChartParent from "./BaoCao/ChartParent";
import ApproveBP from "./Filter/ApproveBP";
import TongHop from "./Filter/TongHop";
import Check from "./Filter/Check";
import ListAllYear from "./Filter/ListAllYear";
import CheckAll from "./Filter/CheckAll";

const TabKz = () => {
  const [activeTab, setActiveTab] = useState("my");
  const [isTabCollapsed, setIsTabCollapsed] = useState(false);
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
        (isAllowedDepartment && (isTP || isPP || isTPCC || isGSCC))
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

  const getCollapsedLabel = (label) => {
    const initials = label
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 3)
      .toUpperCase();

    return initials || label.slice(0, 2).toUpperCase();
  };

  const renderTabLabel = (label) => {
    if (!isTabCollapsed) {
      return <span>{label}</span>;
    }

    return (
      <Tooltip title={label} placement="right">
        <span className="inline-flex w-full justify-center font-semibold">
          {getCollapsedLabel(label)}
        </span>
      </Tooltip>
    );
  };

  const tabItems = [
    {
      key: "quytrinh",
      label: renderTabLabel("Quy trình"),
      children: (
        <div className="flex flex-col items-center gap-4">
          <img
            src="/quytrinhmoi.png"
            alt="Quy trình"
            className="w-3/4 rounded shadow"
          />
        </div>
      ),
    },
    {
      key: "image",
      label: renderTabLabel("Tiêu chí"),
      children: (
        <div className="flex flex-col items-center gap-4">
          <img
            src="/tieuchimoi.png"
            alt="Tiêu chí"
            className="w-3/4 rounded shadow"
          />
        </div>
      ),
    },
    !(PGD || GD)
      ? {
          key: "my",
          label: renderTabLabel("Tạo cải tiến"),
          children: <MyKaizen />,
        }
      : null,
    canViewBP
      ? {
          key: "bp",
          label: renderTabLabel("Chưa duyệt (bộ phận)"),
          children: <DuyetBP />,
        }
      : null,
    canViewBP
      ? {
          key: "approvebp",
          label: renderTabLabel("Đã duyệt (bộ phận)"),
          children: <ApproveBP />,
        }
      : null,
    canAccessRankS || canAll
      ? {
          key: "rs",
          label: renderTabLabel("Duyệt rank S"),
          children: <RankS />,
        }
      : null,
    canCheck
      ? {
          key: "check",
          label: renderTabLabel("Kiểm tra (xác nhận 5%)"),
          children: <Check />,
        }
      : null,
    canCheck
      ? {
          key: "checkall",
          label: renderTabLabel("Kiểm tra (all)"),
          children: <CheckAll />,
        }
      : null,
    canAll
      ? {
          key: "all",
          label: renderTabLabel("Tổng hợp cải tiến (chờ duyệt)"),
          children: <DuyetAll />,
        }
      : null,
    canAll
      ? {
          key: "approve",
          label: renderTabLabel("Tổng hợp cải tiến (đã duyệt)"),
          children: <Approve />,
        }
      : null,
    {
      key: "tonghop",
      label: renderTabLabel("Tổng cải tiến nhà máy"),
      children: <TongHop />,
    },
    {
      key: "chart",
      label: renderTabLabel("Tổng hợp báo cáo"),
      children: <ChartParent />,
    },
    {
      key: "year",
      label: renderTabLabel("Danh sách theo năm"),
      children: <ListAllYear />,
    },
  ].filter(Boolean);

  const activeKey = tabItems.some((item) => item.key === activeTab)
    ? activeTab
    : tabItems[0]?.key;

  return (
    <div className="p-2">
      <div className="relative rounded-lg">
        <FloatButton
          icon={isTabCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          tooltip={isTabCollapsed ? "Mở tab" : "Thu gọn tab"}
          onClick={() => setIsTabCollapsed((previous) => !previous)}
          style={{ position: "fixed", right: "2vw", bottom: "8vh" }}
          type="primary"
        />

        <Tabs
          activeKey={activeKey}
          items={tabItems}
          onChange={setActiveTab}
          tabPlacement ="left"
          className="rounded-lg"
          tabBarStyle={{
            minWidth: isTabCollapsed ? 72 : 260,
            width: isTabCollapsed ? 72 : 260,
          }}
        />
      </div>
    </div>
  );
};

export default TabKz;
