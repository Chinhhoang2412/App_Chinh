import React, { useEffect, useState } from "react";
import Select from "react-select";
import useFormSubmit from "./useFormSubmit";
import { searchMaHang } from "../Utils/Search";

const FormDungMay = ({ buttonLabel, user, closeDialog }) => {
  const [mahangOptions, setMahangOptions] = useState([]);
  const [tenloiOptions, setTenloiOptions] = useState([]);
  const [suggestMa, setSuggestMa] = useState([]);
  const [showSuggestMa, setShowSuggestMa] = useState(false);

  const [selectedMa, setSelectedMa] = useState(null);
  const [selectedLoi, setSelectedLoi] = useState(null);
  const [errorDetails, setErrorDetails] = useState({
    ma_hang: "",
    ten_loi: "",
  });
  const [specificError, setSpecificError] = useState("");

  const { handleSubmit, isLoading } = useFormSubmit(
    buttonLabel,
    selectedMa,
    selectedLoi,
    errorDetails,
    specificError,
    user,
    closeDialog
  );
  let timeout = null;

  const handleSearchMa = (txt) => {
    clearTimeout(timeout);

    timeout = setTimeout(async () => {
      const result = await searchMaHang(txt);
      setSuggestMa(result);
      setShowSuggestMa(true);
    }, 300);
  };

  useEffect(() => {
    const fetchDataTenLoi = async () => {
      const apiUrl = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.getlisterror.getAllErrors`;
      const response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
      });
      const data = await response.json();
      const options = data.message.map((item) => ({
        value: item.ma_loi,
        label: item.ten_loi,
        errorCode: item.ma_loi,
        managingDepartment: item.bo_phan_ql_loi,
        chartName: item.ten_cho_bieu_do,
      }));
      setTenloiOptions(options);
    };

    fetchDataTenLoi();
  }, []);

  const handleSelectLoi = (selectedOption) => {
    setSelectedLoi(selectedOption);
    console.log("Selected Error:", selectedOption);

    if (selectedOption) {
      setErrorDetails({
        ...errorDetails,
        errorCode: selectedOption.errorCode,
        managingDepartment: selectedOption.managingDepartment,
        chartName: selectedOption.chartName,
      });
      if (
        !selectedOption.label.toLowerCase().startsWith("lỗi khác") &&
        !selectedOption.label.toLowerCase().startsWith("setup")
      ) {
        setSpecificError("");
      }
    } else {
      setErrorDetails({
        ...errorDetails,
        errorCode: "",
        managingDepartment: "",
        chartName: "",
      });
      setSpecificError("");
    }
  };

  const isSpecificErrorEditable =
    selectedLoi?.label?.trim()?.toLowerCase()?.startsWith("lỗi khác") ||
    selectedLoi?.label?.trim()?.toLowerCase()?.startsWith("setup");

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-center text-2xl font-bold mb-4">
        KHAI BÁO DATA DỪNG MÁY
      </h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex justify-center items-center mb-4">
          <div className="bg-green-500 text-white text-2xl px-10 font-bold py-1 rounded">
            {buttonLabel}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="relative">
            <input
              type="text"
              value={selectedMa?.value || ""}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedMa({ value: val, label: val });
                handleSearchMa(val);
              }}
              placeholder="Nhập mã hàng"
              className="mt-1 block w-full p-2 border border-gray-300 rounded"
            />

            {showSuggestMa && suggestMa.length > 0 && (
              <div className="absolute bg-white border w-full z-10 max-h-40 overflow-auto">
                {suggestMa.map((item, index) => (
                  <div
                    key={index}
                    className="p-2 hover:bg-gray-200 cursor-pointer"
                    onClick={() => {
                      setSelectedMa(item);
                      setShowSuggestMa(false);
                    }}
                  >
                    {item.label}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="relative">
            <Select
              value={selectedLoi}
              onChange={handleSelectLoi}
              options={tenloiOptions}
              className="mt-1"
              isClearable={true}
              placeholder="Chọn lỗi"
            />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <input
            type="text"
            value={errorDetails.errorCode}
            readOnly
            placeholder="Mã lỗi"
            className="mt-1 block w-full p-2 border border-gray-300 rounded"
          />
          <input
            type="text"
            value={errorDetails.managingDepartment}
            readOnly
            placeholder="Bộ phận quản lý lỗi"
            className="mt-1 block w-full p-2 border border-gray-300 rounded"
          />
          <input
            type="text"
            value={errorDetails.chartName}
            readOnly
            placeholder="Tên cho biểu đồ"
            className="mt-1 block w-full p-2 border border-gray-300 rounded"
          />
        </div>
        <div>
          <input
            type="text"
            value={specificError}
            onChange={(e) => setSpecificError(e.target.value)}
            placeholder="Cụ thể lỗi, chỉ nhập trong trường hợp là lỗi khác"
            className="mt-1 block w-full p-2 border border-gray-300 rounded"
            readOnly={!isSpecificErrorEditable}
          />
        </div>
        <div className="text-center">
          <button
            type="submit"
            className="px-4 py-2 bg-orange-500 text-white rounded"
            disabled={isLoading}
          >
            {isLoading ? "Đang gửi..." : "Thêm data"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default FormDungMay;
