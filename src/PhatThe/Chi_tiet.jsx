import React from "react";

const Chi_tiet_phat_the = ({ onClose, details }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white p-4 rounded-md w-full max-w-lg">
        <h2 className="text-2xl font-bold mb-4">Chi tiết phạt thẻ</h2>
        <p>
          <strong>Ngày: </strong>
          {details.creation_date}
        </p>
        <p>
          <strong>Bộ phận: </strong>
          {details.bo_phan}
        </p>
        <p>
          <strong>Zone: </strong>
          {details.zone}
        </p>
        <p>
          <strong>PIC - Mã NV: </strong>
          {details.pic_ma_nv}
        </p>
        <p>
          <strong>PIC - Họ tên: </strong>
          {details.pic_ho_ten}
        </p>
        <p>
          <strong>Lý do phạt thẻ: </strong>
          {details.ly_do_phat}
        </p>
        <p>
          <strong>Thẻ vàng: </strong>
          {details.the_vang ? "Có" : "Không"}
        </p>
        <p>
          <strong>Thẻ đỏ: </strong>
          {details.the_do ? "Có" : "Không"}
        </p>
        <button
          onClick={onClose}
          className="bg-red-500 text-white px-4 py-2 mt-4 rounded-md"
        >
          Đóng
        </button>
      </div>
    </div>
  );
};

export default Chi_tiet_phat_the;
