import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import * as XLSX from "xlsx";

const ListAllYear = () => {
  const currentYear = new Date().getFullYear();

  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(false);

  const [fromDate, setFromDate] = useState(`${currentYear}-01-01`);
  const [toDate, setToDate] = useState(`${currentYear}-12-31`);
  const [maNv, setMaNv] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch(
        `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.kaizen.list_sl_kz_nv?from_date=${fromDate}&to_date=${toDate}`,
        {
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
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
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [fromDate, toDate]);

  useEffect(() => {
    const filtered = data.filter(
      (x) =>
        x.ma_nv?.toLowerCase().includes(maNv.toLowerCase()) ||
        x.ho_ten?.toLowerCase().includes(maNv.toLowerCase())
    );
    setFilteredData(filtered);
  }, [maNv, data]);

  const exportExcel = () => {
    if (!filteredData.length) return;

    const ws = XLSX.utils.json_to_sheet(
      filteredData.map((item, index) => ({
        STT: index + 1,
        "Mã NV": item.ma_nv,
        "Họ tên": item.ho_ten,
        "Chức danh": item.chuc_danh,
        "Phòng ban": item.phong_ban,
        "Số lượng": item.so_luong,
      }))
    );

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Kaizen");
    XLSX.writeFile(wb, `Kaizen_${fromDate}_${toDate}.xlsx`);
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold text-center mb-4">
        Danh sách Kaizen được duyệt
      </h2>

      {/* FILTER */}
      <div className="flex flex-wrap gap-4 mb-4 items-end">
        <div>
          <label className="block text-sm">Từ ngày</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="border px-2 py-1 rounded"
          />
        </div>

        <div>
          <label className="block text-sm">Đến ngày</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="border px-2 py-1 rounded"
          />
        </div>

        <input
          type="text"
          placeholder="Nhập mã NV hoặc tên"
          value={maNv}
          onChange={(e) => setMaNv(e.target.value)}
          className="border px-3 py-1 rounded w-48"
        />

        <button
          onClick={exportExcel}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Xuất Excel
        </button>

        <b className="ml-auto">Tổng: {filteredData.length}</b>
      </div>

      {/* TABLE */}
      <div className="overflow-auto max-h-[520px] border rounded">
        {loading ? (
          <div className="text-center py-10">Loading...</div>
        ) : (
          <table className="min-w-full border-collapse">
            <thead className="bg-gray-100 sticky top-0">
              <tr>
                <th className="border px-2 py-1">STT</th>
                <th className="border px-2 py-1">Mã NV</th>
                <th className="border px-2 py-1">Họ tên</th>
                <th className="border px-2 py-1">Chức danh</th>
                <th className="border px-2 py-1">Phòng ban</th>
                <th className="border px-2 py-1 text-center">Số lượng</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((item, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="border px-2 py-1 text-center">
                    {index + 1}
                  </td>
                  <td className="border px-2 py-1">{item.ma_nv}</td>
                  <td className="border px-2 py-1">{item.ho_ten}</td>
                  <td className="border px-2 py-1">{item.chuc_danh}</td>
                  <td className="border px-2 py-1">{item.phong_ban}</td>
                  <td className="border px-2 py-1 text-center">
                    {item.so_luong}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ListAllYear;