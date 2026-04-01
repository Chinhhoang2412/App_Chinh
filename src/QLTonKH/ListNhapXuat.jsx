import React, { useEffect, useState } from "react";
import Select from "react-select";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const ListNhapXuat = ({ fromDate, toDate, setParentData }) => {
  const [data, setData] = useState([]);
  const [khachHang, setKhachHang] = useState([]);
  const [selectedKh, setSelectedKh] = useState([]);
  const [maVTFilter, setMaVTFilter] = useState("");

  
  useEffect(() => {
    const fetchKh = async () => {
      const response = await fetch(
        `https://apps.htmp.vn:444/api/resource/Khach hang/?limit=1000&fields=["name","ten_khach_hang"]`,
        {
          method: "GET",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        }
      );
      const result = await response.json();
      const options = result.data.map((item) => ({
        value: item.name,
        label: item.ten_khach_hang,
      }));
      setKhachHang(options);
    };
    fetchKh();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      if (!fromDate || !toDate || selectedKh.length === 0) {
        setData([]);
        setParentData({ data: [], khachHang: [] });
        return;
      }

      let filters = [`["ngaythang", "between", ["${fromDate}", "${toDate}"]]`];

      if (selectedKh.length > 0) {
        const khValues = selectedKh.map((k) => k.value);
        filters.push(
          `["makhachhang", "in", [${khValues.map((v) => `"${v}"`).join(",")}]]`
        );
      }

      const filterString = `&filters=[${filters.join(",")}]`;

      const response = await fetch(
        `https://apps.htmp.vn:444/api/resource/Quan ly xuat nhap vat tu/?limit=1000&fields=["name","ngaythang","mavattu","tenvattu","makhachhang","tenkhachhang","soluongxuat","soluongnhap","dieu_chinh"]${filterString}`,
        {
          method: "GET",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        }
      );

      const result = await response.json();
      const sortedData = result.data.sort(
        (a, b) => new Date(a.ngaythang) - new Date(b.ngaythang)
      );
      setData(sortedData);
      setParentData({
        data: sortedData,
        khachHang: selectedKh,
      });
    };

    fetchData();
  }, [fromDate, toDate, selectedKh]);

  // ======== LỌC THEO MÃ VẬT TƯ ========
  const filteredData = data.filter((item) =>
    maVTFilter
      ? item.mavattu.toLowerCase().includes(maVTFilter.toLowerCase())
      : true
  );

  const exportToExcel = () => {
    if (filteredData.length === 0) {
      alert("Không có dữ liệu để xuất!");
      return;
    }

    // Chuẩn bị dữ liệu cho Excel
    const exportData = filteredData.map((item, index) => ({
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

      <div className="flex flex-wrap items-center gap-4 mb-4">
        <div className="w-64">
          <Select
            options={khachHang}
            value={selectedKh}
            onChange={(option) => setSelectedKh(option || [])}
            placeholder="Chọn khách hàng..."
            isClearable
            isMulti
          />
        </div>

        <div>
          <label>Mã vật tư:</label>
          <input
            type="text"
            className="border px-2 py-1 rounded ml-2"
            placeholder="Nhập mã vật tư..."
            value={maVTFilter}
            onChange={(e) => setMaVTFilter(e.target.value)}
          />
        </div>

        <button
          onClick={exportToExcel}
          className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-700"
        >
          Xuất Excel
        </button>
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
                  {item.dieu_chinh ===1 ?"✓":""}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" className="text-center py-3 text-gray-500">
                {!selectedKh
                  ? "Vui lòng chọn khách hàng để xem dữ liệu"
                  : "Không có dữ liệu trong khoảng thời gian này"}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ListNhapXuat;
