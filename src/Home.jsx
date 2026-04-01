import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Tab11 from "./TableCheck/Tab11";
import Tab12 from "./TableCheck/Tab12";
import Tab21 from "./TableCheck/Tab21";
import Tab22 from "./TableCheck/Tab22";

const Home = () => {
  const initialState = () => {
    const savedState = localStorage.getItem("checkboxState");
    const defaultState = {
      T1_2: true,m14: true,m12: true,m11: true,m10: true,m9: true,m8: true,
      T1_3: true,m15: true,m87: true,m16: true,m17: true,m18: true,m19: true,m20: true,
      T1_6: true,m38: true,m37: true,m36: true,m35: true,m34: true,m33: true,
      T1_7: true,m39: true,m40: true,m41: true,m42: true,m43: true,
      T1_9: true,m60: true,m59: true,m58: true,m57: true,
      T1_11: true,m61: true,m62: true,m63: true,m64: true,
      T1_14: true,m80: true,m79: true,m78: true,m77: true,
      T1_15: true,m81: true,m82: true,m83: true,m84: true,

      T1_1: true,m7: true,m6: true,m5: true,m4: true,m3: true,m2: true,m1: true,
      T1_4: true,m21: true,m22: true,m23: true,m24: true,m25: true,m26: true,
      T1_5: true,m32: true,m31: true,m30: true,m29: true,m28: true,m27: true,
      T1_8: true,m44: true,m45: true,m46: true,m47: true,m48: true,m50: true,
      T1_10: true,m56: true,m55: true,m54: true,m52: true,m51: true,
      T1_12: true,m65: true,m66: true,m67: true,m68: true,m69: true,m70: true,
      T1_13: true,m76: true,m75: true,m74: true,m73: true,m72: true,m71: true,
      T1_16: true,m85: true,m86: true,

      T2_1: true,m201: true,m202: true,m203: true,m204: true,m205: true,m206: true,m207: true,m208: true,
      T2_3: true,m236: true,m235: true,m234: true,m233: true,m232: true,m231: true,m230: true,m229: true,
      T2_5: true,m237: true,m238: true,m239: true,m240: true,m241: true,m242: true,m243: true,
      T2_7: true,m270: true,m269: true,m268: true,m267: true,m266: true,m265: true,m264: true,m263: true,

      T2_2: true,m209: true,m210: true,m211: true,m212: true,m214: true,m215: true, m216: true,m217: true,m218: true,m219: true,
      T2_4: true,m228: true,m227: true,m226: true,m225: true,m224: true,m223: true,m222: true,m221: true,m220: true,
      T2_6: true,m244: true,m245: true,m246: true,m247: true,m248: true,m250: true,m251: true,m252: true,
      T2_8: true,m262: true,m261: true,m260: true,m259: true,m258: true,m257: true,m256: true,m255: true,m254: true,
    };
    return savedState
      ? { ...defaultState, ...JSON.parse(savedState) }
      : defaultState;
  };

  const [checkboxState, setCheckboxState] = useState(initialState);

  useEffect(() => {
    localStorage.setItem("checkboxState", JSON.stringify(checkboxState));
  }, [checkboxState]);

  const updateCheckboxState = (newState) => {
    setCheckboxState(newState);
  };

  const handleSelectAllChange = (e) => {
    const checked = e.target.checked;
    const newState = Object.keys(checkboxState).reduce((acc, key) => {
      acc[key] = checked;
      return acc;
    }, {});
    updateCheckboxState(newState);
  };

  const allChecked = Object.values(checkboxState).every((value) => value);

  return (
    <div>
      <div className="bg-green-300 ">
        <div className="bg-purple-600 flex items-center justify-between p-4">
          <button className="text-white">
            <Link to="/">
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
          <span className="text-white text-4xl font-bold">
            CHỌN CÁC MÁY ĐÚC CẦN QUẢN LÝ
          </span>
          <button className="bg-yellow-500 text-white py-2 px-4 rounded-md hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-opacity-50">
            <Link to="/calling-system" className="font-bold">
              Chuyển Quản lý máy
            </Link>
          </button>
        </div>
        <div className="flex justify-between items-center bg-white gap-2">
          <div className="flex bg-red-300 text-black h-12 border border-black rounded items-center w-1/4 ">
            <div className="bg-green-500 text-white h-6 rounded mx-4 ">
              <input
                type="checkbox"
                id="selectAll"
                checked={allChecked}
                onChange={handleSelectAllChange}
              />
              <span className="font-bold"> Chọn tất cả</span>
            </div>
            <div className="font-bold">Phòng QC đo</div>
          </div>
          <div className="bg-red-300 text-center text-black font-bold h-12 w-1/4 items-center flex border border-black justify-center rounded">
            <span>Phòng QC</span>
          </div>
          <div className=" text-center text-3xl font-bold text-green-400 h-12 w-1/4 items-center flex  justify-center rounded">
            TẦNG 1
          </div>
          <div className="bg-red-300 text-center text-black font-bold h-12 w-1/4 items-center flex border border-black justify-center rounded">
            Phòng Sản xuất
          </div>
        </div>
        {/* Table */}
        <div className="grid grid-cols-2 m-4">
          <Tab11
            checkboxState={checkboxState}
            updateCheckboxState={updateCheckboxState}
          />
          <Tab12
            checkboxState={checkboxState}
            updateCheckboxState={updateCheckboxState}
          />
        </div>

        <div className="bg-red-600 w-full h-6"></div>
        <div className="flex bg-white">
          <div className="bg-red-300 text-center text-black font-bold h-12 w-1/3 items-center flex justify-center border border-black rounded">
            VP tầng 3
          </div>
          <div className="text-center text-3xl font-bold text-green-400 h-12 w-1/3 items-center flex justify-center  rounded">
            TẦNG 2
          </div>
          <div className="bg-red-300 text-center text-black font-bold h-12 w-1/3 items-center flex justify-center border border-black rounded">
            Phòng Đào tạo
          </div>
        </div>
        <div className="flex flex-row gap-5 p-6 ">
          <Tab21
            checkboxState={checkboxState}
            updateCheckboxState={updateCheckboxState}
          />
          <Tab22
            checkboxState={checkboxState}
            updateCheckboxState={updateCheckboxState}
          />
        </div>
      </div>
    </div>
  );
};

export default Home;
