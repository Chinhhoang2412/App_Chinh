import React, { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const ListHCNS = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // Khởi tạo tuần hiện tại
  useEffect(() => {
    const now = new Date();
    const day = now.getDay();

    const diffToMonday = day === 0 ? -6 : 1 - day;
    const diffToSunday = day === 0 ? 0 : 7 - day;

    const start = new Date(now);
    start.setDate(now.getDate() + diffToMonday);
    start.setHours(0, 0, 0, 0);

    const end = new Date(now);
    end.setDate(now.getDate() + diffToSunday);
    end.setHours(23, 59, 59, 999);

    setFromDate(start.toLocaleDateString("en-CA"));
    setToDate(end.toLocaleDateString("en-CA"));
  }, []);

  // Tự load khi đổi ngày
  useEffect(() => {
    if (fromDate && toDate) fetchData();
  }, [fromDate, toDate]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const url = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.donxinnghi.get_don_nghi?from_date=${fromDate}&to_date=${toDate}`;

      const res = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        },
      });

      const result = await res.json();

      if (!result.message || result.message.length === 0) {
        setData([]);
        setError("Không có dữ liệu.");
      } else {
        setData(result.message);
      }
    } catch (err) {
      console.error(err);
      setError("Lỗi tải dữ liệu!");
    } finally {
      setLoading(false);
    }
  };

  const exportToExcel = () => {
    if (data.length === 0) return alert("Không có dữ liệu để xuất!");

    const exportData = data.map((item, idx) => ({
      STT: idx + 1,
      "Mã NV": item.ma_nv,
      "Chế độ": item.che_do,
      "Ngày duyệt": item.ngay_duyet,
      "Từ ngày": item.tu_ngay,
      "Đến ngày": item.den_ngay,
      "Nửa buổi đầu": item.nua_buoi_dau === 1 ? "X" : "",
      "Nửa buổi cuối": item.nua_buoi_cuoi === 1 ? "X" : "",
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Don nghi");

    const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(
      new Blob([buf], { type: "application/octet-stream" }),
      `Don_nghi_${fromDate}_to_${toDate}.xlsx`
    );
  };

  return (
    <div className="p-4">
      {/* Bộ lọc ngày */}
      <div className="flex items-center gap-3 mb-3">
        <div>
          <label className="text-sm mr-1">Từ ngày:</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="border px-2 py-1 rounded"
          />
        </div>

        <div>
          <label className="text-sm mr-1">Đến ngày:</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="border px-2 py-1 rounded"
          />
        </div>

        <button
          onClick={exportToExcel}
          className="ml-auto bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
        >
          Xuất Excel
        </button>
      </div>

      {loading && <p>Đang tải dữ liệu...</p>}
      {error && <p className="text-red-500">{error}</p>}

      {/* Table */}
      {!loading && (
        <table className="w-full border border-gray-300 text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-2 py-1">STT</th>
              <th className="border px-2 py-1">Mã NV</th>
              <th className="border px-2 py-1">Chế độ</th>
              <th className="border px-2 py-1">Ngày duyệt</th>
              <th className="border px-2 py-1">Từ ngày</th>
              <th className="border px-2 py-1">Đến ngày</th>
              <th className="border px-2 py-1">Buổi đầu</th>
              <th className="border px-2 py-1">Buổi cuối</th>
              <th className="border px-2 py-1">Ca đêm</th>
            </tr>
          </thead>

          <tbody>
            {data.length > 0 ? (
              data.map((item, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="border px-2 py-1 text-center">{i + 1}</td>
                  <td className="border px-2 py-1">{item.ma_nv}</td>
                  <td className="border px-2 py-1">{item.che_do}</td>
                  <td className="border px-2 py-1">{item.ngay_duyet}</td>
                  <td className="border px-2 py-1">{item.tu_ngay}</td>
                  <td className="border px-2 py-1">{item.den_ngay}</td>
                  <td className="border px-2 py-1 text-center">
                    {item.nua_buoi_dau === 1 ? "✔" : ""}
                  </td>
                  <td className="border px-2 py-1 text-center">
                    {item.nua_buoi_cuoi === 1 ? "✔" : ""}
                  </td>
                  <td className="border px-2 py-1 text-center">
                    {item.ca_dem === 1 ? "✔" : ""}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" className="border text-center py-3">
                  Không có dữ liệu
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ListHCNS;
