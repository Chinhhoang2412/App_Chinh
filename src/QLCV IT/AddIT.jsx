import React, { useState } from "react";
import Select from "react-select";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { BPPS, ListNV } from "./DataIT";

const API_URL = "https://apps.htmp.vn:444/api/resource/Quan ly cong viec IT";
const API_TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

const AddIT = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    ngay: "",
    ho_ten: "",
    loai_loi: "",
    hien_trang: "",
    bien_phap: "",
    bp_can_ho_tro: null,
    tg_bd: "",
    tg_kt: "",
    tg_xl: "",
    tinh_trang: "NG",
  });

  // Chuyển đổi danh sách nhân viên & biện pháp phòng sự cố thành option
  const nvOptions = ListNV.map((item) => ({ label: item, value: item }));
  const bppsOptions = BPPS.map((item) => ({ label: item, value: item }));

  // Xử lý thay đổi input
  const handleChange = (e) => {
    const { name, value } = e.target;
    const updatedData = { ...formData, [name]: value };

    // Tính toán thời gian xử lý khi nhập tg_bd hoặc tg_kt
    if (name === "tg_bd" || name === "tg_kt") {
      updatedData.tg_xl = calculateDuration(
        name === "tg_bd" ? value : updatedData.tg_bd,
        name === "tg_kt" ? value : updatedData.tg_kt
      );
    }

    setFormData(updatedData);
  };

  // Xử lý thay đổi Select
  const handleSelectChange = (selectedOption, fieldName) => {
    setFormData({ ...formData, [fieldName]: selectedOption });
  };

  // Tính thời gian xử lý
  const calculateDuration = (startTime, endTime) => {
    if (!startTime || !endTime) return "";

    const [startHours, startMinutes] = startTime.split(":").map(Number);
    const [endHours, endMinutes] = endTime.split(":").map(Number);

    let durationMinutes = (endHours * 60 + endMinutes) - (startHours * 60 + startMinutes);
    if (durationMinutes < 0) durationMinutes += 24 * 60; // Xử lý qua ngày

    return `${String(Math.floor(durationMinutes / 60)).padStart(2, "0")}:${String(durationMinutes % 60).padStart(2, "0")}`;
  };

  // Xử lý submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    if(!formData.ngay || !formData.ho_ten){
      toast.warning('Nhập đầy đủ thông tin !')
      return
    }

    const preparedData = {
      ...formData,
      ho_ten: formData.ho_ten ? formData.ho_ten.value : null,
      bp_can_ho_tro: formData.bp_can_ho_tro ? formData.bp_can_ho_tro.value : null,

    };

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          Authorization: API_TOKEN,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(preparedData),
      });

      if (response.ok) {
        toast.success("Gửi dữ liệu thành công!");
        navigate("/it");
      } else {
        const errorData = await response.json();
        console.error("Error:", errorData);
        toast.error("Có lỗi xảy ra khi gửi dữ liệu!");
      }
    } catch (error) {
      toast.error("Không thể kết nối tới API!");
    }
  };

  return (
    <div className="flex justify-center">
      <div className="bg-white w-full max-w-3xl p-6 rounded-md shadow-lg">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <Link to="/it" className="text-gray-600 hover:text-black">
            <FontAwesomeIcon icon={faArrowLeft} className="h-6 w-6" />
          </Link>
          <h2 className="text-2xl font-bold text-gray-800">Thêm thông tin</h2>
          <button
            className="bg-blue-500 text-white py-2 px-4 font-bold rounded-md hover:bg-blue-600"
            onClick={handleSubmit}
          >
            Thêm
          </button>
        </div>

        {/* Form */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-medium">Mã NV:</label>
            <Select options={nvOptions} value={formData.ho_ten} onChange={(option) => handleSelectChange(option, "ho_ten")} placeholder="Chọn nhân viên" />
          </div>

          <div>
            <label className="block font-medium">Ngày:</label>
            <input type="date" name="ngay" value={formData.ngay} onChange={handleChange} className="w-full border rounded-md p-2" required />
          </div>

          <div>
            <label className="block font-medium">BP cần hỗ trợ:</label>
            <Select options={bppsOptions} value={formData.bp_can_ho_tro} onChange={(option) => handleSelectChange(option, "bp_can_ho_tro")} isClearable />
          </div>

          <div>
            <label className="block font-medium">Loại Lỗi:</label>
            <input type="text" name="loai_loi" value={formData.loai_loi} onChange={handleChange} className="w-full border rounded-md p-2" required />
          </div>

          <div className="col-span-2">
            <label className="block font-medium">Hiện Trạng:</label>
            <input type="text" name="hien_trang" value={formData.hien_trang} onChange={handleChange} className="w-full border rounded-md p-2" />
          </div>

          <div className="col-span-2">
            <label className="block font-medium">Biện Pháp:</label>
            <input type="text" name="bien_phap" value={formData.bien_phap} onChange={handleChange} className="w-full border rounded-md p-2" />
          </div>

          <div>
            <label className="block font-medium">Bắt đầu:</label>
            <input type="time" name="tg_bd" value={formData.tg_bd} onChange={handleChange} className="w-full border rounded-md p-2" />
          </div>

          <div>
            <label className="block font-medium">Kết thúc:</label>
            <input type="time" name="tg_kt" value={formData.tg_kt} onChange={handleChange} className="w-full border rounded-md p-2" />
          </div>

          <div>
            <label className="block font-medium">Tổng thời gian:</label>
            <input type="text" name="tg_xl" value={formData.tg_xl} readOnly className="w-full border rounded-md p-2" />
          </div>

          <div>
            <label className="block font-medium">Tình trạng:</label>
            <select name="tinh_trang" value={formData.tinh_trang} onChange={handleChange} className="w-full border rounded-md p-2">
              <option value="NG">NG</option>
              <option value="OK">OK</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddIT;
