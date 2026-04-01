import React, { useEffect, useState } from "react";
import {toast} from 'react-toastify'
import Select from 'react-select'
import { Vitri } from "../../../InputKho/Vitri";

const Transfer = ({ hangHoa, onClose, onTransferSuccess }) => {
    const [selectedVitri, setSelectedVitri] = useState(null);
  const [formData, setFormData] = useState({
    id_hang: hangHoa.ma,
    so_luong: "",
    ma_nv: "",
    ghi_chu: "",
  });

  const vtOptions = Vitri.map((e) => ({
    value: e,
    label: e,
  }));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  

  const handleBlur = (e) => {
    const { value } = e.target;
    const maNvRegex = /^HP\d{4}$/; // "HP" theo sau bởi 4 chữ số
    if (!maNvRegex.test(value)) {
      toast.error("Mã nhân viên bắt đầu bằng 'HP****'");
      setFormData({ ...formData, ma_nv: "" });
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const apiUrl = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.getvattu.transfer_hang_hoa`;
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        nguon: hangHoa.id_vitri,
        dich: selectedVitri?.value,
        id_hang: formData.id_hang,
        so_luong: formData.so_luong,
        ma_nv: formData.ma_nv,
        ghi_chu: formData.ghi_chu,
      }),
    });

    if (response.ok) {
      toast.success('Điều chuyển thành công !');
      onTransferSuccess();
      onClose(); // Đóng form khi thành công
    } else {
      toast.error("Có lỗi xảy ra.");
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-gray-500 bg-opacity-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-2/3 max-w-3xl">
        <h2 className="text-xl font-bold mb-4">Điều chuyển hàng hóa</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block mb-2 font-medium">Vị trí đích</label>
            <Select
            value={selectedVitri}
            options={vtOptions}
            onChange={e=>setSelectedVitri(e)}
            placeholder="Chọn Vị Trí"
            isClearable
          />
          </div>
          <div className="mb-4">
            <label className="block mb-2 font-medium">Số lượng</label>
            <input
              type="number"
              name="so_luong"
              value={formData.so_luong}
              onChange={handleChange}
              placeholder="Nhập số lượng"
              className="w-full p-2 border rounded-md"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block mb-2 font-medium">Mã nhân viên</label>
            <input
              type="text"
              name="ma_nv"
              value={formData.ma_nv}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Nhập mã nhân viên điều chuyển"
              className="w-full p-2 border rounded-md"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block mb-2 font-medium">Ghi chú</label>
            <textarea
              name="ghi_chu"
              value={formData.ghi_chu}
              onChange={handleChange}
              placeholder="Nhập ghi chú"
              className="w-full p-2 border rounded-md"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="mr-4 bg-gray-400 text-white px-4 py-2 rounded-md"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="bg-blue-500 text-white px-4 py-2 rounded-md"
            >
              Xác nhận
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Transfer;
