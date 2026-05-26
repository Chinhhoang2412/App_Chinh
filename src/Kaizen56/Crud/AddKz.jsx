import React, { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Select from "react-select";
import { boPhanOptions } from "./data";

// Danh sách tùy chọn chi tiết cho ô Chi phí
const chiPhiOptions = [
  { value: 0, label: "0 (Không giảm chi phí)" },
  { value: 1, label: "1 (< 500.000 vnđ/tháng)" },
  { value: 2, label: "2 (500.000 - dưới 1 triệu vnđ/tháng)" },
  { value: 4, label: "4 (1 triệu - dưới 2 triệu vnđ/tháng)" },
  { value: 6, label: "6 (2 triệu - dưới 3 triệu vnđ/tháng)" },
  { value: 10, label: "10 (3 triệu - dưới 5 triệu vnđ/tháng)" },
  { value: 15, label: "15 (5 triệu - dưới 7 triệu vnđ/tháng)" },
  { value: 20, label: "20 (7 triệu - dưới 10 triệu vnđ/tháng)" },
  { value: 25, label: "25 (10 triệu - dưới 15 triệu vnđ/tháng)" },
  { value: 35, label: "35 (15 triệu - dưới 20 triệu vnđ/tháng)" },
  { value: 40, label: "40 (≥ 20 triệu vnđ/tháng)" },
];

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

  // State quản lý Modal và Zoom ảnh
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [activePasteField, setActivePasteField] = useState("");
  const pasteRef = useRef(null);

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

  useEffect(() => {
    const handlePaste = async (e) => {
      if (!activePasteField) return;

      const items = e.clipboardData?.items;
      if (!items) return;

      for (let item of items) {
        if (item.type.indexOf("image") !== -1) {
          const file = item.getAsFile();

          if (file) {
            try {
              await uploadImage(file, activePasteField);
              toast.success("Dán ảnh thành công!");
            } catch (err) {
              console.error(err);
              toast.error("Dán ảnh thất bại!");
            }
          }

          break;
        }
      }
    };

    window.addEventListener("paste", handlePaste);

    return () => {
      window.removeEventListener("paste", handlePaste);
    };
  }, [activePasteField]);

  const fetchNv = async () => {
    try {
      const response = await fetch("https://ungdung.htmp.vn/api/dsnvall/");
      const result = await response.json();
      const options = result.map((item) => ({
        value: item.manv,
        label: item.manv,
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

  const handleResize = (e) => {
    e.target.style.height = "auto";
    e.target.style.height = `${e.target.scrollHeight}px`;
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
    ];
    for (let field of requiredFields) {
      if (!formData[field]) {
        toast.error(`Vui lòng nhập đầy đủ thông tin !`);
        return;
      }
    }

    if (formData.rank === "") {
      toast.error("Chưa điền số điểm !");
      return;
    }

    if (
      formData.total >= 3 &&
      (!formData.giam_chi_phi || formData.giam_chi_phi === 0)
    ) {
      toast.error("Rank B trở lên thì phải nhập chi phí!");
      return;
    }

    if (formData.done === 0 && !tempImg.anh_truoc) {
      toast.error("Chưa thực hiện phải có ảnh trước!");
      return;
    }

    if (formData.done === 1 && !tempImg.anh_sau) {
      toast.error("Đã thực hiện phải có ảnh sau!");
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

  return (
    <div className=" mx-auto p-6 bg-white rounded shadow space-y-2 relative">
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
          Gửi
        </button>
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
                  ma_nv: nv.manv,
                  ho_ten: nv.hovaten,
                  phong_ban: nv.phongban,
                  bo_phan: nv.bophan,
                  chuc_danh: nv.chucdanh,
                }));
              }}
              value={nvOpt.find((opt) => opt.value === formData.ma_nv) || null}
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
              onChange={handleChange}
              placeholder="Họ tên"
              className="p-2 w-full border rounded"
            />
          </div>

          <div>
            <div>Chức danh:</div>
            <input
              type="text"
              name="chuc_danh"
              value={formData.chuc_danh}
              className="p-2 w-full border rounded"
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
              className="p-2 w-full border rounded"
            />
          </div>
          <div>
            <div>Phòng ban:</div>
            <input
              type="text"
              name="phong_ban"
              value={formData.phong_ban}
              className="p-2 w-full border rounded"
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
            <div>Mã khuôn/Vị trí:</div>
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
              BP được áp dụng<span className="text-red-500">*</span>:
            </div>
            <Select
              options={boPhanOptions}
              value={
                boPhanOptions.find((opt) => opt.value === formData.vi_tri) ||
                null
              }
              onChange={(selected) =>
                setFormData((prev) => ({
                  ...prev,
                  vi_tri: selected ? selected.value : "",
                }))
              }
              isClearable
              placeholder="Chọn bộ phận áp dụng"
              className="w-full"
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

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block font-medium">
            Ảnh trước cải tiến <span className="text-red-500">*</span>:
          </label>

          <div
            onClick={() => setActivePasteField("anh_truoc")}
            className={`border-2 border-dashed rounded p-3 cursor-pointer transition ${
              activePasteField === "anh_truoc"
                ? "border-blue-500 bg-blue-50"
                : "border-gray-300"
            }`}
          >
            <div className="text-sm text-gray-500 mb-2">
              Click vào đây rồi Ctrl + V để dán ảnh
            </div>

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
        </div>

        <div>
          <label className="block font-medium">
            Ảnh sau cải tiến <span className="text-red-500">*</span>:
          </label>

          <div
            onClick={() => setActivePasteField("anh_sau")}
            className={`border-2 border-dashed rounded p-3 cursor-pointer transition ${
              activePasteField === "anh_sau"
                ? "border-blue-500 bg-blue-50"
                : "border-gray-300"
            }`}
          >
            <div className="text-sm text-gray-500 mb-2">
              Click vào đây rồi Ctrl + V để dán ảnh
            </div>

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
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <div>
            Vấn đề <span className="text-red-500">*</span>:
          </div>
          <textarea
            name="van_de"
            value={formData.van_de}
            onChange={handleChange}
            onInput={handleResize}
            rows={2}
            placeholder="Vấn đề"
            className="p-2 w-full border rounded resize-none overflow-hidden"
          />
        </div>
        <div>
          <div>
            Giải pháp <span className="text-red-500">*</span>:
          </div>
          <textarea
            name="giai_phap"
            value={formData.giai_phap}
            onChange={handleChange}
            onInput={handleResize}
            rows={2}
            placeholder="Giải pháp"
            className="p-2 w-full border rounded resize-none overflow-hidden"
          />
        </div>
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
          <div>Giảm chi phí (vnđ) :</div>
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
            onInput={handleResize}
            rows={2}
            placeholder=""
            className="p-2 w-full border rounded resize-none overflow-hidden"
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
        {/* Khối Chi Phí có chứa nút Xem chi tiết */}
        <div className="flex flex-col justify-start">
          <div className="flex items-center gap-1">
            <div>Chi phí: </div>
            <select
              disabled={!isDone}
              name="chi_phi"
              value={formData.chi_phi}
              onChange={handleChange}
              className="p-2 w-full border rounded"
            >
              {chiPhiOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          {/* Nút bấm mở modal */}
          <span
            onClick={() => setIsModalOpen(true)}
            className="text-blue-500 underline text-sm mt-1 ml-auto cursor-pointer hover:text-blue-700 transition-colors"
          >
            Xem chi tiết
          </span>
        </div>

        <div className="flex items-start gap-1 mt-1">
          <div className="mt-1">Nhân sự: </div>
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

        <div className="flex items-start gap-1 mt-1">
          <div className="mt-1">Sáng tạo: </div>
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
        <div className="flex items-start gap-1 mt-1">
          <div className="mt-1">Nỗ lực: </div>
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
        <div className="flex items-start gap-1 mt-1">
          <div className="mt-1">Phạm vi: </div>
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

      {/* MODAL HIỂN THỊ ẢNH VỚI ZOOM */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 transition-opacity p-4"
          onClick={() => {
            setIsModalOpen(false);
            setIsZoomed(false); // Reset zoom khi đóng
          }}
        >
          <div
            className="relative bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] overflow-auto flex flex-col"
            onClick={(e) => e.stopPropagation()} // Click vào nền trắng không bị đóng modal
          >
            {/* Thanh tiêu đề chứa nút Đóng cố định bên trên */}
            <div className="sticky top-0 right-0 w-full flex justify-end p-2 bg-white/90 z-10 border-b border-gray-100">
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setIsZoomed(false);
                }}
                className="bg-red-500 hover:bg-red-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold"
              >
                &times;
              </button>
            </div>

            {/* Vùng chứa ảnh với logic thay đổi con trỏ và kích thước */}
            <div className="p-4 w-full flex justify-center items-start overflow-auto">
              <img
                src="/tieuchimoi.png"
                alt="Tiêu chí đánh giá"
                className={`transition-all duration-300 origin-top ${
                  isZoomed
                    ? "cursor-zoom-out w-[200%] sm:w-[150%] max-w-none"
                    : "cursor-zoom-in w-full max-w-full"
                }`}
                onClick={(e) => {
                  e.stopPropagation(); // Ngăn sự kiện click lan ra ngoài
                  setIsZoomed(!isZoomed);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddKz;
