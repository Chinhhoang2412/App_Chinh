import React, { useContext, useEffect, useState } from "react";
import TabBut11 from "../TableButton/TabBut11";
import TabBut12 from "../TableButton/TabBut12";
import TabBut21 from "../TableButton/TabBut21";
import TabBut22 from "../TableButton/TabBut22";
import { DataContext } from "../ContextAPI/DataContext";

const TableBut = ({activeButton, onFormSelect , onSelectMay}) => {
  const {keHoach,tang1Stats, tang2Stats} = useContext(DataContext)

  const loadInitialState = () => {
    const savedState = localStorage.getItem("checkboxState");
    return savedState ? JSON.parse(savedState) : {};
  };
  
  const [checkboxState, setCheckboxState] = useState(loadInitialState);

  useEffect(() => {
    localStorage.setItem("checkboxState", JSON.stringify(checkboxState));
  }, [checkboxState]);

  return (
    <div className="w-2/3 bg-lime-200">
      <div className="flex justify-between items-center bg-white gap-1">
        <div className="flex justify-center bg-red-300 text-black font-bold h-8 border border-black rounded items-center w-1/4 ">
          <div>Phòng QC đo</div>
        </div>
        <div className="bg-red-300 text-center text-black h-8 w-1/4 font-bold items-center flex border border-black justify-center rounded">
          <span>Phòng QC</span>
        </div>
<div className=" text-center text-sm sm:text-base md:text-xl lg:text-2xl font-bold text-green-400 h-8 w-1/4 items-center flex justify-center rounded">
  TẦNG 1 ({tang1Stats.running}/{tang1Stats.total})
</div>
        <div className="bg-red-300 text-center text-black h-8 w-1/4 font-bold items-center flex border border-black justify-center rounded">
          Phòng Sản xuất
        </div>
      </div>
      {/* Table */}
      <div className="grid grid-cols-2 m-2">
        <TabBut11
          checkboxState={checkboxState}
          config={keHoach?.TabBut11||[]}
          activeButton={activeButton}
          onFormSelect={onFormSelect}
          onSelectMay={onSelectMay}
        />
        
        <TabBut12
          checkboxState={checkboxState}
          config={keHoach?.TabBut12||[]}
          activeButton={activeButton}
          onFormSelect={onFormSelect}
          onSelectMay={onSelectMay}
        />
      </div>

      <div className="bg-red-600 w-full h-6"></div>
      <div className="flex bg-white">
        <div className="bg-red-300 text-center text-black font-bold h-8 w-1/3 items-center flex justify-center border border-black rounded">
          VP tầng 3
        </div>
<div className="text-center text-sm sm:text-base md:text-xl lg:text-2xl font-bold text-green-400 h-8 w-1/3 items-center flex justify-center rounded">
  TẦNG 2 ({tang2Stats.running}/{tang2Stats.total})
</div>
        <div className="bg-red-300 text-center text-black font-bold h-8 w-1/3 items-center flex justify-center border border-black rounded">
          Phòng Đào tạo
        </div>
      </div>
      <div className="flex flex-row gap-5 m-2 ">
        <TabBut21
          checkboxState={checkboxState}
          config={keHoach?.TabBut21 ||[]}
          activeButton={activeButton}
          onFormSelect={onFormSelect}
          onSelectMay={onSelectMay}
        />
        <TabBut22
          checkboxState={checkboxState}
          config={keHoach?.TabBut22 ||[]}
          activeButton={activeButton}
          onFormSelect={onFormSelect}
          onSelectMay={onSelectMay}
        />
      </div>
    </div>
  );
};

export default TableBut;
