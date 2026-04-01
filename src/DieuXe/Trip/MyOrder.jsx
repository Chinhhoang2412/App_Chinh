import React, { useEffect, useState } from "react";
import { formatDateLocal } from "../../Utils/FormatDate";
import { Link } from "react-router-dom";

const MyOrder = () => {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const employee = JSON.parse(localStorage.getItem("employee") || "{}");
  const manv = employee?.ma_nv || "";

  useEffect(() => {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);

    setFromDate(formatDateLocal(firstDay));
    setToDate(formatDateLocal(now));
  }, []);

  useEffect(() => {
    if (fromDate && toDate) fetchTrips();
  }, [fromDate, toDate]);

  const fetchTrips = async () => {
    const fromDateTime = `${fromDate} 00:00:00`;
    const toDateTime = `${toDate} 23:59:59`;
    setLoading(true);
    try {
      const res = await fetch(
        `http://apps.htmp.vn:8000/api/resource/Dieu xe?limit=1000&fields=["name","tg_yeu_cau","ma_nv","ho_ten","phong_ban","member","muc_dich","lo_trinh","dung_cu","tg_ve_dk","trang_thai"]&filters=[["tg_yeu_cau",">=","${fromDateTime}"],["tg_yeu_cau","<=","${toDateTime}"],["ma_nv","=","${manv}"]]&order_by=tg_yeu_cau asc`,
        {
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
        }
      );

      const rs = await res.json();
      setData(rs.data || []);
    } catch (err) {
      console.error("Lỗi load PendingTrip", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xoá?")) return;

    try {
      await fetch(`http://apps.htmp.vn:8000/api/resource/Dieu xe/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        },
      });

      fetchTrips(); // reload lại
    } catch (err) {
      console.error("Lỗi xoá", err);
    }
  };

  if (loading) return <div>Đang tải dữ liệu...</div>;

  return (
    <div className="p-2">
      <h2 className="text-xl font-bold">Danh sách điều xe chưa duyệt</h2>

      {/* Bộ lọc */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4 mb-6">
          <div>
            <label className="block text-sm">Từ ngày</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="border px-2 py-1"
            />
          </div>
          <div>
            <label className="block text-sm">Đến ngày</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="border px-2 py-1"
            />
          </div>
        </div>
        <Link
          to="/add-dieu-xe"
          className="border p-2 rounded-md bg-blue-500 text-white"
        >
          Đăng ký
        </Link>
      </div>
      <div className="mb-8">
        <div className="overflow-x-auto">
          <table className="w-full border text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="border p-2">Mã NV</th>
                <th className="border p-2">Họ tên</th>
                <th className="border p-2">Thành viên</th>
                <th className="border p-2">Mục đích</th>
                <th className="border p-2">Lộ trình</th>
                <th className="border p-2">Dụng cụ mang theo</th>
                <th className="border p-2">TG yêu cầu</th>
                <th className="border p-2">TG về dự kiến</th>
                <th className="border p-2">Trạng thái</th>
                <th colSpan={2} className="border p-2">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.name} className="hover:bg-gray-50">
                  <td className="border p-2">{item.ma_nv}</td>
                  <td className="border p-2">{item.ho_ten}</td>
                  <td className="border p-2">{item.member}</td>
                  <td className="border p-2">{item.muc_dich}</td>
                  <td className="border p-2">{item.lo_trinh}</td>
                  <td className="border p-2">{item.dung_cu}</td>
                  <td className="border p-2">
                    {item.tg_yeu_cau?.replace("T", " ").slice(0, 16)}
                  </td>
                  <td className="border p-2">
                    {item.tg_ve_dk?.replace("T", " ").slice(0, 16)}
                  </td>
                  <td className="border p-2 font-semibold">
                    <span
                      className={
                        item.trang_thai === "Duyệt" || item.trang_thai === "Hoàn thành"
                          ? "text-green-600"
                          : item.trang_thai === "Từ chối"
                          ? "text-red-600"
                          : "text-yellow-600"
                      }
                    >
                      {item.trang_thai}
                    </span>
                  </td>
                  <td className="border p-1 text-center">
                    <Link
                      to={`/edit-dieu-xe/${item.name}`}
                      className="text-white bg-blue-500 p-2 rounded-md"
                    >
                      Sửa
                    </Link>
                  </td>
                  <td className="border p-1 text-center">
                    <button
                      onClick={() => handleDelete(item.name)}
                      disabled={
                        item.trang_thai === "Duyệt" ||
                        item.trang_thai === "Hoàn thành"
                      }
                      className={`p-2 rounded-md text-white ${
                        item.trang_thai === "Duyệt" ||
                        item.trang_thai === "Hoàn thành"
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-red-500 hover:bg-red-600"
                      }`}
                    >
                      Xoá
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MyOrder;
