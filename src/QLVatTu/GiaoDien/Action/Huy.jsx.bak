import React, { useState } from "react";
import { toast } from "react-toastify";

const Huy = ({ selectedHang, onClose, onSuccess }) => {
  const [inputQty, setInputQty] = useState("");
  const [maNv, setMaNv] = useState(""); // State cho Mã Nhân Viên
  const [ghiChu, setGhiChu] = useState(""); // State cho Ghi Chú

  const handleXoa = async (e) => {
    e.preventDefault();

    if (!inputQty || parseInt(inputQty) <= 0) {
      toast.error("Số lượng phải là số nguyên dương!");
      return;
    }
    if (!maNv.trim()) {
      toast.error("Vui lòng nhập mã nhân viên!");
      return;
    }

    try {
      const apiUrl = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.getvattu.delete_reduce`;
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id_vitri: selectedHang.id_vitri,
          id_hang: selectedHang.ma,
          so_luong: parseInt(inputQty),
          ma_nv: maNv,
          ghi_chu: ghiChu,
        }),
      });

      if (response.ok) {
        toast.success("Loại bỏ thành công");
        onSuccess();
        onClose();
      } else {
        const errorData = await response.json();
        toast.error(`Lỗi: ${errorData.message || "Không xác định"}`);
      }
    } catch (error) {
      toast.error("Có lỗi xảy ra. Vui lòng thử lại.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-96">
        <label className="block mb-2 font-medium">Nhập số lượng cần giảm:</label>
        <input
          type="number"
          value={inputQty}
          onChange={(e) => setInputQty(e.target.value)}
          placeholder="Nhập số lượng..."
          className="w-full p-2 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none mb-4"
        />
        <label className="block mb-2 font-medium">Mã nhân viên:</label>
        <input
          type="text"
          value={maNv}
          onChange={(e) => setMaNv(e.target.value)}
          placeholder="Nhập mã nhân viên..."
          className="w-full p-2 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none mb-4"
        />
        <label className="block mb-2 font-medium">Ghi chú:</label>
        <textarea
          value={ghiChu}
          onChange={(e) => setGhiChu(e.target.value)}
          placeholder="Nhập ghi chú..."
          className="w-full p-2 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none mb-4"
        ></textarea>
        <div className="flex justify-end space-x-4">
          <button
            className="bg-gray-500 text-white px-4 py-2 rounded-md"
            onClick={onClose}
          >
            Hủy
          </button>
          <button
            className="bg-red-500 text-white px-4 py-2 rounded-md"
            onClick={handleXoa}
          >
            Xoá
          </button>
        </div>
      </div>
    </div>
  );
};

export default Huy;
