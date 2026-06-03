import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Select from "react-select";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  dieuXeCard,
  dieuXeInput,
  dieuXePrimaryButton,
  dieuXeReadOnlyInput,
  dieuXeSecondaryButton,
  dieuXeSelectStyles,
  dieuXeShell,
} from "../ui";

const EditTrip = () => {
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
    trang_thai: "",
    duyet_gap: 0,
  });
  const [nvOpt, setNvOpt] = useState([]);
  const { name } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (name) fetchDetail();
  }, [name]);
  const normalizeMembers = (members = []) => {
    if (!Array.isArray(members)) return [];

    return members.map((m) => ({
      ma_nv: m.ma_nv || m.member || m.name || "",
      ho_ten: m.ho_ten || m.ho_va_ten || m.full_name || "",
    }));
  };
  const fetchDetail = async () => {
    try {
      const res = await fetch(
        `https://apps.htmp.vn:444/api/resource/Dieu xe/${name}`,
        {
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
        }
      );

      const rs = await res.json();
      const data = rs.data;

      setForm({
        ma_nv: data.ma_nv || "",
        ho_ten: data.ho_ten || "",
        phong_ban: data.phong_ban || "",
        member: normalizeMembers(data.member),
        muc_dich: data.muc_dich || "",
        lo_trinh: data.lo_trinh || "",
        tg_yeu_cau: data.tg_yeu_cau ? data.tg_yeu_cau.slice(0, 16) : "",
        tg_ve_dk: data.tg_ve_dk ? data.tg_ve_dk.slice(0, 16) : "",
        dung_cu: data.dung_cu || "",
        trang_thai: data.trang_thai || "",
        duyet_gap: data.duyet_gap || 0,
      });
    } catch (err) {
      console.error("Lỗi load detail", err);
      toast.error("Không tải được dữ liệu");
    }
  };
  const isLocked =
    form.trang_thai === "Duyệt" || form.trang_thai === "Hoàn thành";

  const fetchNv = async () => {
    try {
      const res = await fetch(
        `https://apps.htmp.vn:444/api/resource/HCNS - QL Nhan su?limit=5000&fields=["name","ho_va_ten","phong_ban","bo_phan"]`
      );
      const rs = await res.json();

      const options = rs.data.map((nv) => ({
        value: nv.name,
        label: `${nv.name} - ${nv.ho_va_ten}`,
        ma_nv: nv.name,
        ho_ten: nv.ho_va_ten,
        phong_ban: nv.phong_ban,
        data: nv,
      }));

      setNvOpt(options);
    } catch (err) {
      console.error("Lỗi fetch NV", err);
    }
  };

  useEffect(() => {
    fetchNv();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((f) => ({
      ...f,
      [name]: type === "checkbox" ? (checked ? 1 : 0) : value,
    }));
  };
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

  const handleSubmit = async () => {
    if (isLocked) {
      toast.error("Phiếu đã Duyệt hoặc Hoàn thành, không được chỉnh sửa");
      return;
    }

    if (
      !form.ma_nv ||
      !form.ho_ten ||
      !form.phong_ban ||
      !form.muc_dich ||
      !form.tg_yeu_cau
    ) {
      toast.error("Vui lòng nhập đủ thông tin bắt buộc");
      return;
    }

    const payload = {
      ...form,
      member: Array.isArray(form.member)
        ? form.member
            .filter((m) => m.ma_nv || m.ho_ten)
            .map((m) => ({
              ma_nv: m.ma_nv || "",
              ho_ten: m.ho_ten || "",
            }))
        : [],
    };

    try {
      const res = await fetch(
        `https://apps.htmp.vn:444/api/resource/Dieu xe/${name}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        console.error("Lỗi cập nhật:", errorData);
        throw new Error();
      }

      toast.success("Cập nhật thành công");
      navigate("/dieu-xe");
    } catch {
      toast.error("Lỗi khi cập nhật");
    }
  };

  return (
    <div className={dieuXeShell}>
      <div className={`mx-auto max-w-5xl ${dieuXeCard} overflow-hidden`}>
        <div className="bg-[linear-gradient(135deg,_rgba(251,191,36,0.92),_rgba(249,115,22,0.88),_rgba(236,72,153,0.84))] px-6 py-6 text-white md:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-sm font-semibold uppercase tracking-[0.24em] text-amber-50/90">
                Edit Trip
              </div>
              <h2 className="mt-2 text-3xl font-black">
                Chỉnh sửa yêu cầu điều xe
              </h2>
              <p className="mt-2 text-sm text-white/90">
                Giữ nguyên luồng nghiệp vụ, chỉ cập nhật thông tin khi phiếu còn
                cho phép sửa.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/dieu-xe" className={dieuXeSecondaryButton}>
                Quay lại
              </Link>
              <button
                onClick={handleSubmit}
                disabled={isLocked}
                className={
                  isLocked
                    ? "inline-flex items-center justify-center rounded-2xl bg-white/35 px-5 py-3 text-sm font-semibold text-white/80"
                    : dieuXePrimaryButton
                }
              >
                Lưu
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-5 p-6 md:grid-cols-2 md:p-8">
          <div>
            <div className="mb-2 text-sm font-semibold text-slate-700">
              Mã NV <span className="text-rose-500">*</span>
            </div>
            <Select
              styles={dieuXeSelectStyles}
              options={nvOpt}
              placeholder="Chọn mã nhân viên"
              value={nvOpt.find((o) => o.value === form.ma_nv) || null}
              onChange={(selected) => {
                const nv = selected?.data;
                setForm((prev) => ({
                  ...prev,
                  ma_nv: nv?.name || "",
                  ho_ten: nv?.ho_va_ten || "",
                  phong_ban: nv?.phong_ban || "",
                }));
              }}
              isClearable
            />
          </div>

          <div>
            <div className="mb-2 text-sm font-semibold text-slate-700">
              Họ tên
            </div>
            <input
              value={form.ho_ten}
              readOnly
              className={dieuXeReadOnlyInput}
            />
          </div>

          <div>
            <div className="mb-2 text-sm font-semibold text-slate-700">
              Phòng ban
            </div>
            <input
              value={form.phong_ban}
              readOnly
              className={dieuXeReadOnlyInput}
            />
          </div>

          <div>
            <div className="mb-2 text-sm font-semibold text-slate-700">
              Thành viên
            </div>
            <Select
              styles={dieuXeSelectStyles}
              options={nvOpt}
              isMulti
              placeholder="Chọn người đi cùng"
              value={nvOpt.filter((opt) =>
                form.member?.some((m) => m.ma_nv === opt.value)
              )}
              onChange={handleMemberChange}
            />
          </div>

          <div className="md:col-span-2">
            <div className="mb-2 text-sm font-semibold text-slate-700">
              Mục đích
            </div>
            <input
              name="muc_dich"
              value={form.muc_dich}
              onChange={handleChange}
              placeholder="Mục đích đi"
              className={dieuXeInput}
            />
          </div>

          <div>
            <div className="mb-2 text-sm font-semibold text-slate-700">
              Lộ trình
            </div>
            <input
              name="lo_trinh"
              value={form.lo_trinh}
              onChange={handleChange}
              placeholder="Lộ trình"
              className={dieuXeInput}
            />
          </div>

          <div>
            <div className="mb-2 text-sm font-semibold text-slate-700">
              Dụng cụ
            </div>
            <input
              name="dung_cu"
              value={form.dung_cu}
              onChange={handleChange}
              placeholder="Dụng cụ"
              className={dieuXeInput}
            />
          </div>

          <div>
            <div className="mb-2 text-sm font-semibold text-slate-700">
              TG yêu cầu
            </div>
            <input
              type="datetime-local"
              name="tg_yeu_cau"
              value={form.tg_yeu_cau}
              onChange={handleChange}
              className={dieuXeInput}
            />
          </div>
          <div>
            <div className="mb-2 text-sm font-semibold text-slate-700">
              TG về dự kiến
            </div>
            <input
              type="datetime-local"
              name="tg_ve_dk"
              value={form.tg_ve_dk}
              onChange={handleChange}
              className={dieuXeInput}
            />
          </div>
          <div className="md:col-span-2">
            <label className="flex items-center gap-3 text-sm font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                name="duyet_gap"
                checked={form.duyet_gap === 1}
                onChange={handleChange}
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

export default EditTrip;
