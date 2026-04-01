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
    if (!txt || txt.length < 2) return;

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

  return (
    <div className="p-2">
      <div className="flex justify-between pb-2 items-center">
        <div></div>
        <h2 className="text-xl font-bold">Khai báo nhựa</h2>
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="bg-green-600 text-white p-2 rounded"
        >
          {loading ? "Đang lưu..." : "Lưu"}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label>Ngày</label>
          <input
            type="datetime-local"
            name="ngay"
            value={form.ngay}
            onChange={handleChange}
            className="border p-2 w-full"
          />
        </div>

        <div className="relative">
          <label>Máy</label>
          <input
            name="may"
            value={form.may}
            onChange={(e) => {
              handleChange(e);
              searchMay(e.target.value);
            }}
            className="border p-2 w-full"
            autoComplete="off"
          />

          {showSuggestMay && suggestMay.length > 0 && (
            <div className="absolute bg-white border w-full z-10 max-h-40 overflow-auto">
              {suggestMay.map((item, index) => (
                <div
                  key={index}
                  className="p-2 hover:bg-gray-200 cursor-pointer"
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

        <div className="relative">
          <label>Mã hàng</label>
          <input
            name="ma_hang"
            value={form.ma_hang}
            onChange={(e) => {
              handleChange(e);
              searchMaHang(e.target.value);
            }}
            className="border p-2 w-full"
            autoComplete="off"
          />

          {/* dropdown */}
          {showSuggest && suggest.length > 0 && (
            <div className="absolute bg-white border w-full z-10 max-h-40 overflow-auto">
              {suggest.map((item, index) => (
                <div
                  key={index}
                  className="p-2 hover:bg-gray-200 cursor-pointer"
                  onClick={() => {
                    setForm({
                      ...form,
                      ma_hang: item.ma_hang,
                      ma_nhua: item.ma_nhua,
                    });
                    setShowSuggest(false);
                  }}
                >
                  {item.ma_hang} : {item.ma_nhua}
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <label>Mã nhựa</label>
          <input
            name="ma_nhua"
            value={form.ma_nhua}
            onChange={handleChange}
            className="border p-2 w-full"
          />
        </div>

        <div>
          <label>Số lượng (Kg)</label>
          <input
            type="text"
            name="so_luong"
            value={form.so_luong}
            onChange={handleChange}
            className="border p-2 w-full"
          />
        </div>

        <div>
          <label>Loại nhựa</label>
          <select
            name="loai_nhua"
            value={form.loai_nhua}
            onChange={handleChange}
            className="border p-2 w-full"
          >
            <option value="Tẩy nòng thay khuôn">Tẩy nòng thay khuôn</option>
            <option value="Tẩy nòng thử khuôn">Tẩy nòng thử khuôn</option>
            <option value="Tẩy nòng phát sinh">Tẩy nòng phát sinh</option>
          </select>
        </div>

        <div className="relative">
          <label>Mã NV</label>
          <input
            name="ma_nv"
            value={form.ma_nv}
            onChange={(e) => {
              handleChange(e);
              searchNV(e.target.value);
            }}
            className="border p-2 w-full"
            autoComplete="off"
          />

          {showSuggestNV && suggestNV.length > 0 && (
            <div className="absolute bg-white border w-full z-10 max-h-40 overflow-auto">
              {suggestNV.map((item, index) => (
                <div
                  key={index}
                  className="p-2 hover:bg-gray-200 cursor-pointer"
                  onClick={() => {
                    setForm({
                      ...form,
                      ma_nv: item.name,
                      ho_ten: item.ho_va_ten,
                    });
                    setShowSuggestNV(false);
                  }}
                >
                  {item.name} - {item.ho_va_ten}
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <label>Họ tên</label>
          <input
            name="ho_ten"
            value={form.ho_ten}
            onChange={handleChange}
            className="border p-2 w-full"
          />
        </div>
      </div>
    </div>
  );
};

export default AddTN;
