import React from "react";

const View = ({ item, onClose }) => {
  if (!item) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white w-full max-w-3xl p-6 rounded-md shadow-lg">
        <h2 className="text-2xl font-bold mb-4 text-center text-gray-800">
          Chi tiết sửa chữa máy, thiết bị
        </h2>
        <div className="grid grid-cols-2 gap-2">
          <div className="col-span-1">
            <span className="block font-medium text-black">Ngày:</span>
            <span className="block text-gray-900">{item.ngay || "N/A"}</span>
          </div>
          <div className="col-span-1">
            <span className="block font-medium text-black">
              Mã TB, tên CV:
            </span>
            <span className="block text-gray-900">{item.ma_tb || "N/A"}</span>
          </div>
          <div className="col-span-1">
            <span className="block font-medium text-black">Mã phụ trợ:</span>
            <span className="block text-gray-900">
              {item.ma_phu_tro || "N/A"}
            </span>
          </div>
          <div className="col-span-1">
            <span className="block font-medium text-black">Mã lỗi:</span>
            <span className="block text-gray-900">{item.ma_loi || "N/A"}</span>
          </div>
          <div className="col-span-1">
            <span className="block font-medium text-black">Phân loại lỗi:</span>
            <span className="block text-gray-900">{item.pl_loi || "N/A"}</span>
          </div>
          <div className="col-span-1">
            <span className="block font-medium text-black">Chi tiết lỗi:</span>
            <span className="block text-gray-900">{item.ct_loi || "N/A"}</span>
          </div>
          
          <div className="col-span-1">
            <span className="block font-medium text-black">Hiện trạng:</span>
            <span className="block text-gray-900">
              {item.hien_trang || "N/A"}
            </span>
          </div>
          <div className="col-span-1">
            <span className="block font-medium text-black">
              Nguyên nhân:
            </span>
            <span className="block text-gray-900">
              {item.nguyen_nhan || "N/A"}
            </span>
          </div>
          <div className="col-span-1">
            <span className="block font-medium text-black">Biện pháp:</span>
            <span className="block text-gray-900">
              {item.bien_phap || "N/A"}
            </span>
          </div>

          <div className="col-span-1">
            <span className="block font-medium text-black">
              Thời gian bắt đầu:
            </span>
            <span className="block text-gray-900">{item.tg_bd || "N/A"}</span>
          </div>
          <div className="col-span-1">
            <span className="block font-medium text-black">
              Thời gian kết thúc:
            </span>
            <span className="block text-gray-900">{item.tg_kt || "N/A"}</span>
          </div>
          <div className="col-span-1">
            <span className="block font-medium text-black">
              Thời gian xử lý:
            </span>
            <span className="block text-gray-900">{item.tg_xl || "N/A"}</span>
          </div>
          <div className="col-span-1">
            <span className="block font-medium text-black">Ghi chú:</span>
            <span className="block text-gray-900">{item.ghi_chu || "N/A"}</span>
          </div>
        </div>

        <div className="">
          <h3 className=" font-semibold text-black">
            Danh sách nhân viên:
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {/* Cột 1 */}
            <div className="col-span-1">
              {item.list_nv && item.list_nv.length > 0
                ? item.list_nv
                    .slice(0, Math.ceil(item.list_nv.length / 2))
                    .map((nv, index) => (
                      <div key={index} className="text-gray-900">
                        {nv.ma_nv || "N/A"} - {nv.ho_ten || "N/A"}
                      </div>
                    ))
                : "Không có nhân viên"}
            </div>
            {/* Cột 2 */}
            <div className="col-span-1">
              {item.list_nv && item.list_nv.length > 0
                ? item.list_nv
                    .slice(Math.ceil(item.list_nv.length / 2))
                    .map((nv, index) => (
                      <div key={index} className="text-gray-900">
                        {nv.ma_nv || "N/A"} - {nv.ho_ten || "N/A"}
                      </div>
                    ))
                : "Không có nhân viên"}
            </div>
          </div>
        </div>

        {/* Hiển thị tb_phu_tro */}
        <div className="mt-4">
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            Danh sách vật tư
          </h3>
          <table className="w-full border border-gray-200 text-left">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 border">Loại vật tư</th>
                <th className="px-4 py-2 border">Số lượng</th>
                <th className="px-4 py-2 border">Lựa chọn</th>
              </tr>
            </thead>
            <tbody>
              {item.tb_phu_tro && item.tb_phu_tro.length > 0 ? (
                item.tb_phu_tro.map((pt, index) => (
                  <tr key={index}>
                    <td className="px-4 py-2 border">{pt.loai_vt || "N/A"}</td>
                    <td className="px-4 py-2 border">{pt.so_luong || "N/A"}</td>
                    <td className="px-4 py-2 border">{pt.lua_chon || "N/A"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="px-4 py-2 border" colSpan="3">
                    Không thay thế
                  </td>
                </tr>
              )}
            </tbody>
          </table>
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

export default View;
