import React, { useEffect, useState } from "react";
import Select from "react-select";
import { cheDoOptions } from "../CheDo";

const ListDaDuyet = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [boPhanOptions, setBoPhanOptions] = useState([]);
  const [selectedBoPhan, setSelectedBoPhan] = useState(null);
  const [maNV, setMaNV] = useState("");
  const [loading, setLoading] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const employee = JSON.parse(localStorage.getItem("employee") || "{}");
  const phongBan = employee?.phong_ban || "";

  useEffect(() => {
    const vnNow = new Date(
      new Date().toLocaleString("en-US", { timeZone: "Asia/Ho_Chi_Minh" })
    );
    const start = new Date(vnNow.getFullYear(), vnNow.getMonth(), 1);
    const end = new Date(vnNow.getFullYear(), vnNow.getMonth() + 1, 0);
    setFromDate(start.toISOString().split("T")[0]);
    setToDate(end.toISOString().split("T")[0]);
  }, []);

  const fetchData = async () => {
    if (!phongBan) return;
    setLoading(true);

    try {
      const filters = [
        ["trang_thai", "=", "Đã duyệt"],
        ["phong_ban", "=", phongBan],
      ];

      if (fromDate) filters.push(["tg_bd", ">=", `${fromDate} 00:00:00`]);
      if (toDate) filters.push(["tg_kt", "<=", `${toDate} 23:59:59`]);

      const url = `http://apps.htmp.vn:8000/api/resource/Don xin nghi/?limit=1000&fields=["name","ho_ten","ma_nv","bo_phan","chuc_danh","che_do","ly_do","ban_giao","tong_ngay_nghi","tg_bd","tg_kt","trang_thai"]&filters=${encodeURIComponent(
        JSON.stringify(filters)
      )}`;

      const res = await fetch(url, {
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        },
      });

      const result = await res.json();
      if (result.data) {
        setData(result.data);
        setFilteredData(result.data);

        const uniqueBoPhan = [
          ...new Set(result.data.map((i) => i.bo_phan).filter(Boolean)),
        ];
        setBoPhanOptions(uniqueBoPhan.map((bp) => ({ value: bp, label: bp })));
      }
    } catch (err) {
      console.error("Lỗi fetch danh sách:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [fromDate, toDate]);

  useEffect(() => {
    let filtered = [...data];
    if (selectedBoPhan)
      filtered = filtered.filter((i) => i.bo_phan === selectedBoPhan.value);
    if (maNV.trim() !== "")
      filtered = filtered.filter((i) =>
        i.ma_nv.toLowerCase().includes(maNV.toLowerCase())
      );
    setFilteredData(filtered);
  }, [selectedBoPhan, maNV, data]);

  return (
    <div className="p-5">
      <h2 className="text-lg font-semibold mb-3">
        Danh sách đơn nghỉ đã duyệt ({phongBan})
      </h2>

      {/* 🔹 Bộ lọc */}
      <div className="flex flex-wrap gap-3 mb-4 items-end">
        <div className="w-64">
          <label className="block text-sm font-medium mb-1">Bộ phận</label>
          <Select
            options={boPhanOptions}
            value={selectedBoPhan}
            onChange={setSelectedBoPhan}
            placeholder="Chọn bộ phận..."
            isClearable
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Từ ngày</label>
          <input
            type="date"
            className="border px-2 py-1 rounded"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Đến ngày</label>
          <input
            type="date"
            className="border px-2 py-1 rounded"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Mã nhân viên</label>
          <input
            type="text"
            placeholder="Nhập mã NV..."
            className="border px-2 py-1 rounded w-40"
            value={maNV}
            onChange={(e) => setMaNV(e.target.value)}
          />
        </div>

        <button
          onClick={fetchData}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Lọc
        </button>
      </div>

      {loading ? (
        <p>Đang tải dữ liệu...</p>
      ) : (
        <table className="w-full border-collapse border text-sm">
          <thead>
            <tr className="bg-gray-200 text-left">
              <th className="border p-2">Mã NV</th>
              <th className="border p-2">Họ tên</th>
              <th className="border p-2">Chức danh</th>
              <th className="border p-2">Bộ phận</th>
              <th className="border p-2">Chế độ</th>
              <th className="border p-2">Lý do</th>
              <th className="border p-2">Tổng ngày nghỉ</th>
              <th className="border p-2">Từ ngày</th>
              <th className="border p-2">Đến ngày</th>
              <th className="border p-2">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.length === 0 ? (
              <tr>
                <td colSpan={10} className="text-center text-gray-500 py-3">
                  Không có đơn nào hiển thị
                </td>
              </tr>
            ) : (
              filteredData.map((item) => (
                <tr key={item.name} className="hover:bg-gray-50">
                  <td className="border p-2">{item.ma_nv}</td>
                  <td className="border p-2">{item.ho_ten}</td>
                  <td className="border p-2">{item.chuc_danh}</td>
                  <td className="border p-2">{item.bo_phan}</td>
                  <td className="border p-2">
                    {cheDoOptions.find((opt) => opt.value === item.che_do)
                      ?.label || item.che_do}
                  </td>
                  <td className="border p-2">{item.ly_do}</td>
                  <td className="border p-2">{item.tong_ngay_nghi}</td>
                  <td className="border p-2">
                    {item.tg_bd
                      ? new Date(item.tg_bd).toLocaleString("vi-VN")
                      : ""}
                  </td>
                  <td className="border p-2">
                    {item.tg_kt
                      ? new Date(item.tg_kt).toLocaleString("vi-VN")
                      : ""}
                  </td>
                  <td className="border p-2 font-medium text-green-600">
                    {item.trang_thai}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ListDaDuyet;
