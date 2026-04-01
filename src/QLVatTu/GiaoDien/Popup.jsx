import React from "react";

const Popup = ({ title, onClose, errors }) => {
  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-50 flex justify-center items-center">
      <div className="bg-white rounded-md shadow-md p-4 w-96">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">{title}</h3>
          <button onClick={onClose} className="text-red-500 font-bold">X</button>
        </div>
        <div className="max-h-64 overflow-auto">
          {errors.length > 0 ? (
            <table className="w-full text-sm border-collapse border border-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border px-2">Mã vật tư</th>
                  <th className="border px-2">Số lượng</th>
                  <th className="border px-2">Nguồn</th>
                  <th className="border px-2">Đích</th>
                  <th className="border px-2">Lỗi</th>
                </tr>
              </thead>
              <tbody>
                {errors.map((err, index) => (
                  <tr key={index}>
                    <td className="border px-2">{err.ma_vat_tu || "N/A"}</td>
                    <td className="border px-2">{err.sl_chuyen || "N/A"}</td>
                    <td className="border px-2">{err.nguon || "N/A"}</td>
                    <td className="border px-2">{err.dich || "N/A"}</td>
                    <td className="border px-2 text-red-500">
                      {err.message || "Lỗi không xác định"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-center">Không có lỗi nào!</p>
          )}
        </div>
        <button
          onClick={onClose}
          className="mt-4 w-full bg-green-500 text-white py-2 rounded-md"
        >
          Đóng
        </button>
      </div>
    </div>
  );
};

export default Popup;
