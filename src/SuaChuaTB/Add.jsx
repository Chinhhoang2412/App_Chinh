import React, { useState } from "react";
import { ThietBi, PhuTro, BPPS, ListNV, Loi } from "./Data";
import Select from "react-select";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { faAdd, faTrash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

const Add = () => {
  const [formData, setFormData] = useState({
    ngay: "",
    ma_tb: "",
    ma_phu_tro: "",
    pl_loi: null,
    ct_loi: null,
    hien_trang: "",
    nguyen_nhan: "",
    bien_phap: "",
    bp_phat_sinh: null,
    ma_loi: "",
    tg_bd: "",
    tg_kt: "",
    tg_xl: "",
    dung_may: false,
    ghi_chu: "",
    tinh_trang: "NG",
  });

  const [nv, setNv] = useState([]);
  const [tbPhuTro, setTbPhuTro] = useState([]);

  const navigate = useNavigate();

  const handleChangeNV = (nv) => {
    setNv(nv || []);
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

  const plOptions = Loi.map((item) => ({
    label: item.pl_loi,
    value: item.pl_loi,
  }));
  const ctOptions =
    formData.pl_loi && formData.pl_loi.value
      ? Loi.find((item) => item.pl_loi === formData.pl_loi.value)?.ct_loi.map(
          (ct) => ({ label: ct, value: ct })
        ) || []
      : [];

  const nvOptions = ListNV.map((item) => ({
    label: item.ho_ten,
    value: item.ma_nv,
  }));
  const phutroOptions = PhuTro.map((item) => ({ label: item, value: item }));

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const updatedFormData = {
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    };

    if (name === "tg_bd" || name === "tg_kt") {
      updatedFormData.tg_xl = calculateDuration(
        name === "tg_bd" ? value : updatedFormData.tg_bd,
        name === "tg_kt" ? value : updatedFormData.tg_kt
      );
    }

    setFormData(updatedFormData);
  };

  const handleSelectChange = (selectedOption, fieldName) => {
    setFormData({ ...formData, [fieldName]: selectedOption });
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.ngay) {
      toast.error("Vui lòng nhập ngày!");
      return;
    }

    if (!formData.ma_tb) {
      toast.error("Vui lòng nhập mã máy / công việc!");
      return;
    }

    const preparedData = {
      ...formData,
      pl_loi: formData.pl_loi ? formData.pl_loi.value : null,
      ct_loi: formData.ct_loi ? formData.ct_loi.value : null,

      tb_phu_tro: tbPhuTro.map((record) => ({
        loai_vt: record.loai_vt ? record.loai_vt.value : null,
        so_luong: record.so_luong,
        lua_chon: record.lua_chon,
      })),
      list_nv: nv.map((item) => ({
        ma_nv: item.value,
        ho_ten: item.label,
      })),
    };

    try {
      const apiUrl = `https://apps.htmp.vn:444/api/resource/Sua chua may thiet bi`;
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(preparedData),
      });
      if (response.ok) {
        const data = await response.json();
        toast.success("Gửi dữ liệu thành công!");
        navigate("/co-dien");
      } else {
        // Xử lý lỗi
        const errorData = await response.json();
        console.error("Error:", errorData);
        toast.error("Có lỗi xảy ra khi gửi dữ liệu!");
      }
    } catch (error) {
      toast.error("Không thể kết nối tới API!");
    }
  };

  const sanitizeInput = (inputValue) => {
    // Danh sách các mã tiền tố cần kiểm tra
    const validPrefixes = [
      "MS",
      "MB",
      "MBO",
      "HRC",
      "CORE",
      "GAR",
      "HSM",
      "CWP",
      "KLZ",
      "CR",
      "NK",
      "SK",
      "BK",
    ];

    // Tạo một regex để kiểm tra các tiền tố
    const prefixRegex = new RegExp(`^(${validPrefixes.join("|")})`, "i"); // Regex với tất cả tiền tố

    if (prefixRegex.test(inputValue)) {
      return inputValue
        .toUpperCase() 
        .replace(/[^A-Z0-9]/g, "") 
        .replace(/^([A-Z]+)(\d+)$/, "$1-$2"); 
    }

    return inputValue;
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
            Thêm thông tin
          </h2>
          <div></div>
        </div>
        {/* Nhóm thông tin nhân viên */}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <div>
            <label className="block md  font-medium text-black">Mã NV:</label>
            <Select
              options={nvOptions}
              value={nv}
              onChange={(option) => handleChangeNV(option, "nv_option")}
              placeholder="Chọn nhân viên"
              isClearable
              isMulti
            />
          </div>
          <div>
            <label className="block md  font-medium text-black">Ngày:</label>
            <input
              type="date"
              name="ngay"
              value={formData.ngay}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md p-2 "
              required
            />
          </div>
        </div>

        {/* Nhóm thông tin lỗi */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <div>
            <label className="block md  font-medium text-black">
              Mã máy / Công việc:
            </label>
            <input
              type="text"
              name="ma_tb"
              value={formData.ma_tb}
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
              className="w-full border border-gray-300 rounded-md p-2 "
              required
            />
          </div>
          <div>
            <label className="block md  font-medium text-black">
              Mã phụ trợ:
            </label>
            <input
              type="text"
              name="ma_phu_tro"
              value={formData.ma_phu_tro}
              onInput={(e) => {
                const sanitizedValue = sanitizeInput(e.target.value);
                setFormData({ ...formData, ma_phu_tro: sanitizedValue });
              }}
              className="w-full border border-gray-300 rounded-md p-2 "
            />
          </div>

          <div>
            <label className="block md  font-medium text-black">
              Phân loại lỗi:
            </label>
            <Select
              options={plOptions}
              value={formData.pl_loi}
              onChange={(option) => handleSelectChange(option, "pl_loi")}
              placeholder="Chọn pl lỗi"
              isClearable
            />
          </div>

          <div>
            <label className="block md  font-medium text-black">
              Chi tiết lỗi:
            </label>
            <Select
              options={ctOptions}
              value={formData.ct_loi}
              onChange={(option) => handleSelectChange(option, "ct_loi")}
              placeholder="Chọn ct lỗi"
              isClearable
            />
          </div>
        </div>

        {/* Thông tin chi tiết lỗi */}
        <div>
          <label className="block md  font-medium text-black">
            Hiện trạng:
          </label>
          <input
            type="text"
            name="hien_trang"
            value={formData.hien_trang}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-md p-2 "
          />
        </div>

        <div>
          <label className="block md  font-medium text-black">
            Nguyên nhân:
          </label>
          <input
            type="text"
            name="nguyen_nhan"
            value={formData.nguyen_nhan}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-md p-2 "
          />
        </div>
        <div>
          <label className="block md  font-medium text-black">Biện pháp:</label>
          <input
            type="text"
            name="bien_phap"
            value={formData.bien_phap}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-md p-2 "
          />
        </div>

        <div>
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
                value={record.loai_vt}
                onChange={(option) =>
                  handleTbPhuTroChange(index, "loai_vt", option)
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

        {/* Thông tin thời gian */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block md  font-medium text-black">Bắt đầu:</label>
            <input
              type="time"
              name="tg_bd"
              value={formData.tg_bd}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md p-2 "
            />
          </div>
          <div>
            <label className="block md  font-medium text-black">
              Kết thúc:
            </label>
            <input
              type="time"
              name="tg_kt"
              value={formData.tg_kt}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md p-2 "
            />
          </div>
          <div className="col-span-2 flex justify-between gap-2">
            <div>
              <label className="block md  font-medium text-black">
                Tổng thời gian:
              </label>
              <input
                type="text"
                name="tg_xl"
                value={formData.tg_xl}
                onChange={handleChange}
                readOnly
                className="w-full border border-gray-300 rounded-md p-2 "
              />
            </div>

            <div>
              <label className="block  font-medium text-black">Mã lỗi:</label>
              <input
                type="text"
                name="ma_loi"
                value={formData.ma_loi}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md p-2"
              />
            </div>

            <div>
              <label className="block md  font-medium text-black">
                Tình trạng:
              </label>
              <select
                name="tinh_trang"
                value={formData.tinh_trang}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md p-2 "
              >
                <option value="NG">NG</option>
                <option value="OK">OK</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-black">Dừng Máy</label>
              <input
                type="checkbox"
                name="dung_may"
                checked={formData.dung_may}
                onChange={handleChange}
                className=""
              />
            </div>
          </div>
        </div>

        {/* Checkbox và ghi chú */}

        <div>
          <label className="block md  font-medium text-black">Ghi chú:</label>
          <textarea
            name="ghi_chu"
            value={formData.ghi_chu}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-md p-2 "
          />
        </div>
        <div className="flex justify-center">
          <button
            className="bg-blue-500 text-white py-2 px-4 font-bold rounded-md hover:bg-blue-600"
            onClick={handleSubmit}
          >
            Thêm
          </button>
        </div>
      </div>
    </div>
  );
};

export default Add;
