import React, { useState } from "react";
import TonVT from "./TonVT";
import Transaction from "./Transaction";
import MuaMoiVT from "./MuaMoiVT";
import ChuyenMa from "./ChuyenMa";

const TabVT = () => {
  const [activeTab, setActiveTab] = useState("ton");

  return (
    <div className="min-h-screen bg-gray-100 p-2">

      {/* Tabs */}
      <div className=" flex border border-black bg-white">
        <button
          onClick={() => setActiveTab("ton")}
          className={`flex-1 border-r border-black p-2 font-bold ${
            activeTab === "ton"
              ? "bg-green-400"
              : "bg-white hover:bg-gray-200"
          }`}
        >
          Tồn kho
        </button>

        <button
          onClick={() => setActiveTab("transaction")}
          className={`flex-1 p-2 font-bold ${
            activeTab === "transaction"
              ? "bg-green-400"
              : "bg-white hover:bg-gray-200"
          }`}
        >
          Biến động tồn kho
        </button>
        <button
          onClick={() => setActiveTab("transfer")}
          className={`flex-1 p-2 font-bold ${
            activeTab === "transfer"
              ? "bg-green-400"
              : "bg-white hover:bg-gray-200"
          }`}
        >
          Lịch sử chuyển mã
        </button>
        <button
          onClick={() => setActiveTab("add")}
          className={`flex-1 p-2 font-bold ${
            activeTab === "add"
              ? "bg-green-400"
              : "bg-white hover:bg-gray-200"
          }`}
        >
          Mua mới vật tư
        </button>
      </div>

      {/* Content */}
      <div className="mt-2 border border-black bg-white">
        {activeTab === "ton" && <TonVT />}
        {activeTab === "transaction" && <Transaction />}
        {activeTab === "transfer" && <ChuyenMa />}
        {activeTab === "add" && <MuaMoiVT />}
      </div>
    </div>
  );
};

export default TabVT;