import React, { useEffect, useMemo, useState } from "react";
import { PhuTro, ListNV, Loi } from "./Data";
import Select from "react-select";
import { toast } from "react-toastify";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAdd, faTrash } from "@fortawesome/free-solid-svg-icons";

const Edit = () => {
  const { name } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [tbPhuTro, setTbPhuTro] = useState([]);

  const nvOptions = ListNV.map((item) => ({
    label: item.ho_ten,
    value: item.ma_nv,
  }));

  const plOptions = Loi.map((item) => ({
    label: item.pl_loi,
    value: item.pl_loi,
  }));

  const ctOptions = useMemo(() => {
    const selectedLoi = Loi.find((item) => item.pl_loi === formData?.pl_loi);
    return selectedLoi?.ct_loi?.map((ct) => ({ label: ct, value: ct })) || [];
  }, [formData?.pl_loi]);

  const phutroOptions = PhuTro.map((pt) => ({ label: pt, value: pt }));

  useEffect(() => {
    const fetchData = async () => {
      try {
        const apiUrl = `https://apps.htmp.vn:444/api/resource/Sua chua may thiet bi/${name}`;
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
          const nvSelected = data.list_nv.map((nv) => ({
            value: nv.ma_nv,
            label: nv.ho_ten,
          }));
          const formattedData = {
            ...data,
            tg_bd: formatTimeInput(data.tg_bd?.substring(0, 5)), // Định dạng thời gian
            tg_kt: formatTimeInput(data.tg_kt?.substring(0, 5)),
            tg_xl: formatTimeInput(data.tg_xl?.substring(0, 5)),
            nvSelected,
          };

          setFormData(formattedData);
          setTbPhuTro(data.tb_phu_tro || []);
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

  const addTbPhuTroRecord = () => {
    setTbPhuTro([...tbPhuTro, { loai_vt: "", so_luong: "", lua_chon: "" }]);
  };

  const handleTbPhuTroChange = (index, fieldName, value) => {
    const updatedTbPhuTro = tbPhuTro.map((record, i) =>
      i === index ? { ...record, [fieldName]: value } : record
    );
    setTbPhuTro(updatedTbPhuTro);
  };

  const removeTbPhuTroRecord = (index) => {
    const updatedTbPhuTro = tbPhuTro.filter((_, i) => i !== index);
    setTbPhuTro(updatedTbPhuTro);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const apiUrl = `https://apps.htmp.vn:444/api/resource/Sua chua may thiet bi/${name}`;
      const payload = {
        ...formData,
        tb_phu_tro: tbPhuTro,
        list_nv: formData.nvSelected.map((nv) => ({
          ma_nv: nv.value,
          ho_ten: nv.label,
        })),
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
        navigate("/co-dien");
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
      <div className="bg-white w-full max-w-3xl p-1 rounded-md shadow-lg">
        <div className="flex justify-between">
          <Link to="/co-dien">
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
          <div></div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-1">
            <label className="block font-medium text-gray-700">Mã NV:</label>
            <Select
              options={nvOptions} // Danh sách nhân viên mới để thêm
              value={formData?.nvSelected || []} // Hiển thị các nhân viên đã chọn
              onChange={(selectedOptions) => {
                // Cập nhật danh sách nhân viên khi thêm hoặc xoá
                setFormData({
                  ...formData,
                  nvSelected: selectedOptions, // Cập nhật danh sách chọn
                });
              }}
              isMulti
              placeholder="Chọn hoặc thêm nhân viên"
              className="block w-full border border-gray-300 rounded-md"
            />
          </div>

          <div className="col-span-1">
            <label className="block font-medium text-gray-700">Ngày:</label>
            <input
              type="date"
              name="ngay"
              value={formData?.ngay || ""}
              readOnly
              onChange={handleInputChange}
              className="block w-full border border-gray-300 rounded-md p-2"
            />
          </div>
          <div className="col-span-1">
            <label className="block font-medium text-gray-700">Mã TB:</label>
            <input
              name="ma_tb"
              value={formData?.ma_tb || ""}
              onInput={(e) => {
                const inputValue = e.target.value;
                let sanitizedValue;

                if (/^im/i.test(inputValue)) {
                  // Nếu bắt đầu bằng 'im' hoặc 'IM', áp dụng định dạng đặc biệt
                  sanitizedValue = inputValue
                    .toUpperCase()
                    .replace(/[^A-Z0-9]/g, "") // Loại bỏ ký tự không hợp lệ
                    .replace(/^IM(\d+)$/, "IM-$1"); // Thêm dấu '-' giữa phần 'IM' và số
                } else {
                  // Nếu không, giữ nguyên đầu vào nhưng loại bỏ ký tự không hợp lệ
                  sanitizedValue = inputValue;
                }

                setFormData({ ...formData, ma_tb: sanitizedValue });
              }}
              className="block w-full border border-gray-300 rounded-md p-2"
            />
          </div>
          <div className="col-span-1">
            <label className="block font-medium text-gray-700">
              Mã phụ trợ:
            </label>
            <input
              name="ma_phu_tro"
              value={formData?.ma_phu_tro || ""}
              onInput={(e) => {
                const inputValue = e.target.value;
                let sanitizedValue;
                if (/^ms/i.test(inputValue)) {
                  // Nếu bắt đầu bằng 'im' hoặc 'IM', áp dụng định dạng đặc biệt
                  sanitizedValue = inputValue
                    .toUpperCase()
                    .replace(/[^A-Z0-9]/g, "") // Loại bỏ ký tự không hợp lệ
                    .replace(/^MS(\d+)$/, "MS-$1"); // Thêm dấu '-' giữa phần 'IM' và số
                } else {
                  // Nếu không, giữ nguyên đầu vào nhưng loại bỏ ký tự không hợp lệ
                  sanitizedValue = inputValue;
                }
                setFormData({ ...formData, ma_phu_tro: sanitizedValue });
              }}
              className="block w-full border border-gray-300 rounded-md p-2"
            />
          </div>
          <div className="col-span-1">
            <label className="block font-medium text-gray-700">
              Phân loại lỗi:
            </label>
            <Select
              options={plOptions}
              value={
                plOptions.find((option) => option.value === formData?.pl_loi) ||
                null
              }
              onChange={(option) => handleSelectChange(option, "pl_loi")}
              className="block w-full border border-gray-300 rounded-md"
            />
          </div>
          <div className="col-span-1">
            <label className="block font-medium text-gray-700">
              Chi tiết lỗi:
            </label>
            <Select
              options={ctOptions}
              value={
                ctOptions.find((option) => option.value === formData?.ct_loi) ||
                null
              }
              onChange={(option) => handleSelectChange(option, "ct_loi")}
              className="block w-full border border-gray-300 rounded-md"
            />
          </div>
          <div className="col-span-1">
            <label className="block font-medium text-gray-700">Mã lỗi:</label>
            <input
              name="ma_loi"
              value={formData?.ma_loi || ""}
              onChange={handleInputChange}
              className="block w-full border border-gray-300 rounded-md p-2"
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
              Nguyên nhân:
            </label>
            <input
              name="nguyen_nhan"
              value={formData?.nguyen_nhan || ""}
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
          
          <div className="col-span-1 mt-5">
            <input
              type="checkbox"
              name="dung_may"
              checked={formData?.dung_may}
              onChange={handleInputChange}
              className="mr-1"
            />
            <label className=" font-medium text-gray-700">Dừng Máy</label>
          </div>

          <div className="col-span-2">
            <label className="block font-medium text-gray-700">Ghi chú:</label>
            <textarea
              name="ghi_chu"
              value={formData?.ghi_chu || ""}
              onChange={handleInputChange}
              className="block w-full border border-gray-300 rounded-md p-2"
            />
          </div>

          <div className="col-span-2">
            <label className="block md  font-medium text-black mb-2">
              Vật tư thay:
            </label>
            {tbPhuTro.map((record, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-2 mb-2"
              >
                <select
                  name={`lua_chon_${index}`}
                  value={record.lua_chon}
                  onChange={(e) =>
                    handleTbPhuTroChange(index, "lua_chon", e.target.value)
                  }
                  className=" border border-gray-300 rounded-md p-2"
                >
                  <option value="Thay thế">Thay thế</option>
                  <option value="Tái sử dụng">Tái sử dụng</option>
                </select>

                <Select
                  options={phutroOptions}
                  value={
                    phutroOptions.find(
                      (option) => option.value === record.loai_vt
                    ) || null
                  }
                  onChange={(option) =>
                    handleTbPhuTroChange(
                      index,
                      "loai_vt",
                      option ? option.value : ""
                    )
                  }
                  placeholder="Loại vật tư"
                  isClearable
                />

                <input
                  type="number"
                  name="so_luong"
                  value={record.so_luong}
                  onChange={(e) =>
                    handleTbPhuTroChange(index, "so_luong", e.target.value)
                  }
                  className=" border w-1/6 border-gray-300 rounded-md p-2"
                  placeholder="Số lượng"
                />

                <div>
                  <button
                    type="button"
                    onClick={() => removeTbPhuTroRecord(index)}
                    className="bg-red-500 text-white py-1 px-3 rounded hover:bg-red-600"
                  >
                    <FontAwesomeIcon icon={faTrash} />
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addTbPhuTroRecord}
              className="bg-blue-500 text-white py-1 px-3 rounded hover:bg-gray-600"
            >
              <FontAwesomeIcon icon={faAdd} />
            </button>
          </div>

          {/* thời gian xử lý, dừng máy */}
        </div>
        <div className="mt-6 text-center space-x-4"></div>
        <div className="flex justify-center">
            <button
              className="bg-blue-500 text-white py-2 px-4 font-bold rounded-md hover:bg-blue-600"
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? "Đang lưu..." : "Lưu"}
            </button>
          </div>
      </div>
    </div>
  );
};

export default Edit;
