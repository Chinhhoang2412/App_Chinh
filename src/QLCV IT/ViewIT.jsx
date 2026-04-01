import React from "react";

const ViewIT = ({ item, onClose }) => {
  if (!item) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white w-full max-w-3xl p-6 rounded-md shadow-lg">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
          Báo cáo công việc hàng ngày
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-1">
            <span className="block font-medium text-gray-700">Ngày:</span>
            <span className="block text-gray-900">{item.ngay || "N/A"}</span>
          </div>
          <div className="col-span-1">
            <span className="block font-medium text-gray-700">
              BP cần hỗ trợ:
            </span>
            <span className="block text-gray-900">{item.bp_can_ho_tro || "N/A"}</span>
          </div>
          <div className="col-span-1">
            <span className="block font-medium text-gray-700">Người tạo:</span>
            <span className="block text-gray-900">
              {item.ho_ten || "N/A"}
            </span>
          </div>
          <div className="col-span-1">
            <span className="block font-medium text-gray-700">Loại lỗi:</span>
            <span className="block text-gray-900">{item.loai_loi || "N/A"}</span>
          </div>
          <div className="col-span-1">
            <span className="block font-medium text-gray-700">Hiện trạng:</span>
            <span className="block text-gray-900">
              {item.hien_trang || "N/A"}
            </span>
          </div>
          <div className="col-span-1">
            <span className="block font-medium text-gray-700">Biện pháp:</span>
            <span className="block text-gray-900">
              {item.bien_phap || "N/A"}
            </span>
          </div>

          <div className="col-span-1">
            <span className="block font-medium text-gray-700">
              Thời gian bắt đầu:
            </span>
            <span className="block text-gray-900">{item.tg_bd || "N/A"}</span>
          </div>
          <div className="col-span-1">
            <span className="block font-medium text-gray-700">
              Thời gian kết thúc:
            </span>
            <span className="block text-gray-900">{item.tg_kt || "N/A"}</span>
          </div>
          <div className="col-span-1">
            <span className="block font-medium text-gray-700">
              Thời gian xử lý:
            </span>
            <span className="block text-gray-900">{item.tg_xl || "N/A"}</span>
          </div>
          <div className="col-span-1">
            <span className="block font-medium text-gray-700">
              Tình trạng:
            </span>
            <span className="block text-gray-900">{item.tinh_trang || "N/A"}</span>
          </div>
        </div>
        
        <div className="mt-6 text-center">
          <button
            className="bg-red-500 text-white px-6 py-2 rounded-md"
            onClick={onClose}
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default ViewIT;
