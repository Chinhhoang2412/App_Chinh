import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const XeRa = () => {
  const { name } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    tg_ra: "",
    loai_hang_ra: "",
    so_luong_ra: "",
    so_phieu: "",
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
          tg_ra: new Date().toTimeString().substring(0, 5),
        }));
      }
    };
    if (name) fetchData();
  }, [name]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const isMilkRun = (donVi) => {
    return donVi?.toLowerCase().includes("milkrun");
  };

  const handleSubmit = async () => {
    if (!isMilkRun(form.don_vi_chu_quan) && !form.so_phieu) {
      toast.warning("Vui lòng nhập số phiếu trước khi lưu");
      return;
    }

    const employee = JSON.parse(localStorage.getItem("employee")) || {};
    const bv_ra = employee.ho_va_ten || "Chưa đăng nhập";

    const payload = {
      ...form,
      so_phieu: isMilkRun(form.don_vi_chu_quan) ? "MILKRUN" : form.so_phieu,
      trang_thai: "Đã ra",
      bv_ra: bv_ra,
    };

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
      <div className="flex items-center justify-between">
        <h2 className="font-bold">Xe ra</h2>
        <button
          onClick={handleSubmit}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Lưu
        </button>
      </div>
      <div className="mb-2 grid grid-cols-2 gap-5">
        <label>Ngày vào: {form.ngay_vao}</label>
        <label>Đơn vị vận chuyển: {form.don_vi_chu_quan}</label>
        <label>TG vào dự kiến: {form.tg_vao_dk}</label>
        <label>TG ra dự kiến: {form.tg_ra_dk}</label>
        <label>Biển số xe: {form.bien_so_xe}</label>
        <label>Họ tên lái xe: {form.ho_ten_lai_xe}</label>

        <div className="mb-2">
          <label>Loại hàng ra</label>
          <input
            type="text"
            name="loai_hang_ra"
            value={form.loai_hang_ra || ""}
            onChange={handleChange}
            className="border p-1 rounded w-full"
          />
        </div>

        <div className="mb-2">
          <label>Số lượng</label>
          <input
            type="text"
            name="so_luong_ra"
            value={form.so_luong_ra || ""}
            onChange={handleChange}
            className="border p-1 rounded w-full"
          />
        </div>
        <div className="mb-2">
          <label>Số phiếu</label>
          <input
            type="text"
            name="so_phieu"
            value={form.so_phieu || ""}
            onChange={handleChange}
            className="border p-1 rounded w-full"
            placeholder="Nhập số phiếu"
          />
        </div>
        <div className="mb-2">
          <label>Thời gian ra</label>
          <input
            type="text"
            name="tg_ra"
            value={form.tg_ra || ""}
            onChange={handleChange}
            className="border p-1 rounded w-full"
          />
        </div>
      </div>
    </div>
  );
};

export default XeRa;
