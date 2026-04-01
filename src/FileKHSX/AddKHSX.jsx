import React, { useState } from "react";
import { toast } from "react-toastify";

const AddKHSX = ({ fileName, onClose, onSuccess }) => {
  const [form, setForm] = useState({
    may: "",
    ma_sp: "",
    cav_tt: "",
    chu_ky_tt: "",
  });
  const [loading, setLoading] = useState(false);
  const [maHangKeyword, setMaHangKeyword] = useState("");
  const [maHangOptions, setMaHangOptions] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!form.may) {
      toast.error("Vui lòng nhập máy");
      return;
    }

    try {
      setLoading(true);

      /** 1️⃣ Lấy doc cha */
      const res = await fetch(
        `https://apps.htmp.vn:444/api/resource/File KHSX/${fileName}`,
        {
          method: "GET",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
        }
      );
      const doc = await res.json();

      const keHoach = doc.data.ke_hoach_chay_may || [];

      /** 2️⃣ Push child mới */
      keHoach.push({
        may: form.may,
        ma_sp: form.ma_sp,
        cav_tt: form.cav_tt,
        chu_ky_tt: form.chu_ky_tt,
      });

      /** 3️⃣ PUT lại doc cha */
      const updateRes = await fetch(
        `https://apps.htmp.vn:444/api/resource/File KHSX/${fileName}`,
        {
          method: "PUT",
          //   credentials: "include", // ✅ đặt ở đây
          headers: {
            "Content-Type": "application/json",
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
          body: JSON.stringify({
            ke_hoach_chay_may: keHoach,
          }),
        }
      );
      console.log(keHoach);

      if (!updateRes.ok) throw new Error("Update failed");

      toast.success("Thêm kế hoạch chạy máy thành công");
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi thêm KHSX");
    } finally {
      setLoading(false);
    }
  };

  const searchMaHang = async (txt) => {
    if (!txt || txt.length < 2) return [];

    const res = await fetch(
      `/api/method/frappe.desk.search.search_link?doctype=${encodeURIComponent(
        "QL - Ma hang"
      )}&txt=${encodeURIComponent(txt)}&page_length=10`,
      {
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        },
      }
    );

    const data = await res.json();

    return (data.message || []).map((i) => ({
      label: i.value,
      value: i.value,
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-5 w-96 shadow-lg">
        <h2 className="text-lg font-bold mb-4">Thêm KHSX</h2>

        <div className="space-y-3">
          <input
            name="may"
            placeholder="Máy"
            value={form.may}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />

          {/* ===== MÃ SẢN PHẨM AUTOCOMPLETE ===== */}
          <div className="relative">
            <input
              placeholder="Mã sản phẩm"
              value={maHangKeyword}
              onChange={async (e) => {
                const v = e.target.value;
                setMaHangKeyword(v);

                if (v.length >= 2) {
                  const rs = await searchMaHang(v);
                  setMaHangOptions(rs);
                } else {
                  setMaHangOptions([]);
                }
              }}
              className="w-full border rounded px-3 py-2"
            />

            {maHangOptions.length > 0 && (
              <ul className="absolute z-10 bg-white border w-full max-h-40 overflow-auto rounded shadow">
                {maHangOptions.map((o) => (
                  <li
                    key={o.value}
                    className="px-3 py-2 hover:bg-blue-100 cursor-pointer"
                    onClick={() => {
                      setForm((f) => ({ ...f, ma_sp: o.value })); // ✅ CHỈ SET Ở ĐÂY
                      setMaHangKeyword(o.value);
                      setMaHangOptions([]);
                    }}
                  >
                    {o.value}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <input
            name="cav_tt"
            placeholder="Cav thực tế"
            value={form.cav_tt}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
          <input
            name="chu_ky_tt"
            placeholder="Chu kỳ thực tế"
            value={form.chu_ky_tt}
            onChange={handleChange}
            className="w-full border rounded px-3 py-2"
          />
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <button onClick={onClose} className="px-4 py-2 rounded bg-gray-300">
            Hủy
          </button>
          <button
            disabled={loading}
            onClick={handleSave}
            className="px-4 py-2 rounded bg-blue-600 text-white"
          >
            {loading ? "Đang lưu..." : "Lưu"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddKHSX;
