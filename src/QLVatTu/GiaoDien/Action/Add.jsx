import React, { useState } from "react";
import { toast } from "react-toastify";
import Select from "react-select";
import { Vitri } from "../../../InputKho/Vitri";
import dataVT from "../../../BanTemVT/dataVT";

const Add = ({ onClose, onSuccess }) => {
  const [selectedVitri, setSelectedVitri] = useState(null);
  const [selectedMa, setSelectedMa] = useState(null);
  const [selectedTen, setSelectedTen] = useState(null);
  const [soLuong, setSoLuong] = useState("");
  const [maNv, setMaNv] = useState(() => localStorage.getItem("maNV") || "");
  const [ghiChu, setGhiChu] = useState(""); // Thêm state cho ghi_chu
  localStorage.setItem("maNV", maNv);

  const vtOptions = Vitri.map((e) => ({
    value: e,
    label: e,
  }));

  const maOptions = dataVT.map((e) => ({
    value: e.mavt,
    label: e.mavt,
  }));

  const tenOptions = dataVT.map((e) => ({
    value: e.tenvt,
    label: e.tenvt,
  }));

  const handleMaChange = (selectedOption) => {
    setSelectedMa(selectedOption);
    if (selectedOption) {
      const correspondingTen = dataVT.find(
        (item) => item.mavt === selectedOption.value
      )?.tenvt;
      setSelectedTen({ value: correspondingTen, label: correspondingTen });
    } else {
      setSelectedTen(null);
    }
  };

  // Xử lý khi thay đổi tên vật tư
  const handleTenChange = (selectedOption) => {
    setSelectedTen(selectedOption);
    if (selectedOption) {
      const correspondingMa = dataVT.find(
        (item) => item.tenvt === selectedOption.value
      )?.mavt;
      setSelectedMa({ value: correspondingMa, label: correspondingMa });
    } else {
      setSelectedMa(null);
    }
  };

  const handleSubmit = async () => {
    if (!selectedVitri) {
      toast.error("Vui lòng chọn vị trí!");
      return;
    }
    if (!selectedMa) {
      toast.error("Mã vật tư không được để trống!");
      return;
    }
    if (!soLuong || isNaN(soLuong) || parseInt(soLuong) <= 0) {
      toast.error("Số lượng phải là số nguyên dương!");
      return;
    }
    if (!maNv.trim()) {
      toast.error("Mã nhân viên không được để trống!");
      return;
    }

    try {
      const apiUrl = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.getvattu.add_update`;
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id_vitri: selectedVitri?.value,
          id_hang: selectedMa?.value,
          so_luong: parseInt(soLuong),
          ma_nv: maNv, // Đẩy mã nhân viên vào payload
          ghi_chu: ghiChu, // Đẩy ghi chú vào payload
        }),
      });

      const result = await response.json();
      if (response.ok) {
        toast.success("Cập nhật thành công");
        onSuccess();
        onClose();
      } else {
        console.error(result);
        toast.error(`Lỗi: ${result.message}`);
      }
    } catch (error) {
      console.error(error);
      toast.error("Có lỗi xảy ra. Vui lòng thử lại.");
    }
  };

  return (
    <div className="fixed inset-0 flex justify-center items-center bg-black bg-opacity-50 z-50">
      <div className="bg-white w-96 p-6 rounded-md shadow-lg">
        <h3 className="text-xl font-bold mb-4 text-center">Thêm Mới Vật Tư</h3>
        <div className="mb-4">
          <label className="block font-medium mb-1">Vị trí</label>
          <Select
            value={selectedVitri}
            options={vtOptions}
            onChange={(e) => setSelectedVitri(e)}
            placeholder="Chọn Vị Trí"
            isClearable
          />
        </div>
        <div className="mb-4">
          <label className="block font-medium mb-1">Mã vật tư</label>
          <Select
            value={selectedMa}
            options={maOptions}
            onChange={handleMaChange}
            placeholder="Chọn mã"
            isClearable
          />
        </div>
        <div className="mb-4">
          <label className="block font-medium mb-1">Tên vật tư</label>
          <Select
            value={selectedTen}
            options={tenOptions}
            onChange={handleTenChange}
            placeholder="Chọn tên"
            isClearable
          />
        </div>
        <div className="mb-4">
          <label className="block font-medium mb-1">Số lượng</label>
          <input
            type="number"
            value={soLuong}
            onChange={(e) => setSoLuong(e.target.value)}
            className="w-full p-2 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            placeholder="Nhập Số Lượng"
          />
        </div>
        <div className="mb-4">
          <label className="block font-medium mb-1">Mã nhân viên</label>
          <input
            type="text"
            value={maNv}
            onChange={(e) => setMaNv(e.target.value)}
            className="w-full p-2 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            placeholder="Nhập Mã Nhân Viên"
          />
        </div>
        <div className="mb-4">
          <label className="block font-medium mb-1">Ghi chú</label>
          <textarea
            value={ghiChu}
            onChange={(e) => setGhiChu(e.target.value)}
            className="w-full p-2 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            placeholder="Nhập Ghi Chú"
          />
        </div>
        <div className="flex justify-end gap-2">
          <button
            className="bg-gray-500 text-white px-4 py-2 rounded-md"
            onClick={onClose}
          >
            Hủy
          </button>
          <button
            className="bg-blue-500 text-white px-4 py-2 rounded-md"
            onClick={handleSubmit}
          >
            Thêm Mới
          </button>
        </div>
      </div>
    </div>
  );
};

export default Add;
