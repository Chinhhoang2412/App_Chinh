import React, { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const DieuChinh = ({ fromDate, toDate }) => {
  const [data, setData] = useState([]);
  const [maVT, setMaVT] = useState("");
  const [filterMaVT, setFilterMaVT] = useState("");
  const [filterKH, setFilterKH] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");

  const filteredData = data
    .filter((item) =>
      filterMaVT
        ? item.mavattu?.toLowerCase().includes(filterMaVT.toLowerCase())
        : true
    )
    .filter((item) =>
      filterKH
        ? item.tenkhachhang?.toLowerCase().includes(filterKH.toLowerCase())
        : true
    )
    .sort((a, b) => {
      const dateA = new Date(a.ngaythang);
      const dateB = new Date(b.ngaythang);

      return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
    });

  const fetchData = async (filters) => {
    if (!fromDate || !toDate) {
      alert("Vui lòng chọn từ ngày - đến ngày");
      return;
    }

    const baseFilters = [
      ["ngaythang", "between", [fromDate, toDate]],
      ...filters,
    ];

    const res = await fetch(
      `https://apps.htmp.vn:444/api/resource/Quan ly xuat nhap vat tu` +
        `?limit=1000` +
        `&fields=["name","ngaythang","mavattu","tenvattu","tenkhachhang","soluongxuat","soluongnhap","dieu_chinh"]` +
        `&filters=${encodeURIComponent(JSON.stringify(baseFilters))}`,
      {
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
      }
    );

    const result = await res.json();
    setData(result.data || []);
  };

  const handleSearchByMaVT = () => {
    if (!maVT) {
      alert("Vui lòng nhập mã vật tư");
      return;
    }
    fetchData([["mavattu", "=", maVT]]);
  };

  const handleViewDieuChinh = () => {
    fetchData([["dieu_chinh", "=", 1]]);
  };

  const exportToExcel = () => {
    if (data.length === 0) {
      alert("Không có dữ liệu để xuất!");
      return;
    }

    // Chuẩn bị dữ liệu cho Excel
    const exportData = data.map((item, index) => ({
      STT: index + 1,
      Ngày: item.ngaythang,
      "Khách hàng": item.tenkhachhang,
      "Mã vật tư": item.mavattu,
      "Tên vật tư": item.tenvattu,
      "SL Xuất": item.soluongxuat || 0,
      "SL Nhập": item.soluongnhap || 0,
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "NhapXuat");

    // Xuất file
    const fileName = `NhapXuat_${fromDate}_${toDate}.xlsx`;
    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(new Blob([wbout], { type: "application/octet-stream" }), fileName);
  };

  const tongXuat = filteredData.reduce(
    (sum, item) => sum + (item.soluongxuat || 0),
    0
  );
  const tongNhap = filteredData.reduce(
    (sum, item) => sum + (item.soluongnhap || 0),
    0
  );

  return (
    <div className="p-4">
      <h2 className="font-bold text-lg mb-2">Danh sách nhập xuất vật tư</h2>

      <div className="flex justify-between items-center gap-3 p-2">
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Nhập mã vật tư..."
            value={maVT}
            onChange={(e) => setMaVT(e.target.value.toUpperCase())}
            className="border px-2 py-1 rounded w-60"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSearchByMaVT();
              }
            }}
          />

          <button
            onClick={handleSearchByMaVT}
            className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
          >
            Tìm
          </button>
        </div>

        <button
          onClick={exportToExcel}
          className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-700"
        >
          Xuất Excel
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleViewDieuChinh}
            className="bg-orange-500 text-white px-3 py-1 rounded hover:bg-orange-600"
          >
            Xem điều chỉnh
          </button>
          <input
            type="text"
            placeholder="Lọc mã VT..."
            value={filterMaVT}
            onChange={(e) => setFilterMaVT(e.target.value)}
            className="border px-2 py-1 rounded w-48"
          />
          <input
            type="text"
            placeholder="Lọc khách hàng..."
            value={filterKH}
            onChange={(e) => setFilterKH(e.target.value)}
            className="border px-2 py-1 rounded w-48"
          />
        </div>
      </div>

      {/* Bảng dữ liệu */}
      <table className="w-full border border-gray-300 text-sm">
        <thead className="bg-gray-100">
          <tr>
            <th className="border px-2 py-1">Ngày</th>
            <th className="border px-2 py-1">Khách hàng</th>
            <th className="border px-2 py-1">Mã VT</th>
            <th className="border px-2 py-1">Tên VT</th>
            <th className="border px-2 py-1">SL Xuất ({tongXuat})</th>
            <th className="border px-2 py-1">SL Nhập ({tongNhap})</th>
            <th className="border px-2 py-1">Điều chỉnh</th>
          </tr>
        </thead>
        <tbody>
          {filteredData.length > 0 ? (
            filteredData.map((item, i) => (
              <tr key={i} className="hover:bg-gray-50">
                <td className="border px-2 py-1">{item.ngaythang}</td>
                <td className="border px-2 py-1">{item.tenkhachhang}</td>
                <td className="border px-2 py-1">{item.mavattu}</td>
                <td className="border px-2 py-1">{item.tenvattu}</td>
                <td className="border px-2 py-1 text-right">
                  {item.soluongxuat}
                </td>
                <td className="border px-2 py-1 text-right">
                  {item.soluongnhap}
                </td>
                <td className="border px-2 py-1 text-right">
                  {item.dieu_chinh === 1 ? "✓" : ""}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="7" className="text-center py-3 text-gray-500">
                Không có dữ liệu trong khoảng thời gian này
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default DieuChinh;
