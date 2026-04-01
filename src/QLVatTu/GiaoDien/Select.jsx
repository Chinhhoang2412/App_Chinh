import React, { useState } from "react";
import Code from "./Code";
import Location from "./Location";
import Kho from "./Kho";
import History from "./History";
import Follow from "./Follow";
import New from "./New/New";
import ListTransfer from "./TransferItem/ListTransfer";

const Select = () => {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="flex flex-col items-center bg-gradient-to-b from-green-100 to-blue-200 min-h-screen p-2">
      {/* Tabs header */}
      <div className="flex gap-8 mb-2">
        <button
          onClick={() => setActiveTab("overview")}
          className={`transition duration-300 transform px-6 py-3 font-semibold rounded-xl shadow-md focus:outline-none focus:ring-2 focus:ring-green-400 ${
            activeTab === "overview"
              ? "bg-blue-500 text-white scale-105"
              : "bg-white text-gray-700 hover:bg-blue-100"
          }`}
        >
          Tổng quan
        </button>
        <button
          onClick={() => setActiveTab("code")}
          className={`transition duration-300 transform px-6 py-3 font-semibold rounded-xl shadow-md focus:outline-none focus:ring-2 focus:ring-blue-400 ${
            activeTab === "code"
              ? "bg-blue-500 text-white scale-105"
              : "bg-white text-gray-700 hover:bg-blue-100"
          }`}
        >
          Quản lý theo mã vật tư
        </button>
        <button
          onClick={() => setActiveTab("location")}
          className={`transition duration-300 transform px-6 py-3 font-semibold rounded-xl shadow-md focus:outline-none focus:ring-2 focus:ring-blue-400 ${
            activeTab === "location"
              ? "bg-blue-500 text-white scale-105"
              : "bg-white text-gray-700 hover:bg-blue-100"
          }`}
        >
          Quản lý theo vị trí
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`transition duration-300 transform px-6 py-3 font-semibold rounded-xl shadow-md focus:outline-none focus:ring-2 focus:ring-blue-400 ${
            activeTab === "history"
              ? "bg-blue-500 text-white scale-105"
              : "bg-white text-gray-700 hover:bg-blue-100"
          }`}
        >
          Lịch sử
        </button>
        <button
          onClick={() => setActiveTab("follow")}
          className={`transition duration-300 transform px-6 py-3 font-semibold rounded-xl shadow-md focus:outline-none focus:ring-2 focus:ring-blue-400 ${
            activeTab === "follow"
              ? "bg-blue-500 text-white scale-105"
              : "bg-white text-gray-700 hover:bg-blue-100"
          }`}
        >
          Theo dõi khách hàng
        </button>
        <button
          onClick={() => setActiveTab("new")}
          className={`transition duration-300 transform px-6 py-3 font-semibold rounded-xl shadow-md focus:outline-none focus:ring-2 focus:ring-blue-400 ${
            activeTab === "new"
              ? "bg-blue-500 text-white scale-105"
              : "bg-white text-gray-700 hover:bg-blue-100"
          }`}
        >
          Mua mới vật tư
        </button>
        <button
          onClick={() => setActiveTab("transfer")}
          className={`transition duration-300 transform px-6 py-3 font-semibold rounded-xl shadow-md focus:outline-none focus:ring-2 focus:ring-blue-400 ${
            activeTab === "transfer"
              ? "bg-blue-500 text-white scale-105"
              : "bg-white text-gray-700 hover:bg-blue-100"
          }`}
        >
          Thay đổi mã
        </button>
      </div>

      {/* Render content based on activeTab */}
      <div className="w-full max-w-7xl bg-white rounded-xl shadow-lg p-2 transition-all duration-500 ease-in-out transform scale-100">
        {activeTab === "overview" && <Kho />}
        {activeTab === "code" && <Code />}
        {activeTab === "location" && <Location />}
        {activeTab === "history" && <History />}
        {activeTab === "follow" && <Follow />}
        {activeTab === "new" && <New />}
        {activeTab === "transfer" && <ListTransfer />}


      </div>
    </div>
  );
};

export default Select;
