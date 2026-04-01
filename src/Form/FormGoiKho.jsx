import React, { useEffect, useMemo, useRef, useState } from "react";
import useFormSubmit from "./useFormSubmit";
import { toast } from "react-toastify";
import dataThung from "./DataThung";
import dataNhua from "./DataNhua";
import Select from "react-select";

const FormGoiKho = ({ buttonLabel, activeButton, user, closeDialog,data }) => {
  const [mahangOptions, setMahangOptions] = useState([]);
  const [tenloiOptions, setTenloiOptions] = useState([]);

  const [selectedMa, setSelectedMa] = useState(null);
  const [selectedLoi, setSelectedLoi] = useState(null);

  const [selectedMathung, setSelectedMathung] = useState(null);
  const [selectedManhua, setSelectedManhua] = useState(null);

  const [errorDetails, setErrorDetails] = useState("");
  const [specificError, setSpecificError] = useState("");
  const [nhapData, setNhapData] = useState(false);
  const [goiKhac, setGoiKhac] = useState(false);
  const mathungInputRef = useRef(null);
  const manhuaInputRef = useRef(null);

  const [checkboxValues, setCheckboxValues] = useState({
    hang_day: false,
    goi_thung: false,
    goi_nhua: false,
    gate_day: false,
    may_loi_cap_nhua: false,
  });


  const mathungOptions = useMemo(() => {
  return dataThung.map((data) => ({
    label: data.mavt,
    value: data.mavt,
  }));
}, [dataThung]);

const manhuaOptions = useMemo(() => {
  return dataNhua.map((data) => ({
    label: data,
    value: data,
  }));
}, [dataNhua]);

   useEffect(() => {
  if (data && data.loai_thung && checkboxValues.goi_thung && dataThung.length > 0) {
    const matched = dataThung.find(item => item.mavt === data.loai_thung);
    if (matched) {
      setSelectedMathung({ label: matched.mavt, value: matched.mavt });
    }
  }

  if (data && data.ma_nhua && checkboxValues.goi_nhua && dataNhua.length > 0) {
    const matched = dataNhua.find(item => item === data.ma_nhua);
    if (matched) {
      setSelectedManhua({ label: matched, value: matched });
    }
  }
}, [data, checkboxValues.goi_thung, checkboxValues.goi_nhua, dataThung, dataNhua]);

  const getCurrentDatetime = () => {
    const currentDatetime = new Date();
    const year = currentDatetime.getFullYear();
    const month = String(currentDatetime.getMonth() + 1).padStart(2, "0");
    const day = String(currentDatetime.getDate()).padStart(2, "0");
    const hours = String(currentDatetime.getHours()).padStart(2, "0");
    const minutes = String(currentDatetime.getMinutes()).padStart(2, "0");
    const seconds = String(currentDatetime.getSeconds()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  const { handleSubmit, isLoading } = useFormSubmit(
    buttonLabel,
    selectedMa,
    selectedLoi,
    errorDetails,
    specificError,
    user,
    closeDialog
  );

  const handleCheckboxValuesChange = (e) => {
    const { name, checked } = e.target;

    setCheckboxValues((prevState) => {
      const updatedValues = { ...prevState, [name]: checked };

      const shouldSelectGoiKhac =
        updatedValues.hang_day ||
        updatedValues.goi_thung ||
        updatedValues.goi_nhua ||
        updatedValues.gate_day ||
        updatedValues.may_loi_cap_nhua;

      // Update goiKhac accordingly
      if (shouldSelectGoiKhac) {
        // Clear selectedMa and selectedLoi when any checkbox is checked
        setSelectedMa(null);
        setSelectedLoi(null);
        setErrorDetails({
          errorCode: "",
          managingDepartment: "",
          chartName: "",
        });
        setSpecificError("");
        setGoiKhac(true);
        setNhapData(false);
      }

      if (name === "goi_thung" && checked) {
        setTimeout(() => {
          mathungInputRef.current?.focus(); // Focus on the input
        }, 0); // Wait for DOM updates before focusing
      }

      if (name === "goi_nhua" && checked) {
        setTimeout(() => {
          manhuaInputRef.current?.focus(); // Focus on the input
        }, 0); // Wait for DOM updates before focusing
      }

      return updatedValues;
    });
  };

  const convertedCheckboxValues = {
    hang_day: checkboxValues.hang_day ? 1 : 0,
    goi_thung: checkboxValues.goi_thung ? 1 : 0,
    goi_nhua: checkboxValues.goi_nhua ? 1 : 0,
    gate_day: checkboxValues.gate_day ? 1 : 0,
    may_loi_cap_nhua: checkboxValues.may_loi_cap_nhua ? 1 : 0,
  };

  const handleSubmitGoiKho = async (e) => {
    e.preventDefault();
    const postData = {
      may_duc: buttonLabel,
      nguoi_tao: user?.ma_nv || "",
      ho_ten_nguoi_tao: user?.ho_va_ten || "",
      bo_phan: user?.bo_phan || "",
      dien_thoai: user?.dien_thoai || "",
      tg_tao: getCurrentDatetime(),
      ma_thung: selectedMathung?.value || "",
      // so_luong_thung: e.target.so_luong_thung?.value || "",
      ma_nhua: selectedManhua?.value || "",
      // so_luong_nhua: e.target.so_luong_nhua?.value || "",
      ...convertedCheckboxValues,
    };
    console.log('postData',postData)

    try {
      const response = await fetch(
        "https://apps.htmp.vn:444/api/resource/QL%20Goi%20Kho",
        {
          method: "POST",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(postData),
        }
      );
      const result = await response.json();
      if (response.ok) {
        toast.success("Tạo yêu cầu gọi kho thành công!");
        closeDialog();
      } else {
        toast.error("Tạo yêu cầu gọi kho thất bại!");
        console.log('Lỗi',result)
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Có lỗi xảy ra khi gọi kho.");
    }
  };

  useEffect(() => {
    const fetchDataMahang = async () => {
      const apiUrl = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.getlisterror.getAllMa`;

      const response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
      });
      const data = await response.json();
      //   console.log('data',data)
      const options = data.message.map((item) => ({
        label: item.ma_hang,
        ten_hang: item.ten_hang,
      }));
      setMahangOptions(options);
    };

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
      const options = data.message
        .filter((item) => item.bo_phan_ql_loi.includes(activeButton))
        .map((item) => ({
          value: item.ma_loi,
          label: item.ten_loi,
          errorCode: item.ma_loi,
          managingDepartment: item.bo_phan_ql_loi,
          chartName: item.ten_cho_bieu_do,
        }));
      setTenloiOptions(options);
    };
    fetchDataMahang();
    fetchDataTenLoi();
  }, []);

  

  const handleSelectMa = (selectedOption) => {
    setSelectedMa(selectedOption);
    if (selectedOption) {
      // Clear all checkboxes and set nhapData
      setCheckboxValues({
        hang_day: false,
        goi_thung: false,
        goi_nhua: false,
        gate_day: false,
        may_loi_cap_nhua: false,
      });
      setNhapData(true);
      setGoiKhac(false); // Disable goiKhac
    }
  };

  const handleSelectLoi = (selectedOption) => {
    setSelectedLoi(selectedOption);
    if (selectedOption) {
      setCheckboxValues({
        hang_day: false,
        goi_thung: false,
        goi_nhua: false,
        gate_day: false,
        may_loi_cap_nhua: false,
      });
      setNhapData(true);
      setGoiKhac(false);

      setErrorDetails({
        ...errorDetails,
        errorCode: selectedOption.errorCode,
        managingDepartment: selectedOption.managingDepartment,
        chartName: selectedOption.chartName,
      });
      if (!selectedOption.label.startsWith("lỗi khác")) {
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

  const handleCheckboxChange = (type) => {
    if (type === "nhapData") {
      setNhapData(!nhapData);
      if (!nhapData) {
        setGoiKhac(false);
      }
    } else if (type === "goiKhac") {
      setGoiKhac(!goiKhac);
      if (!goiKhac) {
        setNhapData(false);
      }
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (Object.values(checkboxValues).some((val) => val === true)) {
      handleSubmitGoiKho(e); // Gửi dữ liệu checkbox cho API QL Goi Kho
    } else {
      handleSubmit(e); // Gửi dữ liệu lỗi cho API QL Loi
    }
  };

  const handleMathungInputChange = (inputValue, { action }) => {
    // Nếu người dùng nhập tay hoặc dán văn bản
    if (action === "input-change" || action === "set-value") {
      // Cắt chuỗi theo dấu `;` và lấy phần tử đầu tiên
      const trimmedInput = inputValue.split(";")[0].trim();
  
      // Tìm lựa chọn phù hợp từ `mathungOptions`
      const matchedOption = mathungOptions.find(
        (option) => option.label.toLowerCase() === trimmedInput.toLowerCase()
      );
  
      if (matchedOption) {
        // Nếu tìm thấy lựa chọn phù hợp, tự động chọn giá trị đó
        setSelectedMathung(matchedOption);
      } else {
        // Nếu không có lựa chọn phù hợp, đặt giá trị là null
        setSelectedMathung(null);
      }
    }
  };

  const isSpecificErrorEditable = selectedLoi?.label.startsWith("Lỗi khác");

  return (
    <div className="flex flex-col items-center ">
      <h1 className="text-xl font-bold mb-2">
        TẠO MỚI YÊU CẦU/VẤN ĐỀ CHO BỘ PHẬN KHO
      </h1>
      <div className="flex justify-center items-center mb-4">
        <div className="bg-green-500 text-white text-2xl px-4 py-2 rounded">
          {buttonLabel}
        </div>
      </div>
      <form
        onSubmit={handleFormSubmit}
        className="w-full max-w-4xl bg-white rounded-lg shadow-md"
      >
        <div className="border border-black mb-2 p-3">
          <div className="flex items-center mb-2">
            <input
              type="checkbox"
              id="nhap-data"
              className="mr-2"
              checked={nhapData}
              onChange={() => handleCheckboxChange("nhapData")}
            />
            <label className="font-bold text-lg">Nhập data dừng máy</label>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 mb-1">Mã hàng</label>
              <Select
                value={selectedMa}
                onChange={handleSelectMa}
                options={mahangOptions}
                className="mt-1"
                isClearable={true}
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-1">Tên lỗi</label>
              <Select
                value={selectedLoi}
                onChange={handleSelectLoi}
                options={tenloiOptions}
                className="mt-1"
                isClearable={true}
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
        </div>
        <div className="border border-black p-3 mb-4">
          <div className="flex items-center mb-4">
            <input
              type="checkbox"
              id="goi-khac"
              className="mr-2"
              checked={goiKhac}
              onChange={() => handleCheckboxChange("goiKhac")}
            />
            <label className="font-bold text-lg">Gọi khác</label>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                className="mr-2"
                name="hang_day"
                checked={checkboxValues.hang_day}
                onChange={handleCheckboxValuesChange}
              />
              Hàng đầy
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                className="mr-2"
                name="goi_thung"
                checked={checkboxValues.goi_thung}
                onChange={handleCheckboxValuesChange}
              />
              Gọi thùng
            </label>

            <label className="flex items-center">
              <input
                type="checkbox"
                className="mr-2"
                name="gate_day"
                checked={checkboxValues.gate_day}
                onChange={handleCheckboxValuesChange}
              />
              Gate đầy
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                className="mr-2"
                name="goi_nhua"
                checked={checkboxValues.goi_nhua}
                onChange={handleCheckboxValuesChange}
              />
              Gọi nhựa
            </label>

            <label className="flex items-center">
              <input
                type="checkbox"
                className="mr-2"
                name="may_loi_cap_nhua"
                checked={checkboxValues.may_loi_cap_nhua}
                onChange={handleCheckboxValuesChange}
              />
              Máy lỗi liên quan cấp nhựa
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-4">
            {checkboxValues.goi_thung && (
              <>
                <Select
                  value={selectedMathung}
                  onChange={setSelectedMathung}
                  onInputChange={handleMathungInputChange}
                  ref={mathungInputRef}
                  options={mathungOptions}
                  className=" border border-black rounded-md"
                  isClearable={true}
                  placeholder="Mã thùng"
                />
              </>
            )}

            {checkboxValues.goi_nhua && (
              <>
                <Select
                  value={selectedManhua}
                  onChange={setSelectedManhua}
                  options={manhuaOptions}
                  className=" border border-black rounded-md"
                  isClearable={true}
                  placeholder="Mã nhựa"
                />
              </>
            )}
          </div>
        </div>
        <button
          type="submit"
          className="w-full bg-orange-500 text-white p-2 rounded hover:bg-orange-600"
          disabled={isLoading}
        >
          {isLoading ? "Đang gửi..." : "Thêm data"}
        </button>
      </form>
    </div>
  );
};

export default FormGoiKho;
