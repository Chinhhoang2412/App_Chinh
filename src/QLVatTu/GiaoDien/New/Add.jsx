import React, { useState } from "react";
import { toast } from "react-toastify";
import { searchVitri, searchMaHH, searchTenHH } from "../../../Utils/Search";

const Add = ({ showDialog, setShowDialog, fetchData }) => {
  if (!showDialog) return null;

  const [formData, setFormData] = useState({
    ma: null,
    ten: null,
    so_luong: "",
    ngay_nhap: "",
    nha_cung_cap: "",
    vi_tri: "",
  });
  const [maVT, setMaVT] = useState("");
  const [tenVT, setTenVT] = useState("");
  const [viTri, setViTri] = useState("");

  const [suggestMa, setSuggestMa] = useState([]);
  const [suggestTen, setSuggestTen] = useState([]);
  const [suggestVitri, setSuggestVitri] = useState([]);

  const [showSuggestMa, setShowSuggestMa] = useState(false);
  const [showSuggestTen, setShowSuggestTen] = useState(false);
  const [showSuggestVitri, setShowSuggestVitri] = useState(false);

  const searchMa = async (txt) => {
    if (!txt || txt.trim().length === 0) {
      setSuggestMa([]);
      setShowSuggestMa(false);
      return;
    }
    const result = await searchMaHH(txt);
    setSuggestMa(result);
    setShowSuggestMa(true);
  };

  const searchTen = async (txt) => {
    if (!txt || txt.trim().length === 0) {
      setSuggestTen([]);
      setShowSuggestTen(false);
      return;
    }
    const result = await searchTenHH(txt);
    setSuggestTen(result);
    setShowSuggestTen(true);
  };

  const searchVT = async (txt) => {
    if (!txt || txt.trim().length === 0) {
      setSuggestVitri([]);
      setShowSuggestVitri(false);
      return;
    }
    const result = await searchVitri(txt);
    setSuggestVitri(result);
    setShowSuggestVitri(true);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.ma ||
      !formData.vi_tri ||
      !formData.so_luong ||
      !formData.ngay_nhap
    ) {
      toast.warning("Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    try {
      const muaMoiAPI = fetch(
        "https://apps.htmp.vn:444/api/resource/Mua moi vat tu/",
        {
          method: "POST",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...formData,
            ma: maVT,
            ten: tenVT,
          }),
        }
      );

      const vitriAPI = fetch(
        "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.getvattu.add_update",
        {
          method: "POST",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id_vitri: viTri,
            id_hang: maVT,
            so_luong: parseInt(formData.so_luong),
            ma_nv: localStorage.getItem("maNV") || "", // Lấy mã nhân viên từ localStorage
            ghi_chu: formData.ghi_chu || "",
          }),
        }
      );

      // Chạy đồng thời cả 2 API
      const [muaMoiRes, vitriRes] = await Promise.all([muaMoiAPI, vitriAPI]);

      if (muaMoiRes.ok && vitriRes.ok) {
        toast.success("Thêm vật tư và vị trí thành công!");
        fetchData(); // Cập nhật dữ liệu
        setShowDialog(false); // Đóng dialog
      } else {
        toast.error("Có lỗi xảy ra khi thêm dữ liệu!");
      }
    } catch (error) {
      console.error("Lỗi khi gửi yêu cầu:", error);
      toast.error("Lỗi kết nối đến server!");
    }
  };

  return (
    <div className="sticky inset-0 flex justify-center p-4 items-center bg-black bg-opacity-50 z-50">
      <div className="bg-white p-5 rounded shadow-lg w-96">
        <h2 className="text-lg font-bold mb-4">Thêm mới vật tư</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Mã vật tư */}
          <div className="relative">
            <label>Mã vật tư</label>
            <input
              value={maVT}
              onChange={(e) => {
                const value = e.target.value;
                setMaVT(value);
                if (value.trim() === "") {
                  setTenVT("");
                  setSuggestMa([]);
                  setShowSuggestMa(false);
                  return;
                }
                searchMa(value);
              }}
              className="border p-2 w-full"
            />

            {showSuggestMa && suggestMa.length > 0 && (
              <div className="absolute bg-white border w-full max-h-60 overflow-auto z-50">
                {suggestMa.map((item, index) => (
                  <div
                    key={index}
                    className="p-2 hover:bg-gray-200 cursor-pointer"
                    onMouseDown={() => {
                      setMaVT(item.ma);
                      setTenVT(item.ten);
                      setSuggestMa([]);
                      setShowSuggestMa(false);
                    }}
                  >
                    {item.ma}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tên vật tư */}
          <div className="relative">
            <label>Tên vật tư</label>
            <input
              value={tenVT}
              onChange={(e) => {
                const value = e.target.value;

                setTenVT(value);

                if (value.trim() === "") {
                  setMaVT("");
                  setSuggestTen([]);
                  setShowSuggestTen(false);
                  return;
                }

                searchTen(value);
              }}
              className="border p-2 w-full"
            />

            {showSuggestTen && suggestTen.length > 0 && (
              <div className="absolute bg-white border w-full max-h-60 overflow-auto z-50">
                {suggestTen.map((item, index) => (
                  <div
                    key={index}
                    className="p-2 hover:bg-gray-200 cursor-pointer"
                    onMouseDown={() => {
                      setTenVT(item.ten);
                      setMaVT(item.ma);
                      setSuggestTen([]);
                      setShowSuggestTen(false);
                    }}
                  >
                    {item.ten}
                  </div>
                ))}
              </div>
            )}
          </div>
          <label className="block font-medium">Số lượng</label>
          <input
            name="so_luong"
            type="number"
            placeholder="Số lượng"
            className="border w-full p-2"
            onChange={handleChange}
            required
          />
          <label className="block font-medium">Ngày nhập</label>
          <input
            name="ngay_nhap"
            type="date"
            className="border w-full p-2"
            onChange={handleChange}
            required
          />
          <label className="block font-medium">Nhà cung cấp</label>
          <input
            name="nha_cung_cap"
            placeholder="Nhà cung cấp"
            className="border w-full p-2"
            onChange={handleChange}
          />
          <div className="relative">
            <label>Vị trí</label>
            <input
              value={viTri}
              onChange={(e) => {
                const value = e.target.value;

                setViTri(value);

                if (value.trim() === "") {
                  setSuggestVitri([]);
                  setShowSuggestVitri(false);
                  return;
                }

                searchVT(value);
              }}
              className="border p-2 w-full"
            />

            {showSuggestVitri && suggestVitri.length > 0 && (
              <div className="absolute bg-white border w-full max-h-60 overflow-auto z-50">
                {suggestVitri.map((item, index) => (
                  <div
                    key={index}
                    className="p-2 hover:bg-gray-200 cursor-pointer"
                    onMouseDown={() => {
                      setViTri(item.ten_vitri);
                      setSuggestVitri([]);
                      setShowSuggestVitri(false);
                    }}
                  >
                    {item.ten_vitri}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => setShowDialog(false)}
              className="bg-gray-500 text-white px-3 py-1 rounded"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="bg-blue-500 text-white px-3 py-1 rounded"
            >
              Thêm
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Add;
