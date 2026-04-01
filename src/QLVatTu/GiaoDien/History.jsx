import React, { useEffect, useState } from "react";
import * as XLSX from "xlsx";

const History = () => {
  const [listHistory, setListHistory] = useState([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [maVatTu, setMaVatTu] = useState("");
  const [nguon, setNguon] = useState("");
  const [dich, setDich] = useState("");

  const addDays = (date, days) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result.toISOString().split("T")[0];
  };

  const fetchHistory = async () => {
    try {
      const params = new URLSearchParams();

      if (startDate) params.append("start_date", startDate);
      if (endDate) params.append("end_date", endDate);
      if (maVatTu) params.append("ma_vat_tu", maVatTu);
      if (nguon) params.append("nguon", nguon);
      if (dich) params.append("dich", dich);

      const response = await fetch(
        `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.getvattu.get_transaction?${params.toString()}`,
        {
          method: "GET",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        }
      );

      const result = await response.json();

      if (response.ok) {
        setListHistory(result.message);
      } else {
        console.error("Failed to fetch data", result);
      }
    } catch (err) {
      console.error("Error:", err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const exportToExcel = () => {
    if (listHistory.length === 0) {
      toast.warning("Không có dữ liệu để xuất");
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(listHistory); // Chuyển dữ liệu sang sheet Excel
    const workbook = XLSX.utils.book_new(); // Tạo workbook mới
    XLSX.utils.book_append_sheet(workbook, worksheet, "Danh sách"); // Thêm sheet vào workbook

    XLSX.writeFile(workbook, "Lich_su.xlsx"); // Lưu file
    toast.success("Xuất file Excel thành công!");
  };

  return (
    <div className="p-2">
      <h2 className="text-lg font-bold mb-4">Lịch sử giao dịch</h2>

      {/* Filter Section */}
      <div className="mb-5 flex items-center gap-2">
        <label className="flex items-center space-x-2">
          <span>From:</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="border border-gray-300 rounded px-2 py-1"
          />
        </label>
        <label className="flex items-center space-x-2">
          <span>To:</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="border border-gray-300 rounded px-2 py-1"
          />
        </label>
        <label className="flex items-center">
          <span>Mã:</span>
          <input
            type="text"
            value={maVatTu}
            onChange={(e) => setMaVatTu(e.target.value)}
            className="border w-2/3 border-gray-300 rounded px-2 py-1"
          />
        </label>
        <label className="flex items-center">
          <span>Nguồn:</span>
          <input
            type="text"
            value={nguon}
            onChange={(e) => setNguon(e.target.value)}
            className="border w-2/3 border-gray-300 rounded px-2 py-1"
          />
        </label>
        <label className="flex items-center ">
          <span>Đích:</span>
          <input
            type="text"
            value={dich}
            onChange={(e) => setDich(e.target.value)}
            className="border w-2/3 border-gray-300 rounded px-2 py-1"
          />
        </label>
        <button
          onClick={fetchHistory}
          className="bg-green-500 text-white p-2 rounded shadow hover:bg-green-600 transition"
        >
          Tìm
        </button>
        <button
          onClick={exportToExcel}
          className="bg-blue-500 text-white p-2 rounded shadow hover:bg-blue-600 transition"
        >
          Export
        </button>
      </div>

      {/* History Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-300">
          <thead className="bg-green-400">
            <tr>
              <th className="border px-4 py-2">STT</th>
              <th className="border px-4 py-2">Mã vật tư</th>
              <th className="border px-4 py-2">Tên vật tư</th>
              <th className="border px-4 py-2">Số lượng</th>
              <th className="border px-4 py-2">Nguồn</th>
              <th className="border px-4 py-2">Đích</th>
              <th className="border px-4 py-2">Thời gian</th>
              <th className="border px-4 py-2">Loại giao dịch</th>
              <th className="border px-4 py-2">Ghi chú</th>
            </tr>
          </thead>
          <tbody>
            {listHistory.length > 0 ? (
              listHistory.map((item, index) => (
                <tr
                  key={item.creation}
                  className="odd:bg-white even:bg-green-100"
                >
                  <td className="border px-4 py-2 text-center">{index + 1}</td>
                  <td className="border px-4 py-2 text-center">
                    {item.ma_vat_tu}
                  </td>
                  <td className="border px-4 py-2 text-center">{item.ten}</td>
                  <td className="border px-4 py-2 text-center">
                    {item.sl_chuyen}
                  </td>
                  <td className="border px-4 py-2 text-center">
                    {item.nguon || "N/A"}
                  </td>
                  <td className="border px-4 py-2 text-center">
                    {item.dich || "N/A"}
                  </td>
                  <td className="border px-4 py-2 text-center">
                    {new Date(item.creation).toLocaleString()}
                  </td>
                  <td className="border px-4 py-2 text-center">
                    {item.loai_gd}
                  </td>
                  <td className="border px-4 py-2 text-center">
                    {item.ghi_chu}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" className="border px-4 py-2 text-center">
                  Không có dữ liệu.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default History;
