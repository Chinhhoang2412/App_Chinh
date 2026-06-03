import React, { useState,useEffect } from "react";
import Dashboard from "./Dashboard";
import ListKeHoach from "./ListKeHoach";
import ListDangKy from "./ListDangKy";
import ListVao from "./ListVao";
import ListRa from "./ListRa";
import Dieuxe from "./DieuXe"
import DuyetNghi from "./DuyetNghi";
import {faSignOutAlt} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link,useNavigate } from "react-router-dom";


const TabCon = () => {
  const [selectedTab, setSelectedTab] = useState("Chưa đăng ký");
  const [countKeHoach, setCountKeHoach] = useState(0);
  const [countDangKy, setCountDangKy] = useState(0);
  const [countVao, setCountVao] = useState(0);
  const [countRa, setCountRa] = useState(0);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const [countDieuXe, setCountDieuXe] = useState(0);
  const [countDuyetNghi, setCountDuyetNghi] = useState(0);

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

  if (!user) {
    return null;
  }

  const tabs = [
    "Chưa đăng ký",
    "Đã đăng ký",
    "Xe đã vào",
    "Xe đã ra",
    "Thống kê",
    "Điều xe",
    "Duyệt nghỉ",
  ];

const renderContent = () => {
  switch (selectedTab) {
    case "Chưa đăng ký":
      return <ListKeHoach setCount={setCountKeHoach} />;

    case "Đã đăng ký":
      return <ListDangKy setCount={setCountDangKy} />;

    case "Xe đã vào":
      return <ListVao setCount={setCountVao} />;

    case "Xe đã ra":
      return <ListRa setCount={setCountRa} />;

   case "Điều xe":
      return <Dieuxe setCount={setCountDieuXe} />;;

    case "Thống kê":
      return <Dashboard />;

    case "Duyệt nghỉ":
  return <DuyetNghi setCount={setCountDuyetNghi} />;

    default:
      return null;
  }
};

  const tabLabels = {
    "Chưa đăng ký": `Chưa đăng ký(${countKeHoach})`,
    "Đã đăng ký": `Đã đăng ký (${countDangKy})`,
    "Xe đã vào": `Xe đã vào (${countVao})`,
    "Xe đã ra": `Xe đã ra (${countRa})`,
    "Thống kê": "Thống kê",
    "Điều xe": `Điều xe (${countDieuXe})`,
    "Duyệt nghỉ": `Duyệt nghỉ (${countDuyetNghi})`,
  };

  return (
    <div className="flex ">
      <div className="bg-gray-100 border-r p-4 sticky top-0 h-screen">
        <div className="flex gap-4">
          <Link to="/">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-8 w-8"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </Link>
          <h2 className="font-bold text-lg mb-4"> MENU</h2>
        </div>
        <ul className="space-y-2">
          {tabs.map((tab) => (
            <li
              key={tab}
              onClick={() => setSelectedTab(tab)}
              className={`cursor-pointer p-2 rounded hover:bg-blue-200 ${
                selectedTab === tab ? "bg-blue-500 text-white" : ""
              }`}
            >
              {tabLabels[tab]}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex-1 p-6 bg-white">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-semibold">{selectedTab}</h1>
          
        </div>
        <div>{renderContent()}</div>
      </div>
    </div>
  );
};

export default TabCon;
