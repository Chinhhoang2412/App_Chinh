import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Zoom from "react-medium-image-zoom";
import "react-medium-image-zoom/dist/styles.css";
import { boPhanOptions } from "./data";
import Select from "react-select";

const EditKz = ({ name, onClose }) => {
  const [data, setData] = useState(null);
  const [edit, setEdit] = useState({});
  const [tempImg, setTempImg] = useState({
    anh_truoc: "",
    anh_sau: "",
  });
  const [user, setUser] = useState(null);
  const [activePasteField, setActivePasteField] = useState("");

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

  const handlePasteImage = async (e, fieldName) => {
    const items = e.clipboardData?.items || [];

    const imageItem = Array.from(items).find((i) =>
      i.type.startsWith("image/")
    );

    if (!imageItem) return;

    const file = imageItem.getAsFile();
    if (!file) return;

    await uploadImage(
      new File([file], `${fieldName}-${Date.now()}.png`, {
        type: file.type,
      }),
      fieldName
    );

    toast.success("Đã paste ảnh");
  };

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("employee"));
    setUser(storedUser);
  }, []);

  const fetchDetail = async () => {
    const response = await fetch(
      `https://apps.htmp.vn:444/api/resource/Kaizen/${name}`,
      {
        method: "GET",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
      }
    );
    const result = await response.json();
    setData(result.data);
    setEdit({ ...result.data, done: result.data.done || 0 });
  };

  useEffect(() => {
    if (name) fetchDetail();
  }, [name]);

  const handleChange = (field, value) => {
    const numericFields = [
      "chi_phi",
      "nhan_su",
      "y_tuong",
      "sang_tao",
      "no_luc",
      "pham_vi",
    ];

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

    let updatedEdit = {
      ...edit,
      [field]: numericFields.includes(field) ? parseInt(value || 0) : value,
    };

    if (field === "done") {
      numericFields.forEach((key) => {
        updatedEdit[key] = 0;
      });
    }

    const total = numericFields.reduce(
      (sum, key) => sum + parseInt(updatedEdit[key] || 0),
      0
    );
    const rank = getRank(total);

    setEdit({ ...updatedEdit, total, rank });
  };

  const handleSave = async () => {
    if (!canEdit) {
      toast.warning("Bạn không có quyền chỉnh sửa cải tiến này!");
      return;
    }
    if (data.tp_duyet === "Duyệt") {
      toast.warning("Không thể chỉnh sửa vì cải tiến đã được duyệt.");
      return;
    }
    const scoreFields = [
      "chi_phi",
      "nhan_su",
      "y_tuong",
      "sang_tao",
      "no_luc",
      "pham_vi",
    ];

    const total = scoreFields.reduce(
      (sum, key) => sum + Number(edit[key] || 0),
      0
    );

    const giamChiPhi = Number(String(edit.giam_chi_phi || 0).replace(/,/g, ""));

    if (total > 2 && giamChiPhi <= 0) {
      toast.warning("Tổng điểm > 3 thì phải nhập giảm chi phí lớn hơn 0!");
      return;
    }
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

    const response = await fetch(
      `https://apps.htmp.vn:444/api/resource/Kaizen/${name}`,
      {
        method: "PUT",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ngay: edit.ngay,
          chi_phi: edit.chi_phi,
          nhan_su: edit.nhan_su,
          y_tuong: edit.y_tuong,
          sang_tao: edit.sang_tao,
          no_luc: edit.no_luc,
          pham_vi: edit.pham_vi,
          total: edit.total,
          rank: edit.rank,
          hieu_qua: edit.hieu_qua,
          giam_nhan_su: edit.giam_nhan_su,
          giam_chi_phi: edit.giam_chi_phi,
          giam_time: edit.giam_time,
          giam_dien_tich: edit.giam_dien_tich,
          chu_de: edit.chu_de,
          van_de: edit.van_de,
          giai_phap: edit.giai_phap,
          loi_ich: edit.loi_ich,
          dau_tu: edit.dau_tu,
          vi_tri: edit.vi_tri,
          ma_khuon: edit.ma_khuon,
          ma_sp: edit.ma_sp,
          nhan_rong: edit.nhan_rong,

          anh_truoc: anhTruocUrl || data.anh_truoc,
          anh_sau: anhSauUrl || data.anh_sau,
        }),
      }
    );
    if (response.ok) {
      toast.success("Đã lưu thành công!");
      onClose();
    } else {
      toast.error("Lỗi khi lưu!");
    }
  };

  const isDone = edit?.done === 1;

  const formatCurrency = (value) => {
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  const unformatCurrency = (formattedValue) => {
    const raw = formattedValue.replace(/,/g, "");
    return parseInt(raw || 0);
  };

  const normalize = (str) => (str || "").toString().trim().toUpperCase();

  const canEdit =
    user &&
    data &&
    (normalize(user.ma_nv) === normalize(data.ma_nv) ||
      ["TRƯỞNG PHÒNG", "PHÓ PHÒNG", "GIÁM SÁT", "GIÁM SÁT CẤP CAO"].includes(
        normalize(user.chuc_danh)
      ));

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg max-w-7xl w-full relative overflow-y-auto max-h-[90vh]">
        <button className="absolute top-2 right-2 text-xl" onClick={onClose}>
          ✖
        </button>
        <div className="grid grid-cols-5 gap-2 p-2 ">
          <div>
            <strong>Ngày:</strong>
            <input
              type="date"
              value={edit?.ngay || ""}
              onChange={(e) => handleChange("ngay", e.target.value)}
              className="border w-1/2 rounded p-1 "
            />
          </div>

          <div>
            <strong>Họ tên:</strong> {data?.ho_ten}
          </div>

          <div>
            <strong>Bộ phận:</strong> {data?.bo_phan}
          </div>

          <div className="flex items-center gap-1">
            <label className="block font-semibold">BP được áp dụng:</label>
            <Select
              options={boPhanOptions}
              value={
                boPhanOptions.find((opt) => opt.value === edit?.vi_tri) || null
              }
              onChange={(selected) =>
                handleChange("vi_tri", selected ? selected.value : "")
              }
              isClearable
              className="w-full"
            />
          </div>

          <div className="flex items-center gap-1">
            <label className="block font-semibold">Mã khuôn/Vị trí:</label>
            <input
              type="text"
              value={edit?.ma_khuon || ""}
              onChange={(e) => handleChange("ma_khuon", e.target.value)}
              className="border w-1/2 rounded p-1 "
            />
          </div>

          <div>
            <strong>Mã NV:</strong> {data?.ma_nv}
          </div>
          <div>
            <strong>Chức danh:</strong> {data?.chuc_danh}
          </div>

          <div>
            <strong>Phòng ban:</strong> {data?.phong_ban}
          </div>

          <div className="flex items-center gap-1">
            <label className="block font-semibold">Nhân rộng:</label>
            <select
              value={edit?.nhan_rong || ""}
              onChange={(e) => handleChange("nhan_rong", e.target.value)}
              className="border w-1/2 rounded p-1 "
            >
              <option value="">-- Chọn --</option>
              <option value="Nhóm">Nhóm</option>
              <option value="Phòng ban">Phòng ban</option>
              <option value="Công ty">Công ty</option>
            </select>
          </div>

          <div className="flex items-center gap-1">
            <label className="block font-semibold">Mã SP/Mã NVL:</label>
            <input
              type="text"
              value={edit?.ma_sp || ""}
              onChange={(e) => handleChange("ma_sp", e.target.value)}
              className="border w-1/2 rounded p-1 "
            />
          </div>
          <div className="col-span-4">
            <div>
              Chủ đề <span className="text-red-500">*</span>:
            </div>
            <input
              type="text"
              name="chu_de"
              value={edit?.chu_de}
              onChange={(e) => handleChange("chu_de", e.target.value)}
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
              value={edit?.hieu_qua}
              onChange={(e) => handleChange("hieu_qua", e.target.value)}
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

        <div className="grid grid-cols-2 text-center">
          {/* ẢNH TRƯỚC */}
          <div
            tabIndex={0}
            onClick={() => setActivePasteField("anh_truoc")}
            onFocus={() => setActivePasteField("anh_truoc")}
            onPaste={(e) => handlePasteImage(e, "anh_truoc")}
            className={`rounded border-2 p-2 cursor-pointer transition ${
              activePasteField === "anh_truoc"
                ? "border-blue-500 bg-blue-50"
                : "border-gray-300"
            }`}
          >
            <p>
              <strong>Trước cải tiến:</strong>
            </p>

            {data?.anh_truoc || tempImg.anh_truoc ? (
              <Zoom>
                <img
                  src={
                    tempImg.anh_truoc
                      ? `https://apps.htmp.vn:445/temp-kaizen/${tempImg.anh_truoc}`
                      : `https://apps.htmp.vn:445${data?.anh_truoc}`
                  }
                  className="h-40 mx-auto"
                />
              </Zoom>
            ) : (
              <div className="h-40 flex items-center justify-center border border-dashed">
                Chưa có ảnh
              </div>
            )}

            <input
              type="file"
              accept="image/*"
              onChange={(e) => uploadImage(e.target.files[0], "anh_truoc")}
              className="mt-2"
            />

            <div className="mt-1 text-xs text-gray-500">
              Click vào đây rồi Ctrl + V để dán ảnh
            </div>
          </div>

          {/* ẢNH SAU */}

          <div
            tabIndex={0}
            onClick={() => setActivePasteField("anh_sau")}
            onFocus={() => setActivePasteField("anh_sau")}
            onPaste={(e) => handlePasteImage(e, "anh_sau")}
            className={`rounded border-2 p-2 cursor-pointer transition ${
              activePasteField === "anh_sau"
                ? "border-blue-500 bg-blue-50"
                : "border-gray-300"
            }`}
          >
            <p>
              <strong>Sau cải tiến:</strong>
            </p>

            {data?.anh_sau || tempImg.anh_sau ? (
              <Zoom>
                <img
                  src={
                    tempImg.anh_sau
                      ? `https://apps.htmp.vn:445/temp-kaizen/${tempImg.anh_sau}`
                      : `https://apps.htmp.vn:445${data?.anh_sau}`
                  }
                  className="h-40 mx-auto"
                />
              </Zoom>
            ) : (
              <div className="h-40 flex items-center justify-center border border-dashed">
                Chưa có ảnh
              </div>
            )}

            <input
              type="file"
              accept="image/*"
              onChange={(e) => uploadImage(e.target.files[0], "anh_sau")}
              className="mt-2"
            />

            <div className="mt-1 text-xs text-gray-500">
              Click vào đây rồi Ctrl + V để dán ảnh
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-4">
          <div>
            <label className="block font-semibold">Vấn đề:</label>
            <textarea
              value={edit?.van_de || ""}
              onChange={(e) => handleChange("van_de", e.target.value)}
              className="border px-2 py-1 rounded w-full"
              rows={4}
            />
          </div>
          <div>
            <label className="block font-semibold">Giải pháp:</label>
            <textarea
              value={edit?.giai_phap || ""}
              onChange={(e) => handleChange("giai_phap", e.target.value)}
              className="border px-2 py-1 rounded w-full"
              rows={4}
            />
          </div>
        </div>
        <div className="grid grid-cols-4 gap-4">
          <div>
            <div>Giảm nhân sự (người):</div>
            <input
              type="number"
              name="giam_nhan_su"
              value={edit?.giam_nhan_su}
              onChange={(e) => handleChange("giam_nhan_su", e.target.value)}
              placeholder="Giảm nhân sự"
              className="p-2 w-full border rounded"
            />
          </div>
          <div>
            <div>Giảm chi phí (vnđ) :</div>
            <input
              type="text"
              name="giam_chi_phi"
              value={formatCurrency(edit?.giam_chi_phi || 0)}
              onChange={(e) => {
                const raw = unformatCurrency(e.target.value);
                handleChange("giam_chi_phi", raw);
              }}
              placeholder="Giảm chi phí"
              className="p-2 w-full border rounded text-right"
            />
          </div>
          <div>
            <div>Giảm thời gian (h) :</div>
            <input
              type="number"
              name="giam_time"
              value={edit?.giam_time}
              onChange={(e) => handleChange("giam_time", e.target.value)}
              placeholder="Giảm thời gian"
              className="p-2 w-full border rounded"
            />
          </div>
          <div>
            <div>Giảm diện tích (m2) :</div>
            <input
              type="number"
              name="giam_dien_tich"
              value={edit?.giam_dien_tich}
              onChange={(e) => handleChange("giam_dien_tich", e.target.value)}
              placeholder="Giảm diện tích"
              className="p-2 w-full border rounded"
            />
          </div>
          <div className="col-span-3">
            <div>Lợi ích khác(5s,Môi trường,An toàn,...) :</div>
            <textarea
              name="loi_ich"
              value={edit?.loi_ich}
              onChange={(e) => handleChange("loi_ich", e.target.value)}
              placeholder=""
              className="p-2 w-full border rounded"
            />
          </div>
          <div className="">
            <div>Chi phí đầu tư (vnđ) :</div>
            <input
              type="text"
              name="dau_tu"
              value={formatCurrency(edit?.dau_tu || 0)}
              onChange={(e) => {
                const raw = unformatCurrency(e.target.value);
                handleChange("dau_tu", raw);
              }}
              placeholder="Chi phí đầu tư"
              className="p-2 w-full border rounded text-right"
            />
          </div>
        </div>

        <div className="grid grid-cols-5">
          <div className="flex items-center gap-2 mt-2">
            <input
              type="checkbox"
              id="done"
              name="done"
              checked={edit?.done === 1}
              onChange={(e) => handleChange("done", e.target.checked ? 1 : 0)}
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
              value={edit?.y_tuong}
              onChange={(e) => handleChange("y_tuong", e.target.value)}
              className="p-2 w-1/2 border rounded"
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
              value={edit?.chi_phi}
              onChange={(e) => handleChange("chi_phi", e.target.value)}
              className="p-2 w-1/2 border rounded"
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
              value={edit?.nhan_su}
              onChange={(e) => handleChange("nhan_su", e.target.value)}
              className="p-2 w-1/2 border rounded"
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
              value={edit?.sang_tao}
              onChange={(e) => handleChange("sang_tao", e.target.value)}
              className="p-2 w-1/2 border rounded"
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
              value={edit?.no_luc}
              onChange={(e) => handleChange("no_luc", e.target.value)}
              className="p-2 w-1/2 border rounded"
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
              value={edit?.pham_vi}
              onChange={(e) => handleChange("pham_vi", e.target.value)}
              className="p-2 w-1/2 border rounded"
            >
              {[...Array(3).keys()].map((val) => (
                <option key={val} value={val}>
                  {val}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-5 font-bold mt-4">
          <div className="flex gap-1 col-span-2">
            <div>Trưởng BP xác nhận hiệu quả: </div>
            <input
              type="text"
              name="truong_bp_check"
              value={formatCurrency(edit?.truong_bp_check || 0)}
              onChange={(e) => {
                const raw = unformatCurrency(e.target.value);
                handleChange("truong_bp_check", raw);
              }}
              placeholder="Lợi ích"
              className="p-1 w-1/4 border rounded text-right"
            />
          </div>
          <div>Tổng điểm: {edit?.total || 0}</div>
          <div>Rank: {edit?.rank || "-"}</div>
          <div>Người phê duyệt: {data?.approver}</div>
        </div>
        <div className="mt-6 text-center">
          <button
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            onClick={handleSave}
          >
            Lưu
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditKz;
