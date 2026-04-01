import React, { useState } from "react";
import * as XLSX from "xlsx";

const Lr = () => {
  const [list, setList] = useState([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState(new Date().toISOString().split("T")[0]);

  const fetchData = async () => {
    if (!startDate || !endDate) {
      alert("Vui lòng chọn ngày bắt đầu và ngày kết thúc");
      return;
    }

    const apiUrl = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.datasausx.bao_cao_lr?start=${startDate}&end=${endDate}`;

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

    const summaryData = list.map(({ ng_trong_lr, ng_truoc_lr,...item }) => item);

    const ngTrongData = list.flatMap(({ ngay, ma_sp, ng_trong_lr }) =>
      ng_trong_lr.map((item) => ({ ngay, ma_sp, ...item }))
    );
  
    const ngTruocData = list.flatMap(({ ngay, ma_sp, ng_truoc_lr }) =>
      ng_truoc_lr.map((item) => ({ ngay, ma_sp, ...item }))
    );
    
    const workbook = XLSX.utils.book_new();

    const summarySheet = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet,"Tổng hợp")

    const ngTrongSheet = XLSX.utils.json_to_sheet(ngTrongData);
    XLSX.utils.book_append_sheet(workbook, ngTrongSheet, "NG trong LR");

    const ngTruocSheet = XLSX.utils.json_to_sheet(ngTruocData);
    XLSX.utils.book_append_sheet(workbook, ngTruocSheet, "NG truoc LR");

    XLSX.writeFile(workbook, `Bao_cao_lr-${formattedDate}.xlsx`);
  };

  return (
    <div>
      <div className="flex justify-between items-center m-2">
  
        <h2 className="text-center text-2xl font-bold">
          Báo Cáo Lắp Ráp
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
  
      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-300 text-left">
          <thead className="bg-green-400">
            <tr>
              <th className="border px-4 py-2 text-center">ID</th>
              <th className="border px-4 py-2">Ngày</th>
              <th className="border px-4 py-2">Mã SP</th>
              <th className="border px-4 py-2">Khách Hàng</th>
              <th className="border px-4 py-2">TG setup</th>
              <th className="border px-4 py-2">TG bắt đầu</th>
              <th className="border px-4 py-2">TG kết thúc</th>
              <th className="border px-4 py-2">Tổng giờ dừng</th>
              <th className="border px-4 py-2">TG làm việc</th>
              <th className="border px-4 py-2">SL KH</th>
              <th className="border px-4 py-2">SL SX</th>
              <th className="border px-4 py-2">SL OK</th>
              <th className="border px-4 py-2">SL NG</th>
              <th className="border px-4 py-2">NG linh kiện</th>
              <th className="border px-4 py-2">Số người</th>
            </tr>
          </thead>
          <tbody>
            {list.length > 0 ? (
              list.map((item, index) => (
                <tr
                  key={index}
                  className={index % 2 === 0 ? "bg-white" : "bg-green-100"}
                >
                  <td className="border px-4 py-2 text-center">{item.name}</td>
                  <td className="border px-4 py-2">{item.ngay}</td>
                  <td className="border px-4 py-2">{item.ma_sp}</td>
                  <td className="border px-4 py-2">{item.khach_hang}</td>
                  <td className="border px-4 py-2">{item.tg_setup}</td>
                  <td className="border px-4 py-2">{item.tg_bd}</td>
                  <td className="border px-4 py-2">{item.tg_kt}</td>
                  <td className="border px-4 py-2">{item.tong_gio_dung}</td>
                  <td className="border px-4 py-2">{item.tg_lam_viec}</td>
                  <td className="border px-4 py-2">{item.sl_kh}</td>
                  <td className="border px-4 py-2">{item.sl_sx}</td>
                  <td className="border px-4 py-2">{item.sl_ok}</td>
                  <td className="border px-4 py-2">{item.sl_ng}</td>
                  <td className="border px-4 py-2">{item.ng_linh_kien}</td>
                  <td className="border px-4 py-2">{item.so_nguoi}</td>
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

export default Lr;