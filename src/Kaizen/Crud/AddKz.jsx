import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Select from "react-select";

const AddKz = () => {
  const [formData, setFormData] = useState({
    ngay: "",
    ma_nv: "",
    chu_de: "",
    van_de: "",
    giai_phap: "",
    loi_ich: "",
    dau_tu: 0,

    giam_nhan_su: "",
    giam_chi_phi: "",
    giam_time: "",
    giam_dien_tich: "",

    nhan_rong: "",
    hieu_qua: "",
    anh_truoc: "",
    anh_sau: "",

    chi_phi: 0,
    hieu_suat: 0,
    nhan_su: 0,
    moi_truong: 0,
    an_toan: 0,
    chat_luong: 0,
    y_tuong: 0,
    sang_tao: 0,
    no_luc: 0,
    pham_vi: 0,
    total: 0,
    rank: "",
    done: 0,

    vi_tri: "",
    ma_sp: "",
    ma_khuon: "",
    ho_ten: "",
    phong_ban: "",
    chuc_danh: "",
    bo_phan: "",
  });

  const [tempImg, setTempImg] = useState({ anh_truoc: "", anh_sau: "" });
  const [nvOpt, setNvOpt] = useState([]);

  const isDone = formData.done === 1;

  const navigate = useNavigate();

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    setFormData((prev) => ({
      ...prev,
      ngay: today,
    }));
    fetchNv();
  }, []);

  const fetchNv = async () => {
    try {
      const response = await fetch(
        `https://apps.htmp.vn:444/api/resource/HCNS - QL Nhan su?limit=5000&fields=["name","ho_va_ten","phong_ban","bo_phan","chuc_danh"]`
      );
      const result = await response.json();
      const options = result.data.map((item) => ({
        value: item.name,
        label: item.name,
        data: item,
      }));
      setNvOpt(options);
    } catch (err) {
      console.error("Lỗi fetch danh sách NV:", err);
    }
  };

  const handleCheckboxChange = (e) => {
    const checked = e.target.checked ? 1 : 0;

    const resetScores = {
      chi_phi: 0,
      hieu_suat: 0,
      nhan_su: 0,
      moi_truong: 0,
      an_toan: 0,
      chat_luong: 0,
      y_tuong: 0,
      sang_tao: 0,
      no_luc: 0,
      pham_vi: 0,
      total: 0,
      rank: "",
    };

    setFormData((prev) => ({
      ...prev,
      done: checked,
      ...resetScores,
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    const isScoreField = [
      "chi_phi",
      "hieu_suat",
      "nhan_su",
      "moi_truong",
      "an_toan",
      "chat_luong",
      "y_tuong",
      "sang_tao",
      "no_luc",
      "pham_vi",
    ].includes(name);

    const newValue = isScoreField ? parseInt(value || 0) : value;

    const updatedForm = { ...formData, [name]: newValue };

    if (isScoreField) {
      const total =
        updatedForm.chi_phi +
        updatedForm.hieu_suat +
        updatedForm.nhan_su +
        updatedForm.moi_truong +
        updatedForm.an_toan +
        updatedForm.chat_luong +
        updatedForm.y_tuong +
        updatedForm.sang_tao +
        updatedForm.no_luc +
        updatedForm.pham_vi;

      updatedForm.total = total;
      updatedForm.rank = getRank(total);
    }

    setFormData(updatedForm);
  };

  const getRank = (total) => {
    if (total <= 2) return "A";
    if (total <= 10) return "B";
    if (total <= 14) return "C";
    if (total <= 18) return "D";
    if (total <= 22) return "E";
    if (total <= 26) return "SA";
    if (total <= 30) return "SB";
    if (total <= 34) return "SC";
    if (total <= 39) return "SD";
    return "SE";
  };

  const uploadImage = async (file, fieldName) => {
    const body = new FormData();
    body.append("image", file);

    const res = await fetch("https://apps.htmp.vn:445/api/upload-temp-kaizen", {
      method: "POST",
      body,
    });

    const result = await res.json();
    setTempImg((prev) => ({ ...prev, [fieldName]: result.fileName }));
  };

  const handleSubmit = async () => {
    const requiredFields = [
      "ngay",
      "ma_nv",
      "phong_ban",
      "ho_ten",
      "chu_de",
      "van_de",
      "giai_phap",
      "vi_tri",
      "rank",
    ];

    for (let field of requiredFields) {
      if (!formData[field]) {
        toast.error(`Vui lòng nhập đầy đủ thông tin !`);
        return;
      }
    }

    const hasBenefit =
      formData.giam_nhan_su ||
      formData.giam_chi_phi ||
      formData.giam_time ||
      formData.giam_dien_tich ||
      formData.loi_ich;

    if (!hasBenefit) {
      toast.error("Chưa có Lợi ích cải tiến!");
      return;
    }
    if (formData.rank !== "A" && !formData.giam_chi_phi) {
      toast.error("Rank này bắt buộc nhập giảm chi phí!");
      return;
    }
    if (formData.done === 1 && !formData.anh_sau && !tempImg.anh_sau) {
      toast.error("Đã thực hiện thì phải có ảnh sau cải tiến!");
      return;
    }
    if (formData.done !== 1 && !formData.anh_truoc && !tempImg.anh_truoc) {
      toast.error("Chưa thực hiện thì phải có ảnh trước cải tiến!");
      return;
    }

    try {
      const commitImg = async (fileName) => {
        if (!fileName) return "";
        const res = await fetch(
          "https://apps.htmp.vn:445/api/commit-kaizen-image",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fileName }),
          }
        );
        const result = await res.json();
        return result.imagePath;
      };

      const anhTruocUrl = await commitImg(tempImg.anh_truoc);
      const anhSauUrl = await commitImg(tempImg.anh_sau);

      const finalData = {
        ...formData,
        anh_truoc: anhTruocUrl,
        anh_sau: anhSauUrl,
        tp_duyet: "Chờ duyệt",
      };

      const apiUrl = `https://apps.htmp.vn:444/api/resource/Kaizen`;
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(finalData),
      });

      navigate("/kaizen");
      toast.success("Tạo thành công!");
    } catch (err) {
      toast.error("Có lỗi xảy ra khi gửi dữ liệu.");
      console.error(err);
    }
  };
  const readonlyClass =
    "p-2 w-full border rounded bg-gray-100 text-gray-600 cursor-not-allowed";
  return (
    <div className=" mx-auto p-6 bg-white rounded shadow space-y-2">
      <div className="flex justify-between">
        <Link to="/kaizen">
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
        <h2 className="text-2xl font-bold text-center">Thêm Kaizen</h2>

        <button
          onClick={handleSubmit}
          className="bg-blue-600 text-white px-6 py-2 rounded"
        >
          Lưu
        </button>
      </div>
      <div className="relative border rounded-lg p-4 mb-8">
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white px-4 text-lg font-semibold text-gray-700">
          Thông tin & nội dung cải tiến
        </div>
        <div className="grid grid-cols-5 gap-4">
          <div>
            <div>
              <div>
                Ngày <span className="text-red-500">*</span>:
              </div>
              <input
                type="date"
                name="ngay"
                value={formData.ngay}
                onChange={handleChange}
                placeholder="Ngày"
                className="p-2 w-full border rounded"
              />
            </div>
            <div>
              <div>
                Mã NV <span className="text-red-500">*</span>:
              </div>
              <Select
                options={nvOpt}
                onChange={(selected) => {
                  const nv = selected.data;
                  setFormData((prev) => ({
                    ...prev,
                    ma_nv: nv.name,
                    ho_ten: nv.ho_va_ten,
                    phong_ban: nv.phong_ban,
                    bo_phan: nv.bo_phan,
                    chuc_danh: nv.chuc_danh,
                  }));
                }}
                value={
                  nvOpt.find((opt) => opt.value === formData.ma_nv) || null
                }
                placeholder="Mã NV"
                className="w-full"
              />
            </div>
          </div>
          <div>
            <div>
              <div>Họ tên:</div>
              <input
                type="text"
                name="ho_ten"
                value={formData.ho_ten}
                className={readonlyClass}
                readOnly
              />
            </div>

            <div>
              <div>Chức danh:</div>
              <input
                type="text"
                name="chuc_danh"
                value={formData.chuc_danh}
                className={readonlyClass}
                readOnly
              />
            </div>
          </div>

          <div>
            <div>
              <div>Bộ phận:</div>
              <input
                type="text"
                name="bo_phan"
                value={formData.bo_phan}
                className={readonlyClass}
                readOnly
              />
            </div>
            <div>
              <div>Phòng ban:</div>
              <input
                type="text"
                name="phong_ban"
                value={formData.phong_ban}
                className={readonlyClass}
                readOnly
              />
            </div>
          </div>
          <div>
            <div>
              <div>Mã SP/Mã NVL:</div>
              <input
                type="text"
                name="ma_sp"
                value={formData.ma_sp}
                onChange={handleChange}
                placeholder="Mã SP"
                className="p-2 w-full border rounded"
              />
            </div>

            <div>
              <div>Mã khuôn:</div>
              <input
                type="text"
                name="ma_khuon"
                value={formData.ma_khuon}
                onChange={handleChange}
                placeholder="Mã Khuôn"
                className="p-2 w-full border rounded"
              />
            </div>
          </div>
          <div>
            <div>
              <div>
                Vị trí <span className="text-red-500">*</span>:
              </div>
              <input
                type="text"
                name="vi_tri"
                value={formData.vi_tri}
                onChange={handleChange}
                placeholder="Vị trí"
                className="p-2 w-full border rounded"
              />
            </div>
            <div className="">
              <div>Nhân rộng:</div>
              <select
                name="nhan_rong"
                value={formData.nhan_rong}
                onChange={handleChange}
                placeholder="Lợi ích"
                className="p-2 w-full border rounded"
              >
                <option value="">-- Chọn mức nhân rộng --</option>
                <option value="Nhóm">Nhóm</option>
                <option value="Phòng ban">Phòng ban</option>
                <option value="Công ty">Công ty</option>
              </select>
            </div>
          </div>

          <div className="col-span-4">
            <div>
              Chủ đề <span className="text-red-500">*</span>:
            </div>
            <input
              type="text"
              name="chu_de"
              value={formData.chu_de}
              onChange={handleChange}
              placeholder="Chủ đề"
              className="p-2 w-full border rounded"
            />
          </div>

          <div>
            <div>
              Hạng mục <span className="text-red-500">*</span>:
            </div>
            <select
              name="hieu_qua"
              value={formData.hieu_qua}
              onChange={handleChange}
              className="p-2 w-full border rounded"
            >
              <option value="">-- Chọn hạng mục --</option>
              <option value="5S">5S</option>
              <option value="An toàn">An toàn</option>
              <option value="Môi trường">Môi trường</option>
              <option value="Chất lượng">Chất lượng</option>
              <option value="Chi phí">Chi phí</option>
              <option value="Nhân sự">Nhân sự</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-6 gap-4">
          <div>
            <label className="block font-medium">
              Ảnh trước cải tiến <span className="text-red-500">*</span>:
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => uploadImage(e.target.files[0], "anh_truoc")}
            />
            {tempImg.anh_truoc && (
              <img
                src={`https://apps.htmp.vn:445/temp-kaizen/${tempImg.anh_truoc}`}
                alt="Ảnh trước"
                className="h-20 mt-2"
              />
            )}
          </div>
          <div className="col-span-2">
            <div>
              Vấn đề <span className="text-red-500">*</span>:
            </div>
            <textarea
              name="van_de"
              value={formData.van_de}
              onChange={handleChange}
              placeholder="Vấn đề"
              className="p-2 w-full border rounded"
              rows={7}
            />
          </div>
          <div>
            <label className="block font-medium">
              Ảnh sau cải tiến <span className="text-red-500">*</span>:
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => uploadImage(e.target.files[0], "anh_sau")}
            />
            {tempImg.anh_sau && (
              <img
                src={`https://apps.htmp.vn:445/temp-kaizen/${tempImg.anh_sau}`}
                alt="Ảnh sau"
                className="h-20 mt-2"
              />
            )}
          </div>
          <div className="col-span-2">
            <div>
              Giải pháp <span className="text-red-500">*</span>:
            </div>
            <textarea
              name="giai_phap"
              value={formData.giai_phap}
              onChange={handleChange}
              placeholder="Giải pháp"
              className="p-2 w-full border rounded"
              rows={7}
            />
          </div>
        </div>
      </div>
      <div className="p-2"></div>

      <div className="relative border rounded-lg p-4 mb-8">
        {/* Title nổi */}
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white px-4 text-lg font-semibold text-gray-700">
          Lợi ích
        </div>
        <div className="grid grid-cols-4 gap-4">
          <div>
            <div>Giảm nhân sự (người):</div>
            <input
              type="number"
              name="giam_nhan_su"
              value={formData.giam_nhan_su}
              onChange={handleChange}
              placeholder="Giảm nhân sự"
              className="p-2 w-full border rounded"
            />
          </div>
          <div>
            <div>
              Giảm chi phí (vnđ) <span className="text-red-500">*</span>:
            </div>
            <input
              type="text"
              name="giam_chi_phi"
              value={
                formData.giam_chi_phi
                  ? formData.giam_chi_phi.toLocaleString()
                  : ""
              }
              onChange={(e) => {
                const rawValue = e.target.value.replace(/[^0-9]/g, "");
                const number = rawValue ? parseInt(rawValue, 10) : "";

                setFormData((prev) => ({
                  ...prev,
                  giam_chi_phi: number,
                }));
              }}
              placeholder="Giảm chi phí"
              className="p-2 w-full border rounded"
            />
          </div>
          <div>
            <div>Giảm thời gian (h) :</div>
            <input
              type="number"
              name="giam_time"
              value={formData.giam_time}
              onChange={handleChange}
              placeholder="Giảm thời gian"
              className="p-2 w-full border rounded"
            />
          </div>
          <div>
            <div>Giảm diện tích (m2) :</div>
            <input
              type="number"
              name="giam_dien_tich"
              value={formData.giam_dien_tich}
              onChange={handleChange}
              placeholder="Giảm diện tích"
              className="p-2 w-full border rounded"
            />
          </div>
          <div className="col-span-3">
            <div>Khác(5s,Môi trường,An toàn,...) :</div>
            <textarea
              name="loi_ich"
              value={formData.loi_ich}
              onChange={handleChange}
              placeholder=""
              className="p-2 w-full border rounded"
            />
          </div>
          <div>
            <div>Chi phí đầu tư (vnđ) :</div>
            <input
              type="text"
              name="dau_tu"
              value={formData.dau_tu ? formData.dau_tu.toLocaleString() : ""}
              onChange={(e) => {
                const rawValue = e.target.value.replace(/[^0-9]/g, "");
                const number = rawValue ? parseInt(rawValue, 10) : "";

                setFormData((prev) => ({
                  ...prev,
                  dau_tu: number,
                }));
              }}
              placeholder="Chi phí đầu tư"
              className="p-2 w-full border rounded"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-5">
        <div className="flex items-center gap-2 mt-2">
          <input
            type="checkbox"
            id="done"
            name="done"
            checked={formData.done === 1}
            onChange={handleCheckboxChange}
          />
          <label htmlFor="done" className="">
            Đã thực hiện
          </label>
        </div>
        <div className="flex items-center gap-1">
          <div>Ý tưởng: </div>
          <select
            disabled={isDone}
            name="y_tuong"
            value={formData.y_tuong}
            onChange={handleChange}
            className="p-2 w-full border rounded"
          >
            {[...Array(3).keys()].map((val) => (
              <option key={val} value={val}>
                {val}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-5 gap-4">
        <div className="flex items-center gap-1">
          <div>Chi phí: </div>
          <select
            disabled={!isDone}
            name="chi_phi"
            value={formData.chi_phi}
            onChange={handleChange}
            className="p-2 w-full border rounded"
          >
            {[0, 1, 2, 4, 6, 10, 15, 20, 25, 35, 40].map((val) => (
              <option key={val} value={val}>
                {val}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1">
          <div>Nhân sự: </div>
          <select
            disabled={!isDone}
            name="nhan_su"
            value={formData.nhan_su}
            onChange={handleChange}
            className="p-2 w-full border rounded"
          >
            {[0, 35, 40].map((val) => (
              <option key={val} value={val}>
                {val}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1">
          <div>Sáng tạo: </div>
          <select
            disabled={!isDone}
            name="sang_tao"
            value={formData.sang_tao}
            onChange={handleChange}
            className="p-2 w-full border rounded"
          >
            {[...Array(3).keys()].map((val) => (
              <option key={val} value={val}>
                {val}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-1">
          <div>Nỗ lực: </div>
          <select
            disabled={!isDone}
            name="no_luc"
            value={formData.no_luc}
            onChange={handleChange}
            className="p-2 w-full border rounded"
          >
            {[...Array(3).keys()].map((val) => (
              <option key={val} value={val}>
                {val}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-1">
          <div>Phạm vi: </div>
          <select
            disabled={!isDone}
            name="pham_vi"
            value={formData.pham_vi}
            onChange={handleChange}
            className="p-2 w-full border rounded"
          >
            {[...Array(3).keys()].map((val) => (
              <option key={val} value={val}>
                {val}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 font-bold text-lg">
        <div>Tổng điểm: {formData.total}</div>
        <div>Rank: {formData.rank}</div>
      </div>
    </div>
  );
};

export default AddKz;
