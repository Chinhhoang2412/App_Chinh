import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import TableBut from "./TableBut";
import FormDungMay from "../Form/FormDungMay";
import Dialog from "../Tailwind/Dialog";
import FormGoiKho from "../Form/FormGoiKho";
import FormKhac from "../Form/FormKhac";
import DungMay from "./DungMay/DungMay";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSignOutAlt,
  faChartSimple,
  faHistory,
  faHome,
} from "@fortawesome/free-solid-svg-icons";
import BoPhanDungMay from "./DungMay/VanDe/BoPhanDungMay";
import { DataContext, DataProvider } from "../ContextAPI/DataContext";
import Sidebar from "../Menu/SideBar";
import SpecMay from "./DungMay/SpecMay";

import { Layout, Button, Tooltip, Typography, Space } from "antd";
import { BarChartOutlined, HistoryOutlined } from "@ant-design/icons";

const { Header } = Layout;
const { Text } = Typography;

const CallingSystem = () => {
  const [activeButton, setActiveButton] = useState("DỪNG MÁY");
  const [selectedForm, setSelectedForm] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [buttonLabel, setButtonLabel] = useState("");
  const [showNoDataMessage, setShowNoDataMessage] = useState(false);
  const { baoCao } = useContext(DataContext);
  const [showSidebar, setShowSidebar] = useState(false);
  const [selectedMay, setSelectedMay] = useState(null);

  const user = JSON.parse(localStorage.getItem("employee"));
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("employee");
    navigate("/login");
  };

  useEffect(() => {
    if (baoCao === "" || baoCao === null) {
      setShowNoDataMessage(true);
      setDialogOpen(true);
    } else {
      setShowNoDataMessage(false);
      setDialogOpen(false);
    }
  }, [baoCao]);

  const buttons = [
    "DỪNG MÁY",
    "SPEC MÁY",
    "PC & LOGISTICS",
    "KHUÔN",
    "CƠ ĐIỆN",
    "KINH DOANH",
    "NEW MODEL",
    "IT",
    "QC",
    "KỸ THUẬT",
    "SẢN XUẤT",
    // "THAY KHUÔN",
  ];

  const handleButtonClick = (button) => {
    setActiveButton(button);
    setSelectedForm(null);
  };

  const handleFormSelection = (label) => {
    if (activeButton === "SPEC MÁY") {
      setSelectedMay(label);
      return;
    }
    let formType;
    if (activeButton === "DỪNG MÁY") {
      formType = "FormDungMay";
    } else if (activeButton === "PC &LOGISTICS") {
      formType = "FormGoiKho";
    } else {
      formType = "FormKhac";
    }
    setSelectedForm(formType);
    setButtonLabel(label);
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setSelectedForm(null);
    setButtonLabel("");
  };

  return (
    <DataProvider>
      <div className="flex flex-col ">
        {/* <div className="bg-purple-600 flex items-center justify-between p-1">
          <div
            className="flex items-center gap-2 relative"
            onMouseEnter={() => setShowSidebar(true)}
            onMouseLeave={() => setShowSidebar(false)}
          >
          </div>
          <div className="bg-blue-500 font-bold text-white text-2xl py-1 px-2 rounded-md ">
            {baoCao || "Ngày"}
          </div>
          <button title="Thống kê" className="h-10 w-10 rounded-lg bg-white">
            <Link to="/thong-ke">
              <FontAwesomeIcon
                className="h-8 w-8 text-orange-500"
                icon={faChartSimple}
              />
            </Link>
          </button>
          <button title="Lịch sử" className="h-10 w-10 rounded-lg bg-white">
            <Link to="/history">
              <FontAwesomeIcon
                className="h-8 w-8 text-cyan-700"
                icon={faHistory}
              />
            </Link>
          </button>
        </div> */}
        <div
          style={{
            background: "#7e22ce",
            padding: "4px 16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {/* LEFT */}
          <div
            onMouseEnter={() => setShowSidebar(true)}
            onMouseLeave={() => setShowSidebar(false)}
          />

          {/* CENTER */}
          <Text
            style={{
              background: "#3b82f6",
              color: "#fff",
              fontWeight: 600,
              fontSize: 18,
              padding: "4px 12px",
              borderRadius: 6,
            }}
          >
            {baoCao || "Ngày"}
          </Text>

          {/* RIGHT */}
          <Space>
            <Tooltip title="Thống kê">
              <Link to="/thong-ke">
                <Button shape="circle" icon={<BarChartOutlined />} />
              </Link>
            </Tooltip>

            <Tooltip title="Lịch sử">
              <Link to="/history">
                <Button shape="circle" icon={<HistoryOutlined />} />
              </Link>
            </Tooltip>
          </Space>
        </div>
        <div>
          <div className="grid grid-cols-11 gap-1 m-1">
            {buttons.map((button) => (
              <button
                key={button}
                className={`border border-blue-600 rounded text-sm font-bold ${
                  activeButton === button
                    ? "bg-red-600 text-white"
                    : "bg-lime-500 text-white"
                } hover:bg-blue-600`}
                onClick={() => handleButtonClick(button)}
              >
                {button}
              </button>
            ))}
          </div>
          <div className="flex flex-row ">
            <TableBut
              activeButton={activeButton}
              onFormSelect={handleFormSelection}
            />
            {activeButton === "SPEC MÁY" ? (
              <SpecMay
                user={user}
                activeButton={activeButton}
                may={selectedMay}
              />
            ) : activeButton === "DỪNG MÁY" ? (
              <DungMay user={user} activeButton={activeButton} />
            ) : (
              <BoPhanDungMay user={user} activeButton={activeButton} />
            )}
          </div>
        </div>

        <Dialog isOpen={dialogOpen} onClose={closeDialog}>
          {showNoDataMessage && (
            <div>
              <p>Chưa có kế hoạch sản xuất cho ngày hôm nay!</p>
            </div>
          )}
          {!showNoDataMessage && selectedForm === "FormDungMay" && (
            <FormDungMay
              buttonLabel={buttonLabel}
              user={user}
              closeDialog={closeDialog}
              activeButton={activeButton}
            />
          )}
          {!showNoDataMessage && selectedForm === "FormGoiKho" && (
            <FormGoiKho
              buttonLabel={buttonLabel}
              activeButton={activeButton}
              user={user}
              closeDialog={closeDialog}
            />
          )}
          {!showNoDataMessage && selectedForm === "FormKhac" && (
            <FormKhac
              buttonLabel={buttonLabel}
              user={user}
              activeButton={activeButton}
              closeDialog={closeDialog}
            />
          )}
        </Dialog>
      </div>
    </DataProvider>
  );
};

export default CallingSystem;
