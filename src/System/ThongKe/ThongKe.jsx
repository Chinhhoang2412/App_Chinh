import React, { useState } from "react";
import May from "./PhanLoai/May";
import TenLoi from "./PhanLoai/TenLoi";
import BoPhan from "./PhanLoai/BoPhan";
import Kho from "./PhanLoai/Kho";
import Kho_SX from "./PhanLoai/Kho_SX";
import Lenh from "./PhanLoai/Lenh";

/* ===== UTIL ===== */
const getCurrentDate = () =>
  new Date().toISOString().split("T")[0];

/* ===== CONFIG ===== */
const COMPONENTS = [
  { Comp: May },
  { Comp: BoPhan },
  { Comp: TenLoi },
  { Comp: Lenh, noTop: true },
  { Comp: Kho, noFilter: true },
  { Comp: Kho_SX, noFilter: true },
];

const ThongKe = () => {
  const [filters, setFilters] = useState({
    startDate: getCurrentDate(),
    endDate: getCurrentDate(),
    topN: 5,
  });

  const { startDate, endDate, topN } = filters;

  const update = (key, value) =>
    setFilters((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="bg-gray-100 p-4">
      {/* FILTER */}
      <div className="flex flex-wrap items-center justify-center gap-4 mb-4">
        <b>Bắt đầu</b>
        <input
          type="date"
          value={startDate}
          onChange={(e) => update("startDate", e.target.value)}
          className="p-2 border rounded"
        />

        <b>Kết thúc</b>
        <input
          type="date"
          value={endDate}
          onChange={(e) => update("endDate", e.target.value)}
          className="p-2 border rounded"
        />

        <div>
          <b>Top:</b>
          <select
            value={topN}
            onChange={(e) => update("topN", Number(e.target.value))}
            className="ml-2 p-2 border rounded"
          >
            {[5, 10, 20].map((n) => (
              <option key={n} value={n}>
                Top {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {COMPONENTS.map(({ Comp, noTop, noFilter }, index) => (
          <div
            key={index}
            className="bg-white border rounded-md shadow-sm p-2"
          >
            <Comp
              {...(!noFilter && { startDate, endDate })}
              {...(!noTop && { topN })}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ThongKe;