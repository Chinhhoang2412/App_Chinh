import React, { useEffect, useState } from "react";
import * as XLSX from 'xlsx'; 

const ListAllYear = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fromDate, setFromDate] = useState("2025-01-01");
  const [toDate, setToDate] = useState("2025-12-31");
  const [maNv, setMaNv] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch(
        `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.kaizen.list_sl_kz_nv?from_date=${fromDate}&to_date=${toDate}`,
        {
          method: "GET",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        }
      );
      const result = await res.json();
      if (result.message) {
        setData(result.message);
        setFilteredData(result.message);
      } else {
        setData([]);
        setFilteredData([]);
      }
    } catch (error) {
      console.error("Lỗi khi lấy dữ liệu:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const filtered = data.filter(
      (x) =>
        x.ma_nv?.toLowerCase().includes(maNv.toLowerCase()) ||
        x.ho_ten?.toLowerCase().includes(maNv.toLowerCase())
    );
    setFilteredData(filtered);
  }, [maNv, data]);

  const exportExcel = () => {
    if (!filteredData || filteredData.length === 0) {
      alert("Không có dữ liệu để xuất Excel!");
      return;
    }

    const ws = XLSX.utils.json_to_sheet(
      filteredData.map((item, index) => ({ // Sửa lại: Dùng filteredData thay vì data
        STT: index + 1,
        "Mã NV": item.ma_nv,
        "Họ tên": item.ho_ten,
        "Chức danh": item.chuc_danh,
        "Phòng ban": item.phong_ban, // <--- ĐÃ THÊM CỘT PHÒNG BAN VÀO EXCEL
        "Số lượng": item.so_luong,
      }))
    );

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Kaizen");
    XLSX.writeFile(wb, `Kaizen_${fromDate}_${toDate}.xlsx`);
  };

  useEffect(() => {
    fetchData();
  }, [fromDate, toDate]);

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4 text-center text-blue-700">
        Danh sách Kaizen được duyệt
      </h2>

      {/* Bộ lọc thời gian */}
      <div className="flex items-center justify-center gap-4 mb-4">
        <div>
          <label className="mr-2 font-semibold text-gray-700">Từ ngày:</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="border rounded px-2 py-1"
          />
        </div>
        <div>
          <label className="mr-2 font-semibold text-gray-700">Đến ngày:</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="border rounded px-2 py-1"
          />
        </div>
        <div>
          <label className="mr-2 font-semibold text-gray-700">Mã NV:</label>
          <input
            type="text"
            value={maNv}
            onChange={(e) => setMaNv(e.target.value)}
            placeholder="Nhập mã NV..."
            className="border rounded px-2 py-1"
          />
        </div>
        <button
          onClick={exportExcel}
          className="bg-green-600 text-white px-4 py-1 rounded hover:bg-green-700"
        >
          Xuất Excel
        </button>
      </div>

      {loading ? (
        <div className="text-center text-gray-500">Đang tải dữ liệu...</div>
      ) : (
        <table className="w-full border border-gray-300">
          <thead className="bg-blue-100">
            <tr>
              <th className="border px-2 py-1">STT</th>
              <th className="border px-2 py-1">Mã NV</th>
              <th className="border px-2 py-1">Họ tên</th>
              <th className="border px-2 py-1">Chức danh</th> {/* <--- ĐÃ THÊM */}
              <th className="border px-2 py-1">Phòng ban</th> {/* <--- ĐÃ THÊM */}
              <th className="border px-2 py-1">Số lượng</th>
            </tr>
          </thead>
          <tbody>
            {filteredData && filteredData.length > 0 ? (
              filteredData.map((item, index) => (
                <tr
                  key={item.ma_nv || index}
                  className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                >
                  <td className="border px-2 py-1 text-center">{index + 1}</td>
                  <td className="border px-2 py-1 text-center">{item.ma_nv}</td>
                  <td className="border px-2 py-1">{item.ho_ten}</td>
                  <td className="border px-2 py-1">{item.chuc_danh}</td> {/* <--- ĐÃ THÊM */}
                  <td className="border px-2 py-1">{item.phong_ban}</td> {/* <--- ĐÃ THÊM */}
                  <td className="border px-2 py-1 text-center">
                    {item.so_luong}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="text-center py-2 text-gray-500"> {/* Sửa colspan thành 5 */}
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

export default ListAllYear;