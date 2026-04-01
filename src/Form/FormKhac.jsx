import React, { useEffect, useState } from "react";
import Select from "react-select";
import useFormSubmit from "./useFormSubmit";
import { toast} from "react-toastify";

const FormKhac = ({ buttonLabel, user, activeButton, closeDialog }) => {
  const [nhapData, setNhapData] = useState(false);
  const [goiKhac, setGoiKhac] = useState(false);

  const [mahangOptions, setMahangOptions] = useState([]);
  const [tenloiOptions, setTenloiOptions] = useState([]);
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

  const handleSubmitKhac = async (e) => {
    e.preventDefault();

    const noiDungYeuCau = e.target.noi_dung_yeu_cau?.value?.trim();

    if(!noiDungYeuCau){
      toast.warning('Không được để trống nội dung !')
      return;
    }
    const postData = {
      may_duc: buttonLabel,
      nguoi_tao: user?.ma_nv || "",
      ho_ten_nguoi_tao: user?.ho_va_ten || "",
      bo_phan: user?.bo_phan || "",
      dien_thoai: user?.dien_thoai || "",
      tg_tao: getCurrentDatetime(),
      bpql_loi: activeButton || "",
      noi_dung_yeu_cau: e.target.noi_dung_yeu_cau.value || "",
    };
    
    

    try {
      const apiUrl = `https://apps.htmp.vn:444/api/resource/Cac yeu cau van de may duc`;
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(postData),
      });
      // const responseData = await response.json();
      // console.log("Response data:", responseData);

      if (response.ok) {
        toast.success("Tạo yêu cầu khác thành công!");
        // Gọi hàm từ cha để thực hiện các hành động cần thiết
        closeDialog();
      } else {
        toast.error("Tạo yêu cầu khác thất bại!");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Có lỗi xảy ra khi tạo yêu cầu khác.");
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

  const handleSelectLoi = (selectedOption) => {
    setSelectedLoi(selectedOption);
    if (selectedOption) {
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
    if (nhapData) {
      await handleSubmit(e); // Gửi dữ liệu checkbox cho API QL Goi Kho
    } else {
      await handleSubmitKhac(e); // Gửi dữ liệu lỗi cho API QL Loi
    }
  };

  const isSpecificErrorEditable =
    selectedLoi?.label?.trim()?.toLowerCase()?.startsWith("lỗi khác") ||
    selectedLoi?.label?.trim()?.toLowerCase()?.startsWith("setup");

  return (
    <div className="flex flex-col items-center p-4">
      <h1 className="text-center text-2xl font-bold mb-2">
        TẠO MỚI YÊU CẦU CHO {activeButton}
      </h1>
      <div className="bg-green-500 text-white text-2xl px-10 font-bold mb-4 py-1 rounded">
        {buttonLabel}
      </div>
      <form
        onSubmit={handleFormSubmit}
        className="w-full max-w-4xl bg-white rounded-lg shadow-md"
      >
        <div className="border border-black p-3 mb-4">
          <div className="flex items-center mb-4">
            <input
              type="checkbox"
              id="nhap-data"
              className="mr-2"
              checked={nhapData}
              onChange={() => handleCheckboxChange("nhapData")}
            />
            <label htmlFor="nhap-data">Nhập data dừng máy</label>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <Select
              value={selectedMa}
              onChange={setSelectedMa}
              placeholder="Mã hàng"
              options={mahangOptions}
              className="mt-1"
              isClearable={true}
              isDisabled={!nhapData}
            />

            <Select
              value={selectedLoi}
              onChange={handleSelectLoi}
              options={tenloiOptions}
              placeholder="Tên lỗi"
              className="mt-1"
              isClearable={true}
              isDisabled={!nhapData}
            />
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
            <label htmlFor="goi-khac">Gọi khác</label>
          </div>

          <div>
            <input
              name="noi_dung_yeu_cau"
              type="text"
              placeholder="Nội dung gọi (nếu có)"
              className="w-full border border-gray-300 p-2 rounded mb-4"
              disabled={!goiKhac}
            />
          </div>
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

export default FormKhac;
