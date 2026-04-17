import React, { useState } from "react";
import { toast } from "react-toastify";

const Transaction = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const [maVT, setMaVT] = useState("");
  const [khachHang, setKhachHang] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [type, setType] = useState("");

  const fetchData = async () => {
    setLoading(true);

    try {
      const filters = [];

      if (maVT.trim()) {
        filters.push(["ma_vt", "like", `%${maVT.trim()}%`]);
      }

      if (khachHang.trim()) {
        filters.push(["khach_hang", "like", `%${khachHang.trim()}%`]);
      }

      if (type) {
        filters.push(["type", "=", type]);
      }

      if (fromDate) {
        filters.push(["creation", ">=", fromDate]);
      }

      if (toDate) {
        filters.push(["creation", "<=", toDate + " 23:59:59"]);
      }

      const response = await fetch(
        "https://apps.htmp.vn:444/api/method/frappe.client.get_list",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
          body: JSON.stringify({
            doctype: "Bien dong kho",
            fields: [
              "type",
              "ma_vt",
              "so_luong_chuyen",
              "from_vt",
              "to_vt",
              "khach_hang",
              "chuyen",
              "so_phieu",
              "ma_nv",
              "ghi_chu",
              "creation",
            ],
            filters,
            limit_page_length: 1000,
            order_by: "creation desc",
          }),
        }
      );

      const result = await response.json();

      if (response.ok) {
        setData(result.message || []);
      } else {
        toast.error("Không tải được dữ liệu");
      }
    } catch (error) {
      toast.error("Có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setMaVT("");
    setKhachHang("");
    setFromDate("");
    setToDate("");
    setType("");
    setData([]);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-2 text-sm">
      {/* Header */}
      <div className="border border-black bg-green-400 p-2 text-center font-bold">
        BIẾN ĐỘNG KHO
      </div>

      {/* Filter */}
      <div className="mt-2 border border-black bg-white p-3">
        <div className="grid grid-cols-1 gap-2 md:grid-cols-5">
          <div>
            <label className="font-semibold">Mã vật tư</label>
            <input
              value={maVT}
              onChange={(e) => setMaVT(e.target.value)}
              className="w-full border border-black p-2"
            />
          </div>

          <div>
            <label className="font-semibold">Khách hàng</label>
            <input
              value={khachHang}
              onChange={(e) => setKhachHang(e.target.value)}
              className="w-full border border-black p-2"
            />
          </div>

          <div>
            <label className="font-semibold">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full border border-black p-2"
            >
              <option value="">Tất cả</option>
              <option value="in">in</option>
              <option value="out">out</option>
              <option value="transfer">transfer</option>
            </select>
          </div>

          <div>
            <label className="font-semibold">Từ ngày</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full border border-black p-2"
            />
          </div>

          <div>
            <label className="font-semibold">Đến ngày</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full border border-black p-2"
            />
          </div>
        </div>

        <div className="mt-2 flex gap-2">
          <button
            onClick={fetchData}
            className="border border-black bg-green-400 px-4 py-2 font-bold"
          >
            Tìm kiếm
          </button>

          <button
            onClick={handleReset}
            className="border border-black bg-gray-200 px-4 py-2 font-bold"
          >
            Làm mới
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="mt-2 border border-black bg-white overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-green-400">
              <th className="border border-black p-2">STT</th>
              <th className="border border-black p-2">Mã VT</th>
              <th className="border border-black p-2">SL</th>
              <th className="border border-black p-2">Type</th>
              <th className="border border-black p-2">From</th>
              <th className="border border-black p-2">To</th>
              <th className="border border-black p-2">Khách hàng</th>
              <th className="border border-black p-2">Chuyển</th>
              <th className="border border-black p-2">Số phiếu</th>
              <th className="border border-black p-2">Mã NV</th>
              <th className="border border-black p-2">Ghi chú</th>
              <th className="border border-black p-2">Ngày tạo</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={11} className="border border-black p-4 text-center">
                  Đang tải...
                </td>
              </tr>
            ) : data.length > 0 ? (
              data.map((item, index) => (
                <tr key={index}>
                  <td className="border border-black p-2">{index + 1}</td>
                  <td className="border border-black p-2">{item.ma_vt}</td>
                  <td className="border border-black p-2 text-right">
                    {item.so_luong_chuyen}
                  </td>
                  <td className="border border-black p-2">{item.type}</td>
                  <td className="border border-black p-2">{item.from_vt}</td>
                  <td className="border border-black p-2">{item.to_vt}</td>
                  <td className="border border-black p-2">{item.khach_hang}</td>
                  <td className="border border-black p-2">{item.chuyen}</td>
                  <td className="border border-black p-2">{item.so_phieu}</td>
                  <td className="border border-black p-2">{item.ma_nv}</td>
                  <td className="border border-black p-2">{item.ghi_chu}</td>
                  <td className="border border-black p-2">
                    {item.creation}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={11} className="border border-black p-4 text-center">
                  Không có dữ liệu
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Transaction;