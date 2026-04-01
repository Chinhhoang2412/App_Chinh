import React, { useState } from "react";
import * as XLSX from "xlsx";

const Hot = () => {
  const [list, setList] = useState([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState(new Date().toISOString().split("T")[0]);

  const fetchData = async () => {
    if (!startDate || !endDate) {
      alert("Vui lòng chọn ngày bắt đầu và ngày kết thúc");
      return;
    }

    const apiUrl = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.datasausx.bao_cao_hot?start=${startDate}&end=${endDate}`;

    try {
      const response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) throw new Error("Lỗi khi lấy dữ liệu");

      const result = await response.json();
      setList(result.message);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const exportToExcel = () => {
    const today = new Date();
    const formattedDate = `${String(today.getDate()).padStart(2, "0")}${String(today.getMonth() + 1).padStart(2, "0")}${today.getFullYear().toString().slice(-2)}`;

    const summaryData = list.map(({ bang_loi, ...item }) => item);

    const detailData = list.flatMap(({ ngay, ma_sp, bang_loi }) =>
      bang_loi.flat().map((item) => ({ ngay, ma_sp, ...item }))
    );
    
    const workbook = XLSX.utils.book_new();
    const summarySheet = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet,"Tổng hợp")

    const detailSheet = XLSX.utils.json_to_sheet(detailData);
    XLSX.utils.book_append_sheet(workbook, detailSheet, "Chi tiết");
    XLSX.writeFile(workbook, `Bao_cao_hot-${formattedDate}.xlsx`);
  };

  return (
    <div>
      {/* Header với nút Import, SX và Thêm mới */}
      <div className="flex justify-between items-center m-2">
  
        <h2 className="text-center text-2xl font-bold">
          Báo Cáo Hot
        </h2>
  
        <div className="flex gap-2">
          <button
            onClick={exportToExcel}
            className="bg-green-500 p-2 rounded-md font-bold text-white"
          >
            Export Excel
          </button>
        </div>
      </div>
  
      {/* Bộ lọc dữ liệu theo ngày */}
      <div className="flex flex-wrap items-center mb-4 bg-gray-100 p-2 rounded-md shadow-sm gap-4">
        <div>
          <label className="mr-2 font-medium">Ngày bắt đầu:</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-40 p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>
  
        <div>
          <label className="mr-2 font-medium">Ngày kết thúc:</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-40 p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>
  
        <button
          onClick={fetchData}
          className="bg-blue-500 text-white p-2 rounded-md font-bold"
        >
          Lấy dữ liệu
        </button>
      </div>
  
      {/* Bảng hiển thị dữ liệu */}
      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-300 text-left">
          <thead className="bg-green-400">
            <tr>
              <th className="border px-4 py-2 text-center">STT</th>
              <th className="border px-4 py-2">Ngày</th>
              <th className="border px-4 py-2">Mã SP</th>
              <th className="border px-4 py-2">Khách Hàng</th>
              <th className="border px-4 py-2">Máy Hot</th>
              <th className="border px-4 py-2">Công đoạn</th>
              <th className="border px-4 py-2">TG bắt đầu</th>
              <th className="border px-4 py-2">TG kết thúc</th>
              <th className="border px-4 py-2">TG xử lý (phút)</th>
              <th className="border px-4 py-2">SL KH</th>
              <th className="border px-4 py-2">SL OK/CĐ</th>
              <th className="border px-4 py-2">Tổng NG huỷ</th>
              <th className="border px-4 py-2">Tổng số lần NG</th>
              <th className="border px-4 py-2">Phôi huỷ sau Hot</th>
            </tr>
          </thead>
          <tbody>
            {list.length > 0 ? (
              list.map((item, index) => (
                <tr
                  key={index}
                  className={index % 2 === 0 ? "bg-white" : "bg-green-100"}
                >
                  <td className="border px-4 py-2 text-center">{index + 1}</td>
                  <td className="border px-4 py-2">{item.ngay}</td>
                  <td className="border px-4 py-2">{item.ma_sp}</td>
                  <td className="border px-4 py-2">{item.khach_hang}</td>
                  <td className="border px-4 py-2">{item.may_hot}</td>
                  <td className="border px-4 py-2">{item.cong_doan}</td>
                  <td className="border px-4 py-2">{item.tg_bd}</td>
                  <td className="border px-4 py-2">{item.tg_kt}</td>
                  <td className="border px-4 py-2">{item.tg_xl}</td>
                  <td className="border px-4 py-2">{item.sl_kh}</td>
                  <td className="border px-4 py-2">{item.sl_ok_cd}</td>
                  <td className="border px-4 py-2">{item.tong_ng_huy}</td>
                  <td className="border px-4 py-2">{item.tong_hot_ng}</td>
                  <td className="border px-4 py-2">{item.phoi_huy_sau_hot}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" className="text-center py-4">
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

export default Hot;