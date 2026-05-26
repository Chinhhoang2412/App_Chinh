import React, { useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const AddTN = () => {
  const getVNDateTime = () => {
    const now = new Date();
    now.setHours(now.getHours() + 7);

    return now.toISOString().slice(0, 16);
  };

  const [form, setForm] = useState({
    ngay: getVNDateTime(),
    may: "",
    ma_hang: "",
    ma_nhua: "",
    so_luong: "",
    loai_nhua: "Tẩy nòng thay khuôn",
    ma_nv: "",
    ho_ten: "",
  });
  const navigate = useNavigate();

  const [suggest, setSuggest] = useState([]);
  const [showSuggest, setShowSuggest] = useState(false);
  const [suggestMay, setSuggestMay] = useState([]);
  const [showSuggestMay, setShowSuggestMay] = useState(false);
  const [loading, setLoading] = useState(false);
  const [suggestNV, setSuggestNV] = useState([]);
  const [showSuggestNV, setShowSuggestNV] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async () => {
    if (!form.ma_hang || !form.ma_nhua || !form.ma_nv) {
      toast.warning("Nhập thiếu dữ liệu");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        "https://apps.htmp.vn:444/api/resource/Nhua tay nong",
        {
          method: "POST",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ngay: form.ngay,
            may: form.may,
            ma_hang: form.ma_hang,
            ma_nhua: form.ma_nhua,
            so_luong: form.so_luong,
            loai_nhua: form.loai_nhua,
            ma_nv: form.ma_nv,
            ho_ten: form.ho_ten,
          }),
        }
      );

      const json = await res.json();

      if (json.data) {
        toast.success("Đã lưu");
        navigate("/tay-nong");
        setForm({
          ngay: new Date().toISOString().slice(0, 16),
          may: "",
          ma_hang: "",
          ma_nhua: "",
          so_luong: "",
          loai_nhua: "Tẩy nòng thay khuôn",
          ma_nv: "",
          ho_ten: "",
        });
      } else {
        toast.error("Lỗi lưu");
      }
    } catch (err) {
      console.error(err);
      toast.error("Lỗi server");
    }

    setLoading(false);
  };

  const searchNV = async (txt) => {
    if (!txt || txt.length < 1) {
      setSuggestNV([]);
      return;
    }

    try {
      const res = await fetch(
        `https://apps.htmp.vn:444/api/method/frappe.client.get_list`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
          body: JSON.stringify({
            doctype: "HCNS - QL Nhan su",
            fields: ["name", "ho_va_ten"],
            filters: [["name", "like", `%${txt}%`]],
            limit_page_length: 20,
          }),
        }
      );

      const data = await res.json();
      setSuggestNV(data.message || []);
      setShowSuggestNV(true);
    } catch (err) {
      console.log(err);
    }
  };

  const searchMay = async (txt) => {
    if (!txt || txt.length < 1) {
      setSuggestMay([]);
      return;
    }

    try {
      const res = await fetch(
        `https://apps.htmp.vn:444/api/method/frappe.desk.search.search_link?doctype=${encodeURIComponent(
          "May duc hs"
        )}&txt=${encodeURIComponent(txt)}&page_length=20`,
        {
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
        }
      );

      const data = await res.json();

      const list = (data.message || []).map((i) => ({
        value: i.value,
      }));

      setSuggestMay(list);
      setShowSuggestMay(true);
    } catch (err) {
      console.log(err);
    }
  };

  const searchMaHang = async (txt) => {
    if (!txt || txt.length < 2) {
      setSuggest([]);
      setShowSuggest(false);
      return;
    }

    const res = await fetch(
      `https://apps.htmp.vn:444/api/method/frappe.desk.search.search_link?doctype=${encodeURIComponent(
        "Ma hang - Ma nhua"
      )}&txt=${encodeURIComponent(txt)}&page_length=20`,
      {
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        },
      }
    );

    const data = await res.json();

    const list = (data.message || []).map((i) => {
      const parsed = parseName(i.value);
      return {
        ma_hang: parsed.ma_hang,
        ma_nhua: parsed.ma_nhua,
        name: i.value,
      };
    });

    setSuggest(list);
    setShowSuggest(true);
  };

  const parseName = (name) => {
    if (!name) return { ma_hang: "", ma_nhua: "" };

    const idx = name.indexOf(":");
    if (idx === -1) {
      return { ma_hang: name, ma_nhua: "" };
    }

    return {
      ma_hang: name.substring(0, idx),
      ma_nhua: name.substring(idx + 1),
    };
  };

  const inputClass =
    "border rounded-lg p-2 w-full focus:ring-2 focus:ring-blue-400 outline-none";

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow p-6">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <div></div>

          <h2 className="text-2xl font-bold text-gray-800">🧾 Khai báo nhựa</h2>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-xl shadow"
          >
            {loading ? "Đang lưu..." : "Lưu"}
          </button>
        </div>

        {/* FORM */}
        <div className="grid grid-cols-2 gap-4">
          {/* NGÀY */}
          <div>
            <label className="text-sm text-gray-500">Ngày</label>
            <input
              type="datetime-local"
              name="ngay"
              value={form.ngay}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          {/* MÁY */}
          <div className="relative">
            <label className="text-sm text-gray-500">Máy</label>
            <input
              name="may"
              value={form.may}
              onChange={(e) => {
                handleChange(e);
                searchMay(e.target.value);
              }}
              className={inputClass}
              autoComplete="off"
            />

            {showSuggestMay && suggestMay.length > 0 && (
              <div className="absolute bg-white border rounded-lg shadow w-full z-10 max-h-48 overflow-auto">
                {suggestMay.map((item, index) => (
                  <div
                    key={index}
                    className="p-2 hover:bg-blue-50 cursor-pointer"
                    onClick={() => {
                      setForm({
                        ...form,
                        may: item.value,
                      });
                      setShowSuggestMay(false);
                    }}
                  >
                    {item.value}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* MÃ HÀNG */}
          <div className="relative">
            <label className="text-sm text-gray-500">Mã hàng</label>
            <input
              name="ma_hang"
              value={form.ma_hang}
              onChange={(e) => {
                handleChange(e);
                searchMaHang(e.target.value);
              }}
              className={inputClass}
              autoComplete="off"
            />

            {showSuggest && suggest.length > 0 && (
              <div className="absolute bg-white border rounded-lg shadow w-full z-10 max-h-48 overflow-auto">
                {suggest.map((item, index) => (
                  <div
                    key={index}
                    className="p-2 hover:bg-blue-50 cursor-pointer"
                    onClick={() => {
                      setForm({
                        ...form,
                        ma_hang: item.ma_hang,
                        ma_nhua: item.ma_nhua,
                      });
                      setShowSuggest(false);

                      // auto focus số lượng
                      setTimeout(() => {
                        document
                          .querySelector("input[name='so_luong']")
                          ?.focus();
                      }, 100);
                    }}
                  >
                    <span className="font-medium">{item.ma_hang}</span>
                    <span className="text-gray-500"> : {item.ma_nhua}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* MÃ NHỰA */}
          <div>
            <label className="text-sm text-gray-500">Mã nhựa</label>
            <input
              name="ma_nhua"
              value={form.ma_nhua}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          {/* SỐ LƯỢNG */}
          <div>
            <label className="text-sm text-gray-500">Số lượng (Kg)</label>
            <input
              type="number"
              name="so_luong"
              value={form.so_luong}
              onChange={handleChange}
              className={`${inputClass} font-semibold text-blue-600`}
            />
          </div>

          {/* LOẠI NHỰA */}
          <div>
            <label className="text-sm text-gray-500">Loại nhựa</label>
            <select
              name="loai_nhua"
              value={form.loai_nhua}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="Tẩy nòng thay khuôn">Tẩy nòng thay khuôn</option>
              <option value="Tẩy nòng thử khuôn">Tẩy nòng thử khuôn</option>
              <option value="Tẩy nòng phát sinh">Tẩy nòng phát sinh</option>
            </select>
          </div>

          {/* MÃ NV */}
          <div className="relative">
            <label className="text-sm text-gray-500">Mã NV</label>
            <input
              name="ma_nv"
              value={form.ma_nv}
              onChange={(e) => {
                handleChange(e);
                searchNV(e.target.value);
              }}
              className={inputClass}
              autoComplete="off"
            />

            {showSuggestNV && suggestNV.length > 0 && (
              <div className="absolute bg-white border rounded-lg shadow w-full z-10 max-h-48 overflow-auto">
                {suggestNV.map((item, index) => (
                  <div
                    key={index}
                    className="p-2 hover:bg-blue-50 cursor-pointer"
                    onClick={() => {
                      setForm({
                        ...form,
                        ma_nv: item.name,
                        ho_ten: item.ho_va_ten,
                      });
                      setShowSuggestNV(false);
                    }}
                  >
                    <span className="font-medium">{item.name}</span>
                    <span className="text-gray-500"> - {item.ho_va_ten}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* HỌ TÊN */}
          <div>
            <label className="text-sm text-gray-500">Họ tên</label>
            <input
              name="ho_ten"
              value={form.ho_ten}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddTN;
