import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const EditTN = () => {
  const { name } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    ngay: "",
    may: "",
    ma_hang: "",
    ma_nhua: "",
    so_luong: "",
    loai_nhua: "",
    ma_nv: "",
    ho_ten: "",
  });

  const [loading, setLoading] = useState(false);

  // ===== suggest states =====
  const [suggest, setSuggest] = useState([]);
  const [showSuggest, setShowSuggest] = useState(false);

  const [suggestMay, setSuggestMay] = useState([]);
  const [showSuggestMay, setShowSuggestMay] = useState(false);

  const [suggestNV, setSuggestNV] = useState([]);
  const [showSuggestNV, setShowSuggestNV] = useState(false);

  // ===== load data =====
  useEffect(() => {
    fetchData();
  }, []);

  const toInputDate = (d) => {
    if (!d) return "";
    const date = new Date(d);
    date.setHours(date.getHours() + 7);
    return date.toISOString().slice(0, 16);
  };

  const fetchData = async () => {
    try {
      const res = await fetch(
        `https://apps.htmp.vn:444/api/resource/Nhua tay nong/${name}`,
        {
          method: "GET",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        }
      );
      const json = await res.json();

      if (json.data) {
        const d = json.data;
        setForm({
          ngay: toInputDate(d.ngay),
          may: d.may || "",
          ma_hang: d.ma_hang || "",
          ma_nhua: d.ma_nhua || "",
          so_luong: d.so_luong || "",
          loai_nhua: d.loai_nhua || "",
          ma_nv: d.ma_nv || "",
          ho_ten: d.ho_ten || "",
        });
      }
    } catch (err) {
      console.log(err);
      toast.error("Lỗi load");
    }
  };

  // ===== change =====
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // ===== save =====
  const handleSave = async () => {
    setLoading(true);
    try {
      await fetch(
        `https://apps.htmp.vn:444/api/resource/Nhua tay nong/${name}`,
        {
          method: "PUT",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      toast.success("Đã cập nhật");
      navigate("/tay-nong");
    } catch (err) {
      toast.error("Lỗi update");
    }
    setLoading(false);
  };

  // ===== search NV =====
  const searchNV = async (txt) => {
    if (!txt) return;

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
  };

  // ===== search máy =====
  const searchMay = async (txt) => {
    if (!txt) return;

    const res = await fetch(
      `https://apps.htmp.vn:444/api/method/frappe.desk.search.search_link?doctype=May%20duc%20hs&txt=${txt}`,
      {
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        },
      }
    );

    const data = await res.json();
    setSuggestMay((data.message || []).map((i) => ({ value: i.value })));
    setShowSuggestMay(true);
  };

  // ===== parse mã hàng =====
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

  const searchMaHang = async (txt) => {
    if (!txt) return;

    const res = await fetch(
      `https://apps.htmp.vn:444/api/method/frappe.desk.search.search_link?doctype=Ma%20hang%20-%20Ma%20nhua&txt=${txt}`,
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
      };
    });

    setSuggest(list);
    setShowSuggest(true);
  };

  return (
    <div className="p-3">
      {/* HEADER */}
      <div className="flex justify-between pb-3 items-center">
        <button
          onClick={() => navigate(-1)}
          className="bg-gray-500 text-white px-3 py-1 rounded"
        >
          ← Back
        </button>

        <h2 className="text-xl font-bold">Edit khai báo nhựa</h2>

        <button
          onClick={handleSave}
          disabled={loading}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          {loading ? "Đang lưu..." : "Lưu"}
        </button>
      </div>

      {/* FORM */}
      <div className="grid grid-cols-2 gap-4">
        {/* ngày */}
        <div>
          <label className="font-medium">Ngày</label>
          <input
            type="datetime-local"
            name="ngay"
            value={form.ngay}
            onChange={handleChange}
            className="border p-2 w-full"
          />
        </div>

        {/* máy */}
        <div className="relative">
          <label className="font-medium">Máy</label>
          <input
            name="may"
            value={form.may}
            onChange={(e) => {
              handleChange(e);
              searchMay(e.target.value);
            }}
            className="border p-2 w-full"
          />

          {showSuggestMay && suggestMay.length > 0 && (
            <div className="absolute bg-white border w-full z-10 max-h-40 overflow-auto">
              {suggestMay.map((i, idx) => (
                <div
                  key={idx}
                  className="p-2 hover:bg-gray-200 cursor-pointer"
                  onClick={() => {
                    setForm({ ...form, may: i.value });
                    setShowSuggestMay(false);
                  }}
                >
                  {i.value}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* mã hàng */}
        <div className="relative">
          <label className="font-medium">Mã hàng</label>
          <input
            name="ma_hang"
            value={form.ma_hang}
            onChange={(e) => {
              handleChange(e);
              searchMaHang(e.target.value);
            }}
            className="border p-2 w-full"
          />

          {showSuggest && suggest.length > 0 && (
            <div className="absolute bg-white border w-full z-10 max-h-40 overflow-auto">
              {suggest.map((i, idx) => (
                <div
                  key={idx}
                  className="p-2 hover:bg-gray-200 cursor-pointer"
                  onClick={() => {
                    setForm({
                      ...form,
                      ma_hang: i.ma_hang,
                      ma_nhua: i.ma_nhua,
                    });
                    setShowSuggest(false);
                  }}
                >
                  {i.ma_hang} : {i.ma_nhua}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* mã nhựa */}
        <div>
          <label className="font-medium">Mã nhựa</label>
          <input
            name="ma_nhua"
            value={form.ma_nhua}
            onChange={handleChange}
            className="border p-2 w-full"
          />
        </div>

        {/* số lượng */}
        <div>
          <label className="font-medium">Số lượng (Kg)</label>
          <input
            name="so_luong"
            value={form.so_luong}
            onChange={handleChange}
            className="border p-2 w-full"
          />
        </div>

        {/* loại nhựa */}
        <div>
          <label className="font-medium">Loại nhựa</label>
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

        {/* mã nv */}
        <div className="relative">
          <label className="font-medium">Mã NV</label>
          <input
            name="ma_nv"
            value={form.ma_nv}
            onChange={(e) => {
              handleChange(e);
              searchNV(e.target.value);
            }}
            className="border p-2 w-full"
          />

          {showSuggestNV && suggestNV.length > 0 && (
            <div className="absolute bg-white border w-full z-10 max-h-40 overflow-auto">
              {suggestNV.map((i, idx) => (
                <div
                  key={idx}
                  className="p-2 hover:bg-gray-200 cursor-pointer"
                  onClick={() => {
                    setForm({
                      ...form,
                      ma_nv: i.name,
                      ho_ten: i.ho_va_ten,
                    });
                    setShowSuggestNV(false);
                  }}
                >
                  {i.name} - {i.ho_va_ten}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* họ tên */}
        <div>
          <label className="font-medium">Họ tên</label>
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

export default EditTN;
