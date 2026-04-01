import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Select from "react-select";
import { Link, useNavigate, useParams } from "react-router-dom";

const EditTrip = () => {
  const [form, setForm] = useState({
    ma_nv: "",
    ho_ten: "",
    phong_ban: "",
    member: "",
    muc_dich: "",
    lo_trinh: "",
    tg_yeu_cau: "",
    tg_ve_dk: "",
    dung_cu: "",
    trang_thai: "",
  });
  const [nvOpt, setNvOpt] = useState([]);
  const { name } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (name) fetchDetail();
  }, [name]);

  const fetchDetail = async () => {
    try {
      const res = await fetch(
        `http://apps.htmp.vn:8000/api/resource/Dieu xe/${name}`,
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
        member: data.member || "",
        muc_dich: data.muc_dich || "",
        lo_trinh: data.lo_trinh || "",
        tg_yeu_cau: data.tg_yeu_cau ? data.tg_yeu_cau.slice(0, 16) : "",
        tg_ve_dk: data.tg_ve_dk ? data.tg_ve_dk.slice(0, 16) : "",
        dung_cu: data.dung_cu || "",
        trang_thai: data.trang_thai || "",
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
        `http://apps.htmp.vn:8000/api/resource/HCNS - QL Nhan su?limit=5000&fields=["name","ho_va_ten","phong_ban","bo_phan"]`
      );
      const rs = await res.json();

      const options = rs.data.map((nv) => ({
        value: nv.name,
        label: nv.name,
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

    try {
      const res = await fetch(
        `http://apps.htmp.vn:8000/api/resource/Dieu xe/${name}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
          body: JSON.stringify(form),
        }
      );

      if (!res.ok) throw new Error();

      toast.success("Cập nhật thành công");
      navigate("/dieu-xe");
    } catch {
      toast.error("Lỗi khi cập nhật");
    }
  };

  return (
    <div className="mx-auto max-w-2xl p-6 bg-white rounded shadow">
      <div className="justify-between flex items-center">
        <div>
          <Link to="/dieu-xe" className="border p-2 rounded-md bg-gray-300 ">
            Quay lại
          </Link>
        </div>

        <h2 className="text-xl font-bold mb-4">Đăng ký xe</h2>
        <div>
          <button
            onClick={handleSubmit}
            disabled={isLocked}
            className={`w-full p-2 rounded text-white ${
              isLocked
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            Lưu
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 items-center gap-5">
        <div>
          <div>
            Mã NV <span className="text-red-500">*</span>
          </div>
          <Select
            options={nvOpt}
            placeholder="Chọn mã nhân viên"
            value={nvOpt.find((o) => o.value === form.ma_nv) || null}
            onChange={(selected) => {
              const nv = selected.data;
              setForm((prev) => ({
                ...prev,
                ma_nv: nv.name,
                ho_ten: nv.ho_va_ten,
                phong_ban: nv.phong_ban,
              }));
            }}
            isClearable
          />
        </div>

        <div>
          <div>Họ tên</div>
          <input
            value={form.ho_ten}
            readOnly
            className="w-full border p-2 rounded bg-gray-100"
          />
        </div>

        <div>
          <div>Phòng ban</div>
          <input
            value={form.phong_ban}
            readOnly
            className="w-full border p-2 rounded bg-gray-100"
          />
        </div>

        <div>
          <div>Thành viên:</div>
          <input
            name="member"
            value={form.member}
            onChange={handleChange}
            placeholder="Người tham gia"
            className="w-full border p-2 rounded"
          />
        </div>

        <div className="col-span-2">
          <div>Mục đích:</div>
          <input
            name="muc_dich"
            value={form.muc_dich}
            onChange={handleChange}
            placeholder="Mục đích đi"
            className="w-full border p-2 rounded"
          />
        </div>

        <div>
          <div>Lộ trình:</div>
          <input
            name="lo_trinh"
            value={form.lo_trinh}
            onChange={handleChange}
            placeholder="Lộ trình"
            className="w-full border p-2 rounded"
          />
        </div>

        <div>
          <div>Dụng cụ:</div>
          <input
            name="dung_cu"
            value={form.dung_cu}
            onChange={handleChange}
            placeholder="Dụng cụ"
            className="w-full border p-2 rounded"
          />
        </div>

        <div>
          <div>TG yêu cầu:</div>
          <input
            type="datetime-local"
            name="tg_yeu_cau"
            value={form.tg_yeu_cau}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          />
        </div>
        <div>
          <div>TG về dự kiến:</div>
          <input
            type="datetime-local"
            name="tg_ve_dk"
            value={form.tg_ve_dk}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          />
        </div>
      </div>
    </div>
  );
};

export default EditTrip;
