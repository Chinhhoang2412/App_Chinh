import moment from 'moment';
import React, { useState } from 'react';
import { toast } from 'react-toastify';

const FormXacNhan = ({ onClose, onSuccess, activeButton, currentItem }) => {
  const [maNv, setMaNv] = useState("");
  const [boPhan, setBoPhan] = useState("");
  const [hoVaTen, setHoVaTen] = useState("");
  const [loading, setLoading] = useState(false); // Thêm trạng thái loading

  const getCurrentDatetime = () => {
    const currentDatetime = new Date();
    const year = currentDatetime.getFullYear();
    const month = String(currentDatetime.getMonth() + 1).padStart(2, "0");
    const day = String(currentDatetime.getDate()).padStart(2, "0");
    const hours = String(currentDatetime.getHours()).padStart(2, "0");
    const minutes = String(currentDatetime.getMinutes()).padStart(2, "0");
    const seconds = String(currentDatetime.getSeconds()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  const calculateTotalTime = (startTime, endTime = new Date()) => {
    const start = moment(startTime); // Sử dụng moment để chuyển đổi thời gian
    const end = moment(endTime);

    if (!start.isValid() || !end.isValid()) {
      console.error("Thời gian không hợp lệ");
      return NaN;
    }

    const diffInMinutes = end.diff(start, "minutes"); // Tính sự khác biệt trong phút
    return diffInMinutes;
  };

  const handleSubmitMaNv = async () => {
    setLoading(true);
    try {
      // Bước 1: Lấy dữ liệu nhân viên
      const response = await fetch(`https://apps.htmp.vn:444/api/resource/HCNS - QL Nhan su/${maNv}`, {
        method: "GET",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
      });
      const data = await response.json();

      if (response.ok) {
        const result = data.data;

        setBoPhan(result.bo_phan);
        setHoVaTen(result.ho_va_ten);

        // Bước 2: Kiểm tra điều kiện và cập nhật dữ liệu
        if (result?.bo_phan === 'Ca A' || result?.bo_phan === 'Ca B' || result?.bo_phan === currentItem.bo_phan || result?.phong_ban === 'Sản xuất') {
          const apiUrl = `https://apps.htmp.vn:444/api/resource/Data Dung May/${currentItem.name}`;
          const putData = {
            nguoi_xac_nhan: maNv,
            ho_ten_nguoi_xac_nhan: hoVaTen,
            trang_thai: 1,
            tg_xac_nhan: getCurrentDatetime(),
            tong_tg_dung_may: calculateTotalTime(currentItem.tg_dung_may),
          };

          const putResponse = await fetch(apiUrl, {
            method: "PUT",
            headers: {
              Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
              "Content-Type": "application/json",
            },
            body: JSON.stringify(putData),
          });

          if (putResponse.ok) {
            toast.success("Xác nhận thành công");
            onSuccess(); // Gọi callback khi thành công
            onClose(); // Đóng form sau khi xử lý thành công
          } else {
            toast.error("Cập nhật thất bại");
          }
        } else {
          toast.warning("Bộ phận này không thể xử lý");
        }
      } else {
        toast.error(data.message || "Không tìm thấy thông tin cho mã NV này.");
      }
    } catch (error) {
      toast.error("Có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div >

      <input
        className='border mr-2 p-2 rounded-lg '
        type='text'
        placeholder='VD: HP1234'
        value={maNv}
        onChange={(e) => setMaNv(e.target.value)}
      />
      <button className='rounded-lg bg-blue-500 text-white py-2 px-4' onClick={handleSubmitMaNv} disabled={loading}>
        {loading ? "Đang xử lý..." : "Xác nhận"}
      </button>
      {boPhan && (
        <div>
          <p>Bộ phận: {boPhan}</p>
          <p>Họ và Tên: {hoVaTen}</p>
        </div>
      )}
    </div>
  );
};

export default FormXacNhan;
