import React, { useEffect, useState } from "react";
import Add from "./Add";

const New = () => {
  const [data, setData] = useState([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [showDialog, setShowDialog] = useState(false);

  const fetchData = async () => {
    let filterArray = [];

    // Lọc theo khoảng thời gian
    if (startDate && endDate) {
      filterArray.push(["ngay_nhap", ">=", startDate]);
      filterArray.push(["ngay_nhap", "<=", endDate]);
    }

    const filterQuery =
      filterArray.length > 0 ? `&filters=${JSON.stringify(filterArray)}` : "";

    const apiUrl = `https://apps.htmp.vn:444/api/resource/Mua moi vat tu/?limit=1000&fields=["name","ma","ten","so_luong","ngay_nhap","nha_cung_cap","vi_tri","trang_thai"]${filterQuery}`;
    
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        "Content-Type": "application/json",
      },
    });
    const result = await response.json();
    setData(result.data);
  };

  useEffect(() => {
    fetchData();
  }, [startDate, endDate]);

  return (
    <div className="p-2 min-h-screen">
      <div className="flex justify-between">
      <h2 className="text-lg font-bold">Danh sách vật tư mới</h2>
      <button onClick={() => setShowDialog(true)} className="font-bold p-2 rounded-md bg-blue-500 text-white">Thêm mới</button>
      </div>

      <Add showDialog={showDialog} setShowDialog={setShowDialog} fetchData={fetchData} />

      {/* Bộ lọc thời gian */}
      <div className="mb-5 flex items-center space-x-4">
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

      {/* Bảng dữ liệu */}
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
                  <td className="border px-4 py-2 text-center">{item.nha_cung_cap || "N/A"}</td>
                  <td className="border px-4 py-2 text-center">{item.vi_tri || "N/A"}</td>
                  <td className="border px-4 py-2 text-center">{item.trang_thai}</td>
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
    </div>
  );
};

export default New;
