import React, { useState } from "react";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import Transfer from "./TransferItem/Transfer";

const Code = () => {
  const [hangId, setHangId] = useState("");
  const [listHang, setListHang] = useState([]);
  const [total, setTotal] = useState(0);
  const [showTransfer, setShowTransfer] = useState(false);

  const fetchHang = async () => {
    if (!hangId) {
      toast.warning("Vui lòng nhập mã vật tư!");
      return;
    }
    const apiUrl = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.getvattu.get_hanghoa?id_hang=${hangId}`;

    try {
      const response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();

      if (response.ok) {
        setListHang(result.message);
        conculateTotal(result.message);
      } else {
        toast.error("Lỗi khi lấy dữ liệu: ");
      }
    } catch (error) {
      toast.error("Không thể kết nối đến API.");
    }
  };

  const handleAdd = () => {
    fetchHang();
  };

  const conculateTotal = (data) => {
    const total = data.reduce((sum, hang) => sum + (hang.so_luong || 0), 0);
    setTotal(total);
  };

  const exportToExcel = () => {
    if (listHang.length === 0) {
      toast.warning("Không có dữ liệu để xuất");
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(listHang); // Chuyển dữ liệu sang sheet Excel
    const workbook = XLSX.utils.book_new(); // Tạo workbook mới
    XLSX.utils.book_append_sheet(workbook, worksheet, "Danh sách"); // Thêm sheet vào workbook

    XLSX.writeFile(workbook, "Quản lý theo mã.xlsx"); // Lưu file
    toast.success("Xuất file Excel thành công!");
  };

  return (
    <div className="p-2 bg-gray-100 min-h-screen">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className=" flex gap-2">
          <input
            type="text"
            placeholder="Nhập mã vật tư"
            value={hangId}
            onChange={(e) => setHangId(e.target.value)}
            className="border border-gray-300 rounded px-2 py-1 w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={fetchHang}
            className="bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Tìm kiếm
          </button>
        </div>
        <button
          onClick={exportToExcel}
          className="bg-blue-500 text-white px-2 py-1 rounded shadow hover:bg-blue-600 transition"
        >
          Export
        </button>
        <button
            onClick={() => setShowTransfer(true)}
            className="bg-blue-500 px-2 py-1 rounded-md text-white"
          >
            Chuyển mã
          </button>
      </div>
      <table className="table-auto w-full justify-center bg-white border border-gray-300 rounded">
        <thead className="bg-green-400">
          <tr>
            <th className="border px-4 py-2">STT</th>
            <th className="border px-4 py-2">Vị trí</th>
            <th className="border px-4 py-2">Mã vật tư</th>
            <th className="border px-4 py-2">Tên vật tư</th>
            <th className="border px-4 py-2">Số lượng ({total})</th>
          </tr>
        </thead>
        <tbody>
          {listHang.length > 0 ? (
            listHang.map((item, index) => (
              <tr
                key={index}
                className={index % 2 === 0 ? "bg-white" : "bg-green-100"}
              >
                <td className="border px-4 py-2 text-center">{index + 1}</td>
                <td className="border px-4 py-2">{item.id_vitri}</td>
                <td className="border px-4 py-2">{item.ma}</td>
                <td className="border px-4 py-2">{item.ten}</td>
                <td className="border px-4 py-2 text-center">
                  {item.so_luong}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan="5"
                className="border px-4 py-2 text-center text-gray-500"
              >
                Không có dữ liệu
              </td>
            </tr>
          )}
        </tbody>
      </table>
      {showTransfer && (
        <Transfer
          onClose={() => setShowTransfer(false)}
          onSuccess={handleAdd}
        />
      )}
    </div>
  );
};

export default Code;
