import React, { useEffect, useState } from "react";
import { cheDoOptions } from "../CheDo";

const View = ({ name, onClose }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!name) return;

    const fetchDetail = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `https://apps.htmp.vn:444/api/resource/Don xin nghi/${name}`,
          {
            headers: {
              Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            },
          }
        );

        const result = await res.json();
        setData(result.data);
      } catch (err) {
        console.error("Lỗi lấy chi tiết đơn:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [name]);

  const cheDoLabel =
    cheDoOptions.find((opt) => opt.value === data?.che_do)?.label ||
    data?.che_do;

  if (!name) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-[900px] p-5">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Chi tiết đơn xin nghỉ</h2>
          <button onClick={onClose} className="px-3 py-1 bg-gray-300 rounded">
            Đóng
          </button>
        </div>

        {loading ? (
          <p>Đang tải dữ liệu...</p>
        ) : !data ? (
          <p className="text-gray-500">Không tìm thấy dữ liệu</p>
        ) : (
          <>
            <div className="grid grid-cols-4 gap-3 text-sm">
              <Info label="Ngày tạo" value={data.ngay_tao} />
              <Info label="Trạng thái" value={data.trang_thai} />
              <Info label="Mã nhân viên" value={data.ma_nv} />
              <Info label="Họ tên" value={data.ho_ten} />
              <Info label="Chức danh" value={data.chuc_danh} />
              <Info label="Bộ phận" value={data.bo_phan} />
              <Info label="Phòng ban" value={data.phong_ban} />
              <Info label="Chế độ nghỉ" value={cheDoLabel} />
              <Info label="Lý do" value={data.ly_do} />
              <Info label="Tổng ngày nghỉ" value={data.tong_ngay_nghi} />
              <Info label="Bàn giao" value={data.ban_giao || "-"} />
              <Info label="Chức vụ người bàn giao" value={data.chuc_vu || "-"} />
              <Info label="QL trực tiếp" value={data.ql_truc_tiep || "-"} />
              <Info label="QL bộ phận" value={data.ql_bp || "-"} />
              <Info label="QL phòng" value={data.ql_phong || "-"} />
              <Info label="Ngày duyệt" value={data.ngay_duyet || "-"} />
            </div>

            <div className="mt-5">
              <h3 className="font-medium mb-2">Danh sách ngày nghỉ</h3>

              <table className="w-full border-collapse border text-sm">
                <thead>
                  <tr className="bg-gray-200 text-left">
                    <th className="border p-2">Từ ngày</th>
                    <th className="border p-2">Đến ngày</th>
                    <th className="border p-2">Nửa ngày</th>
                  </tr>
                </thead>
                <tbody>
                  {data.list_nghi?.length > 0 ? (
                    data.list_nghi.map((item) => (
                      <tr key={item.name}>
                        <td className="border p-2">{item.tu_ngay}</td>
                        <td className="border p-2">{item.den_ngay}</td>
                        <td className="border p-2">{item.nua_ngay || "-"}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="text-center text-gray-500 py-3">
                        Không có ngày nghỉ
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const Info = ({ label, value }) => (
  <div>
    <label className="block font-medium mb-1">{label}</label>
    <div className="border p-2 rounded bg-gray-50 min-h-[38px]">
      {value || "-"}
    </div>
  </div>
);

export default View;