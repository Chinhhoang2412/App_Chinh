import React, { useState } from "react";
import { Link } from "react-router-dom";
import May from "./PhanLoai/May";
import TenLoi from "./PhanLoai/TenLoi";
import BoPhan from "./PhanLoai/BoPhan";
import Kho from "./PhanLoai/Kho";
import Kho_SX from "./PhanLoai/Kho_SX";
import Lenh from "./PhanLoai/Lenh";

const getCurrentDate = () => {
  const today = new Date();
  return today.toISOString().split("T")[0];
};

const ThongKe = () => {
  const [startDate, setStartDate] = useState(getCurrentDate());
  const [endDate, setEndDate] = useState(getCurrentDate());
  const [topN, setTopN] = useState(5);

  return (
    <div className="bg-gray-100">
      <div className="bg-blue-600 p-4 flex items-center justify-between mb-4">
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
        <div className="flex items-center">
          {/* <img src="/logo.png" alt="Logo" className="h-12 mr-4" /> */}
          <span className="text-white text-3xl font-bold">THỐNG KÊ</span>
        </div>
        <div></div>
      </div>
      <div className="flex items-center justify-center space-x-4">
        <div className="font-bold">Bắt đầu</div>
        <input
          type="date"
          className="p-2"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />

        <div className="font-bold">Kết thúc</div>
        <input
          type="date"
          className="p-2"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />
        <div>
          <label className="font-bold">Hiển thị top: </label>
          <select
            value={topN}
            onChange={(e) => setTopN(Number(e.target.value))}
          >
            <option value={5}>Top 5</option>
            <option value={10}>Top 10</option>
            <option value={20}>Top 20</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 mx-2">
        <div className=" border">
          <May startDate={startDate} endDate={endDate} topN={topN} />
        </div>
        <div className=" border">
          <BoPhan startDate={startDate} endDate={endDate} topN={topN} />
        </div>

        <div className="border">
          <TenLoi startDate={startDate} endDate={endDate} topN={topN} />
        </div>
        <div className="border">
          <Lenh startDate={startDate} endDate={endDate}/>
        </div>
        <div className="border">
          <Kho/>
        </div>
        <div className="border">
          <Kho_SX/>
        </div>
      </div>
    </div>
  );
};

export default ThongKe;
