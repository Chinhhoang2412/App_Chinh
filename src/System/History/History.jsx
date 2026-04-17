import React, { useState } from "react";
import dayjs from "dayjs";
import { DatePicker, Input, Tabs } from "antd";
import PLDungMay from "./PhanLoai/PLDungMay";
import PLGoiKho from "./PhanLoai/PLGoiKho";
import PLGoiKhac from "./PhanLoai/PLGoiKhac";

const History = () => {
  const [activeTab, setActiveTab] = useState("dungMay");

  const [filters, setFilters] = useState({
    startDate: dayjs().subtract(1, "day"),
    endDate: null,
    machineName: "",
    maHang: "",
    bp: "",
  });

  // ================= HANDLE =================
  const handleChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: key === "bp" ? value.toUpperCase() : value,
    }));
  };

  // ================= CONFIG =================
  const tabConfig = {
    dungMay: {
      label: "DỪNG MÁY",
      component: PLDungMay,
      extraProps: { boPhan: filters.bp },
      showBP: true,
    },
    goiKho: {
      label: "GỌI KHO",
      component: PLGoiKho,
      extraProps: {},
      showBP: false,
      isDateTime: true,
    },
    goiKhac: {
      label: "GỌI KHÁC",
      component: PLGoiKhac,
      extraProps: { boPhan: filters.bp },
      showBP: true,
    },
  };

  // ================= FILTER UI =================
  const renderFilters = () => {
    const { showBP, isDateTime } = tabConfig[activeTab];

    return (
      <div className="mb-4 flex flex-wrap items-end gap-4">
        {/* Ngày bắt đầu */}
        <div className="flex flex-col min-w-[180px]">
          <label className="text-sm font-semibold mb-1">Ngày bắt đầu</label>
          <DatePicker
            value={filters.startDate}
            onChange={(date) => handleChange("startDate", date)}
            showTime={isDateTime}
          />
        </div>

        {/* Ngày kết thúc */}
        <div className="flex flex-col min-w-[180px]">
          <label className="text-sm font-semibold mb-1">Ngày kết thúc</label>
          <DatePicker
            value={filters.endDate}
            onChange={(date) => handleChange("endDate", date)}
            showTime={isDateTime}
          />
        </div>

        {/* Tên máy */}
        <div className="flex flex-col min-w-[180px]">
          <label className="text-sm font-semibold mb-1">Tên máy</label>
          <Input
            value={filters.machineName}
            onChange={(e) => handleChange("machineName", e.target.value)}
          />
        </div>

        {/* Mã hàng */}
        <div className="flex flex-col min-w-[180px]">
          <label className="text-sm font-semibold mb-1">Mã hàng</label>
          <Input
            value={filters.maHang}
            onChange={(e) => handleChange("maHang", e.target.value)}
          />
        </div>

        {/* Bộ phận */}
        {showBP && (
          <div className="flex flex-col min-w-[180px]">
            <label className="text-sm font-semibold mb-1">Bộ phận</label>
            <Input
              value={filters.bp}
              onChange={(e) => handleChange("bp", e.target.value)}
            />
          </div>
        )}
      </div>
    );
  };

  // ================= RENDER TAB ITEMS =================
  const items = Object.keys(tabConfig).map((key) => {
    const config = tabConfig[key];
    const Component = config.component;

    return {
      key,
      label: config.label,
      children: (
        <>
          {activeTab === key && renderFilters()}
          <Component
            startDate={filters.startDate?.format("YYYY-MM-DD HH:mm:ss")}
            endDate={filters.endDate?.format("YYYY-MM-DD HH:mm:ss")}
            machineName={filters.machineName}
            maHang={filters.maHang}
            {...config.extraProps}
          />
        </>
      ),
    };
  });

  return (
    <div className="mx-10">
      <Tabs activeKey={activeTab} onChange={setActiveTab} items={items} />
    </div>
  );
};

export default History;
