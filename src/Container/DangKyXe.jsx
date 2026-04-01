import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const DangKyXe = () => {
  const { name } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    bien_so_xe: "",
    ho_ten_lai_xe: "",
    tai_trong: "",
    muc_dich: "",
    tg_dk: "",
    loai_hang_vao: "",
    so_luong_vao: "",
    trang_thai: "",
  });

  const token = "422e900aa1fee43:d0cc88ed0f4c948";

  useEffect(() => {
    const fetchData = async () => {
      const response = await fetch(
        `https://apps.htmp.vn:444/api/resource/Dang Ky Xe/${name}`,
        {
          method: "GET",
          headers: {
            Authorization: `token ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      const result = await response.json();
      if (result.data) {
        setForm((prev) => ({
          ...prev,
          ...result.data,
          tg_dk: new Date().toTimeString().substring(0, 5),
        }));
      }
    };
    if (name) fetchData();
  }, [name]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    const payload = { ...form, trang_thai: "Đã đăng ký" };
    const response = await fetch(
      `https://apps.htmp.vn:444/api/resource/Dang Ky Xe/${name}`,
      {
        method: "PUT",
        headers: {
          Authorization: `token ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ data: payload }),
      }
    );
    if (response.ok) {
      toast.success("Đã lưu thành công");
      navigate("/dk-xe");
    } else {
      toast.error("Lỗi lưu dữ liệu");
    }
  };

  return (
    <div className="p-2">
      <div className="flex justify-between items-center">
        <h2 className="font-bold">Đăng Ký Xe</h2>
        <button
          onClick={handleSubmit}
          className="bg-blue-500 p-2 text-white font-bold rounded"
        >
          Lưu
        </button>
      </div>
      <div className=" grid grid-cols-2 gap-5">
        <label>Ngày vào: {form.ngay_vao}</label>
        <label>Đơn vị chủ quản: {form.don_vi_chu_quan}</label>
        <label>TG vào dự kiến: {form.tg_vao_dk}</label>
        <label>TG ra dự kiến: {form.tg_ra_dk}</label>

        <div className="">
          <label>Biển số xe</label>
          <input
            type="text"
            name="bien_so_xe"
            value={form.bien_so_xe || ""}
            onChange={handleChange}
            className="border p-1 rounded w-full"
          />
        </div>

        <div className="">
          <label>Họ tên lái xe</label>
          <input
            type="text"
            name="ho_ten_lai_xe"
            value={form.ho_ten_lai_xe || ""}
            onChange={handleChange}
            className="border p-1 rounded w-full"
          />
        </div>
        <div className="">
          <label>Tải trọng (tấn)</label>
          <input
            type="number"
            name="tai_trong"
            value={form.tai_trong || ""}
            onChange={handleChange}
            className="border p-1 rounded w-full"
          />
        </div>

        <div className="">
          <label>Mục đích</label>
          <select
            name="muc_dich"
            value={form.muc_dich || ""}
            onChange={handleChange}
            className="border p-1 rounded w-full"
          >
            <option value="">-- Chọn mục đích --</option>
            <option value="Xe đến lấy hàng">
              Xe đến lấy hàng
            </option>
            <option value="Xe đến trả vỏ và lấy hàng">
              Xe đến trả vỏ và lấy hàng
            </option>
            <option value="Xe đến giao hàng">
              Xe đến giao hàng
            </option>
            <option value="Xe giao nhựa">Xe giao nhựa</option>
            <option value="Xe gia công">Xe gia công</option>
            <option value="Mang hàng đi">Mang hàng đi</option>
          </select>
        </div>

        <div className="">
          <label>Loại hàng vào</label>
          <input
            type="text"
            name="loai_hang_vao"
            value={form.loai_hang_vao || ""}
            onChange={handleChange}
            className="border p-1 rounded w-full"
          />
        </div>

        <div className="">
          <label>Số lượng</label>
          <input
            type="text"
            name="so_luong_vao"
            value={form.so_luong_vao || ""}
            onChange={handleChange}
            className="border p-1 rounded w-full"
          />
        </div>
        <div className="">
          <label>Thời gian đăng ký</label>
          <input
            type="text"
            name="tg_dk"
            value={form.tg_dk || ""}
            onChange={handleChange}
            className="border p-1 rounded w-full"
          />
        </div>
      </div>
    </div>
  );
};

export default DangKyXe;
