import React, { useEffect, useState } from "react";
import Select from "react-select";
import { toast } from "react-toastify";
import { Link, useNavigate, useParams } from "react-router-dom";
import { BPPS, ListNV } from "./DataIT";

const EditIT = () => {
  const { name } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const nvOptions = ListNV.map((item) => ({ label: item, value: item }));
  const bppsOptions = BPPS.map((item) => ({ label: item, value: item }));

  useEffect(() => {
    const fetchData = async () => {
      try {
        const apiUrl = `https://apps.htmp.vn:444/api/resource/Quan ly cong viec IT/${name}`;
        const response = await fetch(apiUrl, {
          method: "GET",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        });

        if (response.ok) {
          const result = await response.json();
          const data = result.data;
          const formattedData = {
            ...data,
            tg_bd: formatTimeInput(data.tg_bd?.substring(0, 5)), // Định dạng thời gian
            tg_kt: formatTimeInput(data.tg_kt?.substring(0, 5)),
            tg_xl: formatTimeInput(data.tg_xl?.substring(0, 5)),
          };

          setFormData(formattedData);
        } else {
          toast.error("Không thể tải thông tin thiết bị.");
        }
      } catch (error) {
        toast.error("Lỗi khi kết nối với API.");
      }
    };

    if (name) {
      fetchData();
    }
  }, [name]);

  const formatTimeInput = (timeString) => {
    if (!timeString) return "";
    const [hours, minutes] = timeString.split(":");
    const formattedHours = String(hours).padStart(2, "0"); // Ensure 2-digit hours
    const formattedMinutes = String(minutes || "00").padStart(2, "0"); // Default to "00" if minutes are missing
    return `${formattedHours}:${formattedMinutes}`;
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    const updatedFormData = {
      ...formData,
      [name]:
        name === "tg_bd" || name === "tg_kt"
          ? formatTimeInput(value) // Format time inputs
          : type === "checkbox"
          ? checked
          : value,
    };

    if (name === "tg_bd" || name === "tg_kt") {
      updatedFormData.tg_xl = calculateDuration(
        name === "tg_bd" ? value : updatedFormData.tg_bd,
        name === "tg_kt" ? value : updatedFormData.tg_kt
      );
    }
    setFormData(updatedFormData);
  };

  const calculateDuration = (startTime, endTime) => {
    if (!startTime || !endTime) return ""; // Nếu thiếu thời gian, trả về rỗng.

    const [startHours, startMinutes] = startTime.split(":").map(Number);
    const [endHours, endMinutes] = endTime.split(":").map(Number);

    const startTotalMinutes = startHours * 60 + startMinutes;
    const endTotalMinutes = endHours * 60 + endMinutes;

    let durationMinutes = endTotalMinutes - startTotalMinutes;

    // Nếu thời gian bắt đầu sau thời gian kết thúc, tính hiệu theo ngày kế tiếp.
    if (durationMinutes < 0) {
      durationMinutes += 24 * 60; // Cộng thêm 24 giờ.
    }

    const durationHours = Math.floor(durationMinutes / 60);
    const remainingMinutes = durationMinutes % 60;

    return `${String(durationHours).padStart(2, "0")}:${String(
      remainingMinutes
    ).padStart(2, "0")}`;
  };

  const handleSelectChange = (selectedOption, fieldName) => {
    setFormData({ ...formData, [fieldName]: selectedOption?.value || "" });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const apiUrl = `https://apps.htmp.vn:444/api/resource/Quan ly cong viec IT/${name}`;
      const payload = { 
        ...formData, 
        ho_ten: formData.ho_ten,
        bp_can_ho_tro: formData.bp_can_ho_tro,
      };

      const response = await fetch(apiUrl, {
        method: "PUT",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        await response.json();
        toast.success("Sửa thông tin thành công!");
        navigate("/it");
      } else {
        toast.error("Lỗi khi lưu thông tin!");
      }
    } catch (error) {
      console.error("Lỗi cập nhật:", error);
      toast.error("Có lỗi xảy ra khi kết nối API");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex justify-center">
      <div className="bg-white w-full max-w-3xl p-6 rounded-md shadow-lg">
        <div className="flex justify-between">
          <Link to="/it">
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
          <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
            Cập nhật thông tin
          </h2>
          <div>
            <button
              className="bg-blue-500 text-white py-2 px-4 font-bold rounded-md hover:bg-blue-600"
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? "Đang lưu..." : "Lưu"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-1">
            <label className="block font-medium text-gray-700">Mã NV:</label>
            <Select
              options={nvOptions} 
              value={nvOptions.find((option) => option.value === formData?.ho_ten) ||
                null} 
                onChange={(option) => handleSelectChange(option, "ho_ten")}
              placeholder="Chọn tên nv"
              className="block w-full border border-gray-300 rounded-md"
            />
          </div>

          <div className="col-span-1">
            <label className="block font-medium text-gray-700">Ngày:</label>
            <input
              type="date"
              name="ngay"
              value={formData?.ngay || ""}
              onChange={handleInputChange}
              className="block w-full border border-gray-300 rounded-md p-2"
            />
          </div>

          <div className="col-span-1">
            <label className="block font-medium text-gray-700">BP cần hỗ trợ:</label>
            <Select
              options={bppsOptions} // Danh sách nhân viên mới để thêm
              value={bppsOptions.find((option) => option.value === formData?.bp_can_ho_tro) ||
                null} // Hiển thị các nhân viên đã chọn
                onChange={(option) => handleSelectChange(option, "bp_can_ho_tro")}
              placeholder="Chọn bô phận"
              className="block w-full border border-gray-300 rounded-md"
            />
          </div>
          
          <div className="col-span-1">
            <label className="block font-medium text-gray-700">Loại lỗi:</label>
            <input
              name="loai_loi"
              value={formData?.loai_loi || ""}
              onChange={handleInputChange}
              className="block w-full border border-gray-300 rounded-md p-2"
              required
            />
          </div>

          <div className="col-span-1">
            <label className="block font-medium text-gray-700">
              Hiện trạng:
            </label>
            <input
              name="hien_trang"
              value={formData?.hien_trang || ""}
              onChange={handleInputChange}
              className="block w-full border border-gray-300 rounded-md p-2"
            />
          </div>
          <div className="col-span-1">
            <label className="block font-medium text-gray-700">
              Biện pháp:
            </label>
            <input
              name="bien_phap"
              value={formData?.bien_phap || ""}
              onChange={handleInputChange}
              className="block w-full border border-gray-300 rounded-md p-2"
            />
          </div>

          <div className="col-span-1">
            <label className="block font-medium text-gray-700">
              Thời gian bắt đầu:
            </label>
            <input
              type="time"
              name="tg_bd"
              value={formData?.tg_bd || ""}
              onChange={handleInputChange}
              className="block w-full border border-gray-300 rounded-md p-2"
            />
          </div>
          <div className="col-span-1">
            <label className="block font-medium text-gray-700">
              Thời gian kết thúc:
            </label>
            <input
              type="time"
              name="tg_kt"
              value={formData?.tg_kt || ""}
              onChange={handleInputChange}
              className="block w-full border border-gray-300 rounded-md p-2"
            />
          </div>

          <div className="col-span-1">
            <label className="block font-medium text-gray-700">
              Thời gian xử lý:
            </label>
            <input
              type="text"
              name="tg_xl"
              value={formData?.tg_xl || ""}
              onChange={handleInputChange}
              className="block w-full border border-gray-300 rounded-md p-2"
              readOnly
            />
          </div>
          <div className="col-span-1">
            <label className="block font-medium text-gray-700">
              Tình trạng:
            </label>
            <select
              name="tinh_trang"
              value={formData?.tinh_trang || ""}
              onChange={handleInputChange}
              className="block w-full border border-gray-300 rounded-md p-2"
            >
              <option value='NG'>NG</option>
              <option value='OK'>OK</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditIT;
