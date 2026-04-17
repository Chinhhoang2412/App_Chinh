import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { searchMaHH } from "../../Utils/Search";

const MuaMoiVT = () => {
  const [data, setData] = useState([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [showDialog, setShowDialog] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    ma: "",
    ten: "",
    so_luong: "",
    ngay_nhap: "",
    nha_cung_cap: "",
    vi_tri: "",
    trang_thai: "Mới mua",
    ghi_chu: "",
  });

  const [suggestMa, setSuggestMa] = useState([]);
  const [showSuggestMa, setShowSuggestMa] = useState(false);

  const fetchData = async () => {
    try {
      let filterArray = [];

      if (startDate && endDate) {
        filterArray.push(["ngay_nhap", ">=", startDate]);
        filterArray.push(["ngay_nhap", "<=", endDate]);
      }

      const filterQuery =
        filterArray.length > 0
          ? `&filters=${encodeURIComponent(JSON.stringify(filterArray))}`
          : "";

      const fields = encodeURIComponent(
        JSON.stringify([
          "name",
          "ma",
          "ten",
          "so_luong",
          "ngay_nhap",
          "nha_cung_cap",
          "vi_tri",
          "trang_thai",
        ])
      );

      const apiUrl = `https://apps.htmp.vn:444/api/resource/Mua moi vat tu/?limit=1000&fields=${fields}${filterQuery}`;

      const response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();
      setData(Array.isArray(result.data) ? result.data : []);
    } catch (error) {
      console.error(error);
      toast.error("Không tải được dữ liệu");
      setData([]);
    }
  };

  useEffect(() => {
    fetchData();
  }, [startDate, endDate]);

  const resetForm = () => {
    setFormData({
      ma: "",
      ten: "",
      so_luong: "",
      ngay_nhap: "",
      nha_cung_cap: "",
      vi_tri: "",
      trang_thai: "Mới mua",
      ghi_chu: "",
    });
    setSuggestMa([]);
    setShowSuggestMa(false);
  };

  const handleCloseDialog = () => {
    resetForm();
    setShowDialog(false);
  };

  const handleSuggestMa = async (txt) => {
    const keyword = txt?.trim() || "";

    if (keyword.length < 2) {
      setSuggestMa([]);
      setShowSuggestMa(false);
      return;
    }

    try {
      const result = await searchMaHH(keyword);
      setSuggestMa(result || []);
      setShowSuggestMa((result || []).length > 0);
    } catch (error) {
      setSuggestMa([]);
      setShowSuggestMa(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.ma?.trim() ||
      !formData.vi_tri?.trim() ||
      !formData.so_luong ||
      !formData.ngay_nhap
    ) {
      toast.warning("Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    setSaving(true);

    try {
      const payloadMuaMoi = {
        ...formData,
        ma: formData.ma.trim(),
        ten: formData.ten?.trim() || "",
        so_luong: Number(formData.so_luong || 0),
        vi_tri: "Kho KH ve",
      };

      const payloadStockIn = {
        type: "in",
        ma_vt: formData.ma.trim(),
        so_luong_chuyen: Number(formData.so_luong || 0),
        khach_hang: "",
        ghi_chu: formData.ghi_chu || "",
        so_phieu: "",
        ma_nv: localStorage.getItem("maNV") || "",
        chuyen: "",
        to: "Kho KH ve",
      };

      const muaMoiAPI = fetch(
        "https://apps.htmp.vn:444/api/resource/Mua moi vat tu/",
        {
          method: "POST",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payloadMuaMoi),
        }
      );

      const stockInAPI = fetch(
        "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.khovt.stock_in",
        {
          method: "POST",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payloadStockIn),
        }
      );

      const [muaMoiRes, stockInRes] = await Promise.all([muaMoiAPI, stockInAPI]);

      const muaMoiText = await muaMoiRes.text();
      const stockInText = await stockInRes.text();

      let muaMoiResult = {};
      let stockInResult = {};

      try {
        muaMoiResult = muaMoiText ? JSON.parse(muaMoiText) : {};
      } catch {
        muaMoiResult = { raw: muaMoiText };
      }

      try {
        stockInResult = stockInText ? JSON.parse(stockInText) : {};
      } catch {
        stockInResult = { raw: stockInText };
      }

      const stockInOk =
        stockInRes.ok &&
        (stockInResult?.message?.success === true ||
          stockInResult?.message?.status === "success" ||
          stockInResult?.message);

      if (muaMoiRes.ok && stockInOk) {
        toast.success("Thêm vật tư thành công!");
        fetchData();
        handleCloseDialog();
      } else {
        console.log("muaMoiResult:", muaMoiResult);
        console.log("stockInResult:", stockInResult);

        toast.error(
          muaMoiResult?.message ||
            stockInResult?.message?.message ||
            stockInResult?._server_messages ||
            stockInResult?.exception ||
            "Có lỗi xảy ra khi thêm dữ liệu!"
        );
      }
    } catch (error) {
      console.error("Lỗi khi gửi yêu cầu:", error);
      toast.error("Lỗi kết nối đến server!");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-2 min-h-screen">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-bold">Danh sách vật tư mới</h2>
        <button
          onClick={() => setShowDialog(true)}
          className="font-bold p-2 rounded-md bg-blue-500 text-white"
        >
          Thêm mới
        </button>
      </div>

      <div className="mb-5 mt-4 flex items-center space-x-4">
        <label className="flex items-center space-x-2">
          <span>Từ ngày:</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="border border-gray-300 rounded px-2 py-1"
          />
        </label>

        <label className="flex items-center space-x-2">
          <span>Đến ngày:</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="border border-gray-300 rounded px-2 py-1"
          />
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-300">
          <thead className="bg-green-400">
            <tr>
              <th className="border px-4 py-2">Mã</th>
              <th className="border px-4 py-2">Tên</th>
              <th className="border px-4 py-2">Số lượng</th>
              <th className="border px-4 py-2">Ngày nhập</th>
              <th className="border px-4 py-2">Nhà cung cấp</th>
              <th className="border px-4 py-2">Vị trí</th>
              <th className="border px-4 py-2">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {data.length > 0 ? (
              data.map((item) => (
                <tr key={item.name} className="odd:bg-white even:bg-green-100">
                  <td className="border px-4 py-2 text-center">{item.ma}</td>
                  <td className="border px-4 py-2 text-center">{item.ten}</td>
                  <td className="border px-4 py-2 text-center">{item.so_luong}</td>
                  <td className="border px-4 py-2 text-center">{item.ngay_nhap}</td>
                  <td className="border px-4 py-2 text-center">
                    {item.nha_cung_cap || "N/A"}
                  </td>
                  <td className="border px-4 py-2 text-center">
                    {item.vi_tri || "N/A"}
                  </td>
                  <td className="border px-4 py-2 text-center">
                    {item.trang_thai}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="border px-4 py-2 text-center">
                  Không có dữ liệu.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-2xl rounded-lg bg-white p-4 shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold">Thêm mới vật tư</h3>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-2 gap-4">
                <div className="relative">
                  <label className="mb-1 block font-medium">Mã vật tư</label>
                  <input
                    value={formData.ma}
                    onChange={(e) => {
                      const value = e.target.value;
                      handleChange("ma", value);
                      handleSuggestMa(value);

                      if (!value.trim()) {
                        handleChange("ten", "");
                      }
                    }}
                    className="w-full rounded border border-gray-300 px-3 py-2"
                    placeholder="Nhập mã vật tư"
                  />

                  {showSuggestMa && suggestMa.length > 0 && (
                    <div className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded border border-gray-300 bg-white shadow">
                      {suggestMa.map((item, index) => (
                        <div
                          key={`${item.ma}-${index}`}
                          className="cursor-pointer border-b px-3 py-2 hover:bg-gray-100"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleChange("ma", item.ma || "");
                            handleChange("ten", item.ten || "");
                            setSuggestMa([]);
                            setShowSuggestMa(false);
                          }}
                        >
                          {item.ma} - {item.ten}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-1 block font-medium">Tên vật tư</label>
                  <input
                    value={formData.ten}
                    onChange={(e) => handleChange("ten", e.target.value)}
                    className="w-full rounded border border-gray-300 px-3 py-2"
                    placeholder="Tên vật tư"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-medium">Số lượng</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.so_luong}
                    onChange={(e) => handleChange("so_luong", e.target.value)}
                    className="w-full rounded border border-gray-300 px-3 py-2"
                    placeholder="Nhập số lượng"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-medium">Ngày nhập</label>
                  <input
                    type="date"
                    value={formData.ngay_nhap}
                    onChange={(e) => handleChange("ngay_nhap", e.target.value)}
                    className="w-full rounded border border-gray-300 px-3 py-2"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-medium">Nhà cung cấp</label>
                  <input
                    value={formData.nha_cung_cap}
                    onChange={(e) =>
                      handleChange("nha_cung_cap", e.target.value)
                    }
                    className="w-full rounded border border-gray-300 px-3 py-2"
                    placeholder="Nhà cung cấp"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-medium">Vị trí</label>
                  <input
                    value="Kho KH ve"
                    onChange={(e) => handleChange("vi_tri", e.target.value)}
                    className="w-full rounded border border-gray-300 px-3 py-2"
                    placeholder="Nhập vị trí"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-medium">Trạng thái</label>
                  <input
                    value={formData.trang_thai}
                    onChange={(e) => handleChange("trang_thai", e.target.value)}
                    className="w-full rounded border border-gray-300 px-3 py-2"
                    placeholder="Trạng thái"
                  />
                </div>

                <div className="col-span-2">
                  <label className="mb-1 block font-medium">Ghi chú</label>
                  <textarea
                    value={formData.ghi_chu}
                    onChange={(e) => handleChange("ghi_chu", e.target.value)}
                    className="w-full rounded border border-gray-300 px-3 py-2"
                    rows={3}
                    placeholder="Ghi chú"
                  />
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={handleCloseDialog}
                  className="rounded border px-4 py-2"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded bg-blue-500 px-4 py-2 text-white disabled:opacity-60"
                >
                  {saving ? "Đang lưu..." : "Lưu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MuaMoiVT;