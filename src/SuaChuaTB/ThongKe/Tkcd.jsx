import React, { useState } from "react";
import Tgxl from "./Tgxl";
import TgdmGroup from "./TgdmGroup";
import { Link } from "react-router-dom";

const Tkcd = () => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [activeTab, setActiveTab] = useState("tgdm"); 

  return (
    <div>
      <div className="flex flex-row items-center justify-between gap-10">
        <Link to="/co-dien">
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
        <div className="bg-green-300 rounded-md p-2">
          Start:
          <input
            className="rounded-md"
            type="date"
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div className="bg-green-300 rounded-md p-2">
          End:
          <input
            className="rounded-md"
            type="date"
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        <button
          className={`px-4 py-2 ${
            activeTab === "tgdm" ? "bg-blue-500 text-white" : "bg-gray-200"
          } rounded-l`}
          onClick={() => setActiveTab("tgdm")}
        >
          Mã thiết bị
        </button>
        <button
          className={`px-4 py-2 ${
            activeTab === "tgxl" ? "bg-blue-500 text-white" : "bg-gray-200"
          } rounded-r`}
          onClick={() => setActiveTab("tgxl")}
        >
          Người xử lý
        </button>
        <span></span>
      </div>
      <div>
      {activeTab === "tgdm" && <TgdmGroup startDate={startDate} endDate={endDate} />}
      {activeTab === "tgxl" && <Tgxl startDate={startDate} endDate={endDate} />}
      </div>
    </div>
  );
};

export default Tkcd;
