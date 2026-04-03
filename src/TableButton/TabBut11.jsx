import React, { useContext } from "react";
import { DataContext } from "../ContextAPI/DataContext";
import { toast } from "react-toastify";

const TabBut11 = ({ checkboxState, config, onFormSelect, activeButton }) => {
  const { dataDM, khoData, khacData, dungMayData } = useContext(DataContext);

  const group1 = ["m14", "m12", "m11", "m10", "m9", "m8"];
  const group2 = ["m15", "m87", "m16", "m17", "m18", "m19", "m20"];
  const group3 = ["m38", "m37", "m36", "m35", "m34", "m33"];
  const group4 = ["m39", "m40", "m41", "m42", "m43"];
  const group5 = ["m60", "m59", "m58", "m57"];
  const group6 = ["m61", "m62", "m63", "m64"];
  const group7 = ["m80", "m79", "m78", "m77"];
  const group8 = ["m81", "m82", "m83", "m84"];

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
            /* GIỮ NGUYÊN: px-3 và rounded như code gốc.
               THÊM VÀO: 
               - w-max: Đảm bảo nút chỉ to vừa bằng chữ + padding (không bị kéo giãn).
               - max-w-full: Chặn không cho nút tràn ra khỏi ô grid khi màn hình nhỏ.
               - text-[10px] md:text-sm: Chữ tự nhỏ lại để nút co theo.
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
    /* overflow-x-auto là bảo hiểm cuối cùng để layout bậc thang không bao giờ bị vỡ */
    <div className="overflow-x-auto w-full">
      <div className="grid grid-cols-7 gap-2 py-1 bg-white">
        <div></div>
        {renderButtons(group1)}
      </div>

      <div className="grid grid-cols-7 gap-2 bg-white mt-3 py-1 ">
        {renderButtons(group2)}
      </div>
      <div className="grid grid-cols-7 gap-2 bg-white mt-3 py-1 ">
        <div></div>
        {renderButtons(group3)}
      </div>
      <div className="grid grid-cols-7 gap-2 text-white bg-white mt-3 py-1 ">
        <div></div>
        <div></div>
        {renderButtons(group4)}
      </div>
      <div className="grid grid-cols-7 gap-2 bg-white mt-3 py-1 ">
        <div></div>
        <div></div>
        <div></div>
        {renderButtons(group5)}
      </div>
      <div className="grid grid-cols-7 gap-2 bg-white mt-3 py-1 ">
        <div></div>
        <div></div>
        <div></div>
        {renderButtons(group6)}
      </div>
      <div className="grid grid-cols-7 gap-2 bg-white mt-3 py-1 ">
        <div></div>
        <div></div>
        <div></div>
        {renderButtons(group7)}
      </div>
      <div className="grid grid-cols-7 gap-2 bg-white mt-3 py-1 ">
        <div></div>
        <div></div>
        <div></div>
        {renderButtons(group8)}
      </div>
    </div>
  );
};

export default TabBut11;