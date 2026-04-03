import React, { useContext } from 'react';
import { DataContext } from '../ContextAPI/DataContext';
import { toast } from 'react-toastify';

const TabBut21 = ({ checkboxState, config, onFormSelect, activeButton, onSelectMay }) => {
  const { dataDM, khoData, khacData, dungMayData } = useContext(DataContext);

  const group1 = ["m201", "m202", "m203", "m204", "m205", "m206", "m207", "m208"];
  const group2 = ["m236", "m235", "m234", "m233", "m232", "m231", "m230", "m229"];
  const group3 = ["m237", "m238", "m239", "m240", "m241", "m242", "m243"];
  const group4 = ["m270", "m269", "m268", "m267", "m266", "m265", "m264", "m263"];

  const checkStatus = (buttonLabel, data) => {
    return data.some((item) => item.may_duc === buttonLabel && item.trang_thai === 0);
  };

  const checkKho = (buttonLabel, data) => {
    return data.some(
      (item) => item.may_duc === buttonLabel && item.trang_thai === 0 && item.xoa === 0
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
    if (buttonClass === "bg-red-500 cursor-pointer" && activeButton !== "SPEC MÁY") {
      toast.error("Không thể tạo dữ liệu, hãy đợi sau khi máy sửa xong");
      return;
    }
    onFormSelect(buttonLabel);
  };

  const getPaddingClass = (label) => {
    const length = label.length;
    if (length <= 2) return "px-[1px] sm:px-1 md:px-3";
    return "px-0 sm:px-[2px] md:px-2";
  };

  const renderButtons = (group) => {
    return group.map((id) => {
      const button = config.find((button) => button.id === id);
      if (!button) return null;

      let buttonClass = 'bg-gray-400 cursor-not-allowed';
      let disabled = true;

      if (checkboxState[id]) {
        if (button.hasPlan) {
          disabled = false;
          buttonClass = getButtonClass(button.label);
        }
      }

      const paddingClass = getPaddingClass(button.label);

      return (
        <div key={id} className="button-container flex justify-center min-w-0">
          <button
            className={`
              text-white rounded transition-opacity duration-300
              w-full min-w-0 flex items-center justify-center overflow-hidden
              text-[clamp(7px,1.8vw,16px)] sm:text-[clamp(8px,2vw,16px)] md:text-sm lg:text-base
              leading-none tracking-[-0.08em] py-0 whitespace-nowrap
              ${buttonClass} ${paddingClass}
            `}
            style={{ visibility: checkboxState[id] ? "visible" : "hidden" }}
            disabled={disabled}
            onClick={() => handleClick(button.label, buttonClass)}
            title={button.label}
          >
            {button.label}
          </button>
        </div>
      );
    });
  };

  return (
    <div className="w-full lg:w-1/2 p-1">
      <div className="grid grid-cols-8 gap-0.5 sm:gap-1 md:gap-2 p-1 pl-0 md:pl-2 bg-white min-w-0">
        {renderButtons(group1)}
      </div>

      <div className="grid grid-cols-8 gap-0.5 sm:gap-1 md:gap-2 p-1 mt-3 pl-0 md:pl-2 bg-white min-w-0">
        {renderButtons(group2)}
      </div>

      <div className="grid grid-cols-7 gap-0.5 sm:gap-1 md:gap-2 p-1 mt-3 pl-0 md:pl-2 bg-white min-w-0">
        {renderButtons(group3)}
      </div>

      <div className="grid grid-cols-8 gap-0.5 sm:gap-1 md:gap-2 p-1 mt-3 pl-0 md:pl-2 bg-white min-w-0">
        {renderButtons(group4)}
      </div>
    </div>
  );
};

export default TabBut21;