import React, { useState } from "react";
import moment from "moment";
import PLDungMay from "./PhanLoai/PLDungMay";
import PLGoiKho from "./PhanLoai/PLGoiKho";
import PLGoiKhac from "./PhanLoai/PLGoiKhac";
import { Link } from "react-router-dom";

const History = () => {
  const [activeTab, setActiveTab] = useState("dungMay");
  const [startDate, setStartDate] = useState(
    moment().subtract(1, "days").format("YYYY-MM-DD")
  );
  const [endDate, setEndDate] = useState();
  const [machineName, setMachineName] = useState("");
  const [maHang, setMaHang] = useState("");
  const [bp, setBp] = useState("");

  const handleStartDateChange = (e) => setStartDate(e.target.value);
  const handleEndDateChange = (e) => setEndDate(e.target.value);
  const handleMachineNameChange = (e) => setMachineName(e.target.value);
  const handleMaHangChange = (e) => setMaHang(e.target.value);
  const handleBpChange = (e) => setBp(e.target.value.toUpperCase());

  const renderContent = () => {
    switch (activeTab) {
      case "dungMay":
        return (
          <PLDungMay
            startDate={startDate}
            endDate={endDate}
            machineName={machineName}
            maHang={maHang}
            boPhan={bp}
          />
        );
      case "goiKho":
        return (
          <PLGoiKho
            startDate={startDate}
            endDate={endDate}
            machineName={machineName}
            maHang={maHang}
          />
        );
      case "goiKhac":
        return (
          <PLGoiKhac
            startDate={startDate}
            endDate={endDate}
            machineName={machineName}
            maHang={maHang}
            boPhan={bp}

          />
        );
      default:
        return (
          <PLDungMay
            startDate={startDate}
            endDate={endDate}
            machineName={machineName}
            maHang={maHang}
            boPhan={bp}

          />
        );
    }
  };

  const renderFilters = () => {
    if (activeTab === "dungMay" || activeTab === "goiKhac") {
      return (
        <>
        <div className="filters grid grid-cols-2 gap-4 mx-10 mb-2 ">
          <label className="p-2 bg-orange-200 font-bold flex gap-2 justify-center mx-14  rounded-xl">
            <div>Ngày bắt đầu:</div>
            <input
              type="date"
              className="border border-black"
              value={startDate}
              onChange={handleStartDateChange}
            />
          </label>
          <label className="p-2 bg-orange-200 font-bold flex gap-2 justify-center mx-14  rounded-xl">
            <div>Ngày kết thúc:</div>
            <input
              type="date"
              className="border border-black"
              value={endDate}
              onChange={handleEndDateChange}
            />
          </label>
        </div>
        <div className="grid grid-cols-3 gap-4 mx-10 ">

          <label className="p-2 bg-orange-200 font-bold flex gap-2 justify-center mx-14  rounded-xl">
            <div>Tên máy:</div>
            <input
              type="text"
              className="border border-black"
              value={machineName}
              onChange={handleMachineNameChange}
            />
          </label>
          <label className="p-2 bg-orange-200 font-bold flex gap-2 justify-center mx-14  rounded-xl">
            <div>Mã hàng:</div>
            <input
              type="text"
              className="border border-black"
              value={maHang}
              onChange={handleMaHangChange}
            />
          </label>
          <label className="p-2 bg-orange-200 font-bold flex gap-2 justify-center mx-14  rounded-xl">
            <div>Bộ phận:</div>
            <input
              type="text"
              className="border border-black"
              value={bp}
              onChange={handleBpChange}
            />
          </label>
        </div>
        </>
      );
    } else if (activeTab === "goiKho") {
      return (
        <div className="filters grid grid-cols-3 gap-3">
          <label className="p-2 bg-orange-200 font-bold flex gap-2 justify-center mx-6 rounded-xl">
            <div>Ngày Bắt Đầu:</div>
            <input
              type="datetime-local"
              value={startDate}
              onChange={handleStartDateChange}
            />
          </label>
          <label className="p-2 bg-orange-200 font-bold flex gap-2 justify-center mx-6 rounded-xl">
            <div>Ngày Kết Thúc:</div>
            <input
              type="datetime-local"
              value={endDate}
              onChange={handleEndDateChange}
            />
          </label>
          <label className="p-2 bg-orange-200 font-bold flex gap-2 justify-center mx-6 rounded-xl">
            <div>Tên Máy:</div>
            <input
              type="text"
              value={machineName}
              onChange={handleMachineNameChange}
            />
          </label>
        </div>
        
      );
    }
  };

  return (
    <div>
      <div className="bg-purple-600 flex items-center mb-2 justify-between p-2">
        <button className="text-white">
          <Link to="/calling-system">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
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
        </button>
        <span className="text-white text-4xl font-bold">LỊCH SỬ</span>
        <span></span>
      </div>
      <div className="tabs grid grid-cols-3 mb-2 gap-10 mx-10">
        <button
          onClick={() => setActiveTab("dungMay")}
          className={`tab-button ${
            activeTab === "dungMay" ? "bg-red-500" : "bg-blue-500"
          }  rounded-lg py-2 text-white font-bold`}
        >
          DỪNG MÁY
        </button>
        <button
          onClick={() => setActiveTab("goiKho")}
          className={`tab-button ${
            activeTab === "goiKho" ? "bg-red-500" : "bg-blue-500"
          }  rounded-lg py-2 text-white font-bold`}
        >
          GỌI KHO
        </button>
        <button
          onClick={() => setActiveTab("goiKhac")}
          className={`tab-button ${
            activeTab === "goiKhac" ? "bg-red-500" : "bg-blue-500"
          }  rounded-lg py-2 text-white font-bold`}
        >
          GỌI KHÁC
        </button>
      </div>

      {renderFilters()}

      <div className="tab-content">{renderContent()}</div>
    </div>
  );
};

export default History;
