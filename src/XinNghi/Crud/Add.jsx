import React, { useEffect, useState } from "react";
import Select from "react-select";
import { toast } from "react-toastify";
import { cheDoOptions } from "../CheDo";
import { khuVucOptions } from "./data";

const Add = ({ onClose, onSuccess }) => {
  const [nvOpt, setNvOpt] = useState([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    ngay_tao: "",
    ho_ten: "",
    ma_nv: "",
    chuc_danh: "",
    bo_phan: "",
    phong_ban: "",
    che_do: "",
    ly_do: "",
    tong_ngay_nghi: 0,
    tg_bd: "",
    tg_kt: "",
    ban_giao: "",
    chuc_vu: "",
    trang_thai: "",
    list_nghi: [],
    ca_dem: 0,
    khu_vuc: "",
    nguoi_tao: "",
  });

  useEffect(() => {
    const ma_nv = localStorage.getItem("ma_nv") || "";
    const ho_va_ten = localStorage.getItem("ho_va_ten") || "";

    setFormData((prev) => ({
      ...prev,
      nguoi_tao: `${ma_nv} - ${ho_va_ten}`,
    }));
  }, []);

  // 🟦 AUTO TÍNH TỔNG NGÀY NGHỈ Ở MỘT NƠI DUY NHẤT
  useEffect(() => {
    const total = calculateTotalDays(formData.list_nghi, formData.ca_dem);
    setFormData((prev) => ({ ...prev, tong_ngay_nghi: total }));
  }, [formData.list_nghi, formData.ca_dem]);

  const calculateTotalDays = (list, caDem) => {
    let total = 0;

    list.forEach((item) => {
      let rowDays = 0;

      if (item.nua_ngay) {
        rowDays = 0.5;
      } else if (item.tu_ngay && item.den_ngay) {
        const start = new Date(item.tu_ngay);
        const end = new Date(item.den_ngay);
        rowDays = (end - start) / 86400000 + 1;

        if (caDem === 1) {
          rowDays = Math.max(rowDays - 1, 0);
        }
      } else if (item.tu_ngay) {
        rowDays = caDem === 1 ? 0 : 1;
      }

      total += rowDays;
    });

    return total;
  };

  // ▪️ Set ngày tạo mặc định
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    setFormData((prev) => ({ ...prev, ngay_tao: today }));
  }, []);

  // ▪️ Tính trạng thái theo chức danh
  const getTrangThai = (chucDanh) => {
    if (!chucDanh) return "QL trực tiếp";
    const cd = chucDanh.toLowerCase();

    if (
      cd.includes("nhân viên hỗ trợ quản lý") ||
      cd.includes("nhân viên cấp cao") ||
      cd.includes("trưởng ca")
    ) {
      return "QL bộ phận";
    }
    if (cd.includes("giám sát")) {
      return "QL phòng";
    }
    return "QL trực tiếp";
  };

  // 🟦 FETCH NV
  useEffect(() => {
    const fetchNv = async () => {
      try {
        const res = await fetch(
          `https://apps.htmp.vn:444/api/resource/HCNS - QL Nhan su?limit=5000&fields=["name","ho_va_ten","phong_ban","bo_phan","chuc_danh"]`
        );
        const result = await res.json();
        const options = result.data.map((item) => ({
          value: item.name,
          label: `${item.name} - ${item.ho_va_ten}`,
          data: item,
        }));
        setNvOpt(options);
      } catch (error) {
        console.error("Lỗi fetch NV:", error);
      }
    };
    fetchNv();
  }, []);

  const hasDuplicateLeaveDate = (list) => {
    const days = [];

    list.forEach((item) => {
      if (!item.tu_ngay) return;

      const start = new Date(item.tu_ngay);
      const end = item.den_ngay ? new Date(item.den_ngay) : start;

      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        days.push(d.toISOString().split("T")[0]);
      }
    });

    return new Set(days).size !== days.length;
  };

  const PostData = async () => {
    if (!formData.ma_nv) return toast.warning("Vui lòng chọn mã nhân viên!");
    if (!formData.ly_do.trim()) return toast.warning("Vui lòng nhập lý do!");
    if (formData.tong_ngay_nghi <= 0)
      return toast.warning("Tổng ngày nghỉ không hợp lệ!");
    if (formData.list_nghi.length === 0)
      return toast.warning("Vui lòng thêm ngày nghỉ!");
    if (hasDuplicateLeaveDate(formData.list_nghi)) {
      return toast.warning("Danh sách ngày nghỉ có ngày trùng lặp!");
    }
    try {
      setLoading(true);
      const res = await fetch(
        `https://apps.htmp.vn:444/api/resource/Don xin nghi`,
        {
          method: "POST",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const result = await res.json();
      if (result.data) {
        toast.success("Tạo đơn thành công!");
        onSuccess && onSuccess();
        onClose && onClose();
      } else toast.warning("Có lỗi xảy ra!");
    } catch (err) {
      toast.error("Không thể gửi đơn!");
    } finally {
      setLoading(false);
    }
  };

  const calculateRowDays = (row) => {
    if (row.nua_ngay) return 0.5;

    if (row.tu_ngay && row.den_ngay) {
      const start = new Date(row.tu_ngay);
      const end = new Date(row.den_ngay);
      let days = (end - start) / 86400000 + 1;

      if (formData.ca_dem === 1) {
        days = Math.max(days - 1, 0);
      }

      return days;
    }

    if (row.tu_ngay) return formData.ca_dem === 1 ? 0 : 1;

    return 0;
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-[900px] p-5">
        <h2 className="text-lg font-semibold mb-1">Tạo đơn xin nghỉ</h2>

        {/* SELECT NV */}
        <div className="flex items-center gap-3 mb-3">
          <div className="flex-1">
            <label className="block mb-1 font-medium">Mã nhân viên</label>
            <Select
              options={nvOpt}
              value={nvOpt.find((opt) => opt.value === formData.ma_nv) || null}
              onChange={(selected) => {
                const nv = selected.data;
                setFormData((prev) => ({
                  ...prev,
                  ma_nv: nv.name,
                  ho_ten: nv.ho_va_ten,
                  phong_ban: nv.phong_ban,
                  bo_phan: nv.bo_phan,
                  chuc_danh: nv.chuc_danh,
                  trang_thai: getTrangThai(nv.chuc_danh),
                }));
              }}
              isClearable
            />
          </div>

          {/* CA ĐÊM */}
          <label className="flex gap-2 items-center mt-7">
            <input
              type="checkbox"
              checked={formData.ca_dem === 1}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  ca_dem: e.target.checked ? 1 : 0,
                }))
              }
            />
            Ca đêm
          </label>
        </div>

        {/* INFO */}
        <div className="grid grid-cols-2 gap-2 mb-2">
          <input
            className="border p-1 rounded"
            readOnly
            value={formData.ho_ten}
          />
          <input
            className="border p-1 rounded"
            readOnly
            value={formData.chuc_danh}
          />
          <input
            className="border p-1 rounded"
            readOnly
            value={formData.bo_phan}
          />
          <input
            className="border p-1 rounded"
            readOnly
            value={formData.phong_ban}
          />
        </div>

        {/* CHE DO */}
        <div className="mb-2">
          <label className="font-medium block mb-1">Chế độ nghỉ</label>
          <div className="grid grid-cols-3 gap-1">
            {cheDoOptions.map((opt, i) => (
              <label key={i} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="che_do"
                  value={opt.value}
                  checked={formData.che_do === opt.value}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, che_do: e.target.value }))
                  }
                />
                {opt.label}
              </label>
            ))}
          </div>
        </div>

        {/* LÝ DO + TỔNG NGÀY */}
        <div className="grid grid-cols-3 gap-2 mb-2">
          <div>
            <label className="font-medium block mb-1">Lý do nghỉ</label>
            <input
              name="ly_do"
              value={formData.ly_do}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, ly_do: e.target.value }))
              }
              className="border p-2 rounded w-full"
              placeholder="Lý do nghỉ"
            />
          </div>
          <div>
            <label className="font-medium block mb-1">Tổng ngày nghỉ</label>
            <input
              readOnly
              value={formData.tong_ngay_nghi}
              className="border p-2 rounded w-full"
            />
          </div>
          <div>
            <label className="font-medium block mb-1">Khu vực (Sản xuất)</label>
            <select
              value={formData.khu_vuc}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  khu_vuc: e.target.value,
                }))
              }
              className="border p-2 rounded w-full"
            >
              {khuVucOptions.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* BÀN GIAO */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="font-medium block mb-1">Bàn giao công việc</label>

            <Select
              options={nvOpt}
              value={
                nvOpt.find(
                  (opt) =>
                    `${opt.data.name} - ${opt.data.ho_va_ten}` ===
                    formData.ban_giao
                ) || null
              }
              onChange={(selected) => {
                if (!selected) {
                  setFormData((prev) => ({
                    ...prev,
                    ban_giao: "",
                    chuc_vu: "",
                  }));
                  return;
                }

                const nv = selected.data;

                setFormData((prev) => ({
                  ...prev,
                  ban_giao: `${nv.name} - ${nv.ho_va_ten}`,
                  chuc_vu: nv.chuc_danh || "",
                }));
              }}
              isClearable
              placeholder="Chọn người bàn giao"
            />
          </div>

          <div>
            <label className="font-medium block mb-1">
              Chức vụ người bàn giao
            </label>
            <input
              value={formData.chuc_vu}
              readOnly
              className="border p-2 rounded w-full"
              placeholder="Chức vụ người bàn giao"
            />
          </div>
        </div>

        {/* LIST NGÀY NGHỈ */}
        <div className="mt-3">
          <label className="font-medium mb-1 block">Danh sách ngày nghỉ</label>

          {formData.list_nghi.map((row, index) => (
            <div key={index} className="flex gap-2 mb-2 items-center">
              {/* TỪ NGÀY */}
              <div>
                <label className="text-sm">Từ ngày</label>
                <input
                  type="date"
                  value={row.tu_ngay}
                  onChange={(e) => {
                    const newList = [...formData.list_nghi];
                    newList[index].tu_ngay = e.target.value;
                    if (row.nua_ngay) newList[index].den_ngay = e.target.value;

                    setFormData((prev) => ({
                      ...prev,
                      list_nghi: newList,
                      tg_bd: index === 0 ? e.target.value : prev.tg_bd,
                    }));
                  }}
                  className="border p-1 rounded"
                />
              </div>

              {/* ĐẾN NGÀY */}
              <div>
                <label className="text-sm">Đến ngày</label>
                <input
                  type="date"
                  value={row.den_ngay}
                  onChange={(e) => {
                    const newList = [...formData.list_nghi];
                    newList[index].den_ngay = e.target.value;
                    setFormData((prev) => ({ ...prev, list_nghi: newList }));
                  }}
                  className="border p-1 rounded"
                  disabled={row.nua_ngay !== ""}
                />
              </div>

              {/* NỬA NGÀY */}
              <div className=" flex gap-3 text-sm">
                <label className="flex gap-2">
                  <input
                    type="checkbox"
                    checked={row.nua_ngay === "Nửa buổi đầu"}
                    onChange={() => {
                      const newList = [...formData.list_nghi];
                      newList[index].nua_ngay =
                        row.nua_ngay === "Nửa buổi đầu" ? "" : "Nửa buổi đầu";
                      newList[index].den_ngay = newList[index].tu_ngay;
                      setFormData((prev) => ({ ...prev, list_nghi: newList }));
                    }}
                  />
                  Nửa buổi đầu
                </label>

                <label className="flex gap-2">
                  <input
                    type="checkbox"
                    checked={row.nua_ngay === "Nửa buổi cuối"}
                    onChange={() => {
                      const newList = [...formData.list_nghi];
                      newList[index].nua_ngay =
                        row.nua_ngay === "Nửa buổi cuối" ? "" : "Nửa buổi cuối";
                      newList[index].den_ngay = newList[index].tu_ngay;
                      setFormData((prev) => ({ ...prev, list_nghi: newList }));
                    }}
                  />
                  Nửa buổi cuối
                </label>

                <div className="">{calculateRowDays(row)} ngày</div>

                <button
                  className="bg-red-500 text-white px-2 rounded"
                  onClick={() => {
                    const newList = formData.list_nghi.filter(
                      (_, i) => i !== index
                    );
                    setFormData((prev) => ({ ...prev, list_nghi: newList }));
                  }}
                >
                  X
                </button>
              </div>
            </div>
          ))}

          <button
            className="mt-2 bg-green-600 text-white px-4 py-1 rounded"
            onClick={() =>
              setFormData((prev) => ({
                ...prev,
                list_nghi: [
                  ...prev.list_nghi,
                  { tu_ngay: "", den_ngay: "", nua_ngay: "" },
                ],
              }))
            }
          >
            + Thêm ngày nghỉ
          </button>
        </div>

        {/* BUTTONS */}
        <div className="flex justify-between mt-4">
          <div className="text-sm">
            * Nếu nghỉ nửa ngày, vui lòng tạo thành dòng riêng
          </div>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-4 py-2 bg-gray-300 rounded">
              Hủy
            </button>
            <button
              onClick={PostData}
              className="px-4 py-2 bg-blue-600 text-white rounded"
              disabled={loading}
            >
              {loading ? "Đang gửi..." : "Gửi"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Add;
