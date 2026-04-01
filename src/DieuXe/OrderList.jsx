import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const OrderList = () => {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrips();
  }, []);

  const getTodayVN = () => {
  const now = new Date();
  const vnTime = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  return vnTime.toISOString().slice(0, 10);
};

  const fetchTrips = async () => {
    try {
        const today = getTodayVN();
      const res = await fetch(
        `http://apps.htmp.vn:8000/api/resource/Dieu xe?fields=["name","ngay","ma_nv","ho_ten","bo_phan","muc_dich","lo_trinh","tg_yeu_cau","duyet_gap","status"]&filters=[["ngay", "=", "${today}"]]&order_by=creation desc`,
        {
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
        }
      );

      const rs = await res.json();
      setList(rs.data || []);
    } catch (err) {
      console.error("Lỗi load danh sách điều xe", err);
    } finally {
      setLoading(false);
    }
  };

  const renderStatus = (status) => {
    switch (status) {
      case "Chờ duyệt":
        return <span className="text-yellow-600 font-semibold">Chờ duyệt</span>;
      case "Duyệt":
        return <span className="text-blue-600 font-semibold">Đã duyệt</span>;
      case "Từ chối":
        return <span className="text-red-600 font-semibold">Từ chối</span>;
      default:
        return status;
    }
  };

  if (loading) return <div>Đang tải dữ liệu...</div>;

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Danh sách đăng ký điều xe</h2>
      <Link to="/dieuxe/register" className="inline-block mb-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
        Đăng ký điều xe
      </Link>

      <div className="overflow-x-auto">
        <table className="w-full border border-gray-300 text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-2">Ngày</th>
              <th className="border p-2">Mã NV</th>
              <th className="border p-2">Họ tên</th>
              <th className="border p-2">Bộ phận</th>
              <th className="border p-2">Mục đích</th>
              <th className="border p-2">Lộ trình</th>
              <th className="border p-2">TG yêu cầu</th>
              <th className="border p-2">Gấp</th>
              <th className="border p-2">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr>
                <td colSpan={9} className="text-center p-4">
                  Không có dữ liệu
                </td>
              </tr>
            )}

            {list.map((item) => (
              <tr key={item.name} className="hover:bg-gray-50">
                <td className="border p-2">{item.ngay}</td>
                <td className="border p-2">{item.ma_nv}</td>
                <td className="border p-2">{item.ho_ten}</td>
                <td className="border p-2">{item.bo_phan}</td>
                <td className="border p-2">{item.muc_dich}</td>
                <td className="border p-2">{item.lo_trinh}</td>
                <td className="border p-2">
                  {item.tg_yeu_cau?.replace("T", " ").slice(0, 16)}
                </td>
                <td className="border p-2 text-center">
                  {item.duyet_gap === 1 ? "🔥" : ""}
                </td>
                <td className="border p-2">
                  {renderStatus(item.status)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrderList;
