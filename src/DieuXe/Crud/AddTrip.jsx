import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Select from "react-select";
import { Link, useNavigate } from "react-router-dom";
import {
  dieuXeCard,
  dieuXeInput,
  dieuXePrimaryButton,
  dieuXeReadOnlyInput,
  dieuXeSecondaryButton,
  dieuXeSelectStyles,
  dieuXeShell,
} from "../ui";
import { khuVucOptions } from "../../XinNghi/Crud/data";

const AddTrip = () => {
  const [form, setForm] = useState({
    ma_nv: "",
    ho_ten: "",
    phong_ban: "",
    member: [],
    muc_dich: "",
    lo_trinh: "",
    tg_yeu_cau: "",
    tg_ve_dk: "",
    dung_cu: "",
    khu_vuc: "",
    duyet_gap: 0,
  });

  const [nvOpt, setNvOpt] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchNv();
  }, []);

  const fetchNv = async () => {
    try {
      const res = await fetch(
        `https://apps.htmp.vn:444/api/resource/HCNS - QL Nhan su?limit=5000&fields=["name","ho_va_ten","phong_ban"]`
      );
      const rs = await res.json();

      const options = rs.data.map((nv) => ({
        value: nv.name,
        label: `${nv.name} - ${nv.ho_va_ten}`,
        ma_nv: nv.name,
        ho_ten: nv.ho_va_ten,
        phong_ban: nv.phong_ban,
      }));

      setNvOpt(options);
    } catch (err) {
      console.error("Lỗi fetch NV", err);
    }
  };

  // 👇 chọn người tạo (single)
  const handleOwnerChange = (selected) => {
    if (!selected) return;

    setForm((prev) => ({
      ...prev,
      ma_nv: selected.ma_nv,
      ho_ten: selected.ho_ten,
      phong_ban: selected.phong_ban,
    }));
  };

  // 👇 chọn member (multi)
  const handleMemberChange = (selectedOptions) => {
    const members = (selectedOptions || []).map((opt) => ({
      ma_nv: opt.ma_nv,
      ho_ten: opt.ho_ten,
    }));

    setForm((prev) => ({
      ...prev,
      member: members,
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((f) => ({
      ...f,
      [name]: value,
    }));
  };

  const handleSubmit = async () => {
    if (
      !form.ma_nv ||
      !form.ho_ten ||
      !form.phong_ban ||
      !form.muc_dich ||
      !form.lo_trinh ||
      !form.tg_yeu_cau
    ) {
      toast.error("Vui lòng nhập đủ thông tin bắt buộc");
      return;
    }

    const payload = {
      ...form,
      member: form.member, // 👈 child table
    };

    console.log("Submitting payload", payload);

    try {
      const res = await fetch("https://apps.htmp.vn:444/api/resource/Dieu xe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error();

      toast.success("Đã gửi đăng ký điều xe");

      setForm({
        ma_nv: "",
        ho_ten: "",
        phong_ban: "",
        member: [],
        muc_dich: "",
        lo_trinh: "",
        tg_yeu_cau: "",
        tg_ve_dk: "",
        dung_cu: "",
        khu_vuc: "",
        duyet_gap: 0,
      });

      navigate("/dieu-xe");
    } catch {
      toast.error("Lỗi khi gửi đăng ký");
    }
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: checked ? 1 : 0,
    }));
  };

  return (
    <div className={dieuXeShell}>
      <div className={`mx-auto max-w-5xl ${dieuXeCard} overflow-hidden`}>
        <div className="bg-gradient-to-r from-sky-500 to-emerald-500 px-6 py-6 text-white">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Đăng ký điều xe</h2>
            <div className="flex gap-2">
              <Link to="/dieu-xe" className={dieuXeSecondaryButton}>
                Quay lại
              </Link>
              <button onClick={handleSubmit} className={dieuXePrimaryButton}>
                Lưu
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-5 p-6 md:grid-cols-2">
          {/* 👇 Người tạo */}
          <div>
            <div className="mb-2 font-semibold">
              Người đăng ký <span className="text-red-500">*</span>
            </div>
            <Select
              styles={dieuXeSelectStyles}
              options={nvOpt}
              placeholder="Chọn nhân viên"
              value={nvOpt.find((o) => o.value === form.ma_nv) || null}
              onChange={handleOwnerChange}
              isClearable
            />
          </div>

          <div>
            <div className="mb-2 font-semibold">Họ tên</div>
            <input
              value={form.ho_ten}
              readOnly
              className={dieuXeReadOnlyInput}
            />
          </div>

          <div>
            <div className="mb-2 font-semibold">Phòng ban</div>
            <input
              value={form.phong_ban}
              readOnly
              className={dieuXeReadOnlyInput}
            />
          </div>

          {/* 👇 Member */}
          <div>
            <div className="mb-2 font-semibold">Người đi công tác</div>
            <Select
              styles={dieuXeSelectStyles}
              options={nvOpt}
              isMulti
              placeholder="Chọn người đi cùng"
              value={nvOpt.filter((opt) =>
                form.member.some((m) => m.ma_nv === opt.value)
              )}
              onChange={handleMemberChange}
            />
          </div>

          <div className="md:col-span-2">
            <div className="mb-2 font-semibold">Mục đích</div>
            <textarea
              name="muc_dich"
              value={form.muc_dich}
              onChange={handleChange}
              className={dieuXeInput}
              rows="3"
            />
          </div>

          <div>
            <div className="mb-2 font-semibold">Lộ trình</div>
            <input
              name="lo_trinh"
              value={form.lo_trinh}
              onChange={handleChange}
              className={dieuXeInput}
            />
          </div>

          <div>
            <div className="mb-2 font-semibold">Dụng cụ mang theo</div>
            <input
              name="dung_cu"
              value={form.dung_cu}
              onChange={handleChange}
              className={dieuXeInput}
            />
          </div>

          <div>
            <div className="mb-2 font-semibold">TG yêu cầu</div>
            <input
              type="datetime-local"
              name="tg_yeu_cau"
              value={form.tg_yeu_cau}
              onChange={handleChange}
              className={dieuXeInput}
            />
          </div>

          <div>
            <div className="mb-2 font-semibold">TG về dự kiến</div>
            <input
              type="datetime-local"
              name="tg_ve_dk"
              value={form.tg_ve_dk}
              onChange={handleChange}
              className={dieuXeInput}
            />
          </div>

          <div>
            <div className="mb-2 font-semibold">
              Khu vực (Sản xuất)
            </div>

            <select
              value={form.khu_vuc}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  khu_vuc: e.target.value,
                }))
              }
              className={dieuXeInput}
            >
              {khuVucOptions.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div className="">
            <label className="flex items-center gap-3 font-semibold cursor-pointer">
              <input
                type="checkbox"
                name="duyet_gap"
                checked={form.duyet_gap === 1}
                onChange={handleCheckboxChange}
                className="h-4 w-4"
              />
              Duyệt gấp
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddTrip;
