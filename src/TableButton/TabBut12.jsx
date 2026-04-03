import React, { useContext } from "react";
import { DataContext } from "../ContextAPI/DataContext";
import { toast } from "react-toastify";

const TabBut12 = ({
  checkboxState,
  config,
  onFormSelect,
  activeButton,
  onSelectMay,
}) => {
  const { dataDM, khoData, khacData, dungMayData } = useContext(DataContext);

  const group1 = ["m7", "m6", "m5", "m4", "m3", "m2", "m1"];
  const group2 = ["m21", "m22", "m23", "m24", "m25", "m26"];
  const group3 = ["m32", "m31", "m30", "m29", "m28", "m27"];
  const group4 = ["m44", "m45", "m46", "m47", "m48", "m50"];
  const group5 = ["m56", "m55", "m54", "m52", "m51"];
  const group6 = ["m65", "m66", "m67", "m68", "m69", "m70"];
  const group7 = ["m76", "m75", "m74", "m73", "m72", "m71"];
  const group8 = ["m85", "m86"];

  const checkStatus = (buttonLabel, data) => {
    return data.some(
      (item) => item.may_duc === buttonLabel && item.trang_thai === 0
    );
  };

  const checkKho = (buttonLabel, data) => {
    return data.some(
      (item) =>
        item.may_duc === buttonLabel && item.trang_thai === 0 && item.xoa === 0
    );
  };

  const dm = "bg-red-500 cursor-pointer";
  const kho = "bg-yellow-500 cursor-pointer";
  const khac = "bg-orange-500 cursor-pointer";

  const getButtonClass = (buttonLabel) => {
    if (activeButton === "DỪNG MÁY" || activeButton === "SPEC MÁY") {
      if (checkStatus(buttonLabel, dataDM)) return dm;
    } else if (activeButton === "PC_LOGISTICS") {
      const filteredDM = dungMayData.filter(
        (item) => item.bpql_loi.toUpperCase() === activeButton
      );
      if (checkStatus(buttonLabel, filteredDM)) return dm;

      if (checkKho(buttonLabel, khoData)) return kho;
    } else {
      const filteredDM = dungMayData.filter(
        (item) => item.bpql_loi.toUpperCase() === activeButton
      );
      if (checkStatus(buttonLabel, filteredDM)) return dm;

      const filteredKhac = khacData.filter(
        (item) => item.bpql_loi.toUpperCase() === activeButton
      );
      if (checkStatus(buttonLabel, filteredKhac)) return khac;
    }
    return "bg-blue-500 cursor-pointer";
  };

  const handleClick = (buttonLabel, buttonClass) => {
    if (
      buttonClass === "bg-red-500 cursor-pointer" &&
      activeButton !== "SPEC MÁY"
    ) {
      toast.error("Không thể tạo dữ liệu, hãy đợi sau khi máy sửa xong");
      return;
    } else if (
      buttonClass === "bg-red-500 cursor-pointer" &&
      activeButton === "SPEC MÁY"
    ) {
      onFormSelect(buttonLabel);
    } else if (
      buttonClass === kho ||
      buttonClass === khac ||
      buttonClass === "bg-blue-500 cursor-pointer"
    ) {
      onFormSelect(buttonLabel);
    }
  };

  const renderButtons = (group) => {
    return group.map((id) => {
      const button = config.find((button) => button.id === id);

      if (!button) return null;

      let buttonClass = "bg-gray-400 cursor-not-allowed";
      let disabled = true;
      if (checkboxState[id]) {
        if (button.hasPlan) {
          disabled = false;
          buttonClass = getButtonClass(button.label);
        }
      }
      return (
        <div key={id} className="button-container">
          <button
            /* GIỮ NGUYÊN: px-3 và rounded.
              THÊM VÀO: 
              - w-max: Giữ kích thước nút theo nội dung chữ (không bị giãn).
              - max-w-full: Ép nút co lại khi ô grid bị thu hẹp.
              - text-[10px] md:text-sm...: Chữ tự nhỏ lại khi màn hình hẹp.
            */
            className={`text-white px-3 rounded transition-opacity duration-300 w-max max-w-full text-[10px] sm:text-xs md:text-sm lg:text-base ${buttonClass}`}
            style={{ visibility: checkboxState[id] ? "visible" : "hidden" }}
            disabled={disabled}
            onClick={() => handleClick(button.label, buttonClass)}
          >
            {button.label}
          </button>
        </div>
      );
    });
  };

  return (
    <div className="ml-4 overflow-x-auto">
      <div className="grid grid-cols-7 gap-2 py-1 pl-1 bg-white">
        {renderButtons(group1)}
      </div>
      <div className="grid grid-cols-7 gap-2 py-1 pl-1 mt-3 bg-white">
        {renderButtons(group2)}
      </div>
      <div className="grid grid-cols-7 gap-2 py-1 pl-1 mt-3 bg-white">
        {renderButtons(group3)}
      </div>
      <div className="grid grid-cols-7 gap-2 py-1 pl-1 mt-3 bg-white">
        {renderButtons(group4)}
      </div>
      <div className="grid grid-cols-7 gap-2 py-1 pl-1 mt-3 bg-white">
        {renderButtons(group5)}
      </div>
      <div className="grid grid-cols-7 gap-2 py-1 pl-1 mt-3 bg-white">
        {renderButtons(group6)}
      </div>
      <div className="grid grid-cols-7 gap-2 py-1 pl-1 mt-3 bg-white">
        {renderButtons(group7)}
      </div>
      <div className="grid grid-cols-7 gap-2 py-1 pl-1 mt-3 bg-white">
        {renderButtons(group8)}
      </div>
    </div>
  );
};

export default TabBut12;