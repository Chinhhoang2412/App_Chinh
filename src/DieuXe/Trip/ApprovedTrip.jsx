import React, { useEffect, useState } from "react";
import { formatDateLocal } from "../../Utils/FormatDate";
import { Link } from "react-router-dom";

const ApprovedTrip = () => {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const employee = JSON.parse(localStorage.getItem("employee") || "{}");
  const phongBanUser = employee?.phong_ban || "";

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
        `http://apps.htmp.vn:8000/api/resource/Dieu xe?limit=1000&fields=["name","tg_yeu_cau","tg_ve_dk","ma_nv","ho_ten","phong_ban","member","muc_dich","lo_trinh","dung_cu","trang_thai","bien_so","ho_ten_tx","ma_nv_tx"]&filters=[["tg_yeu_cau",">=","${fromDateTime}"],["tg_yeu_cau","<=","${toDateTime}"],["trang_thai","=","Duyệt"],["phong_ban","=","${phongBanUser}"]]&order_by=tg_yeu_cau asc`,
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

  if (loading) return <div>Đang tải dữ liệu...</div>;

  const handleComplete = async (item) => {
    const confirm = window.confirm("Xác nhận hoàn thành điều xe?");
    if (!confirm) return;

    try {
      await Promise.all([
        fetch(`http://apps.htmp.vn:8000/api/resource/Dieu xe/${item.name}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
          body: JSON.stringify({
            trang_thai: "Hoàn thành",
          }),
        }),

        item.bien_so &&
          fetch(
            `http://apps.htmp.vn:8000/api/resource/List car/${item.bien_so}`,
            {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
              },
              body: JSON.stringify({
                trang_thai: "Free",
              }),
            }
          ),
        item.ma_nv_tx &&
          fetch(
            `http://apps.htmp.vn:8000/api/resource/List driver/${item.ma_nv_tx}`,
            {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
              },
              body: JSON.stringify({
                trang_thai: "Free",
              }),
            }
          ),
      ]);

      // reload lại danh sách
      fetchTrips();
    } catch (err) {
      console.error("Lỗi cập nhật trạng thái", err);
      alert("Có lỗi xảy ra!");
    }
  };

  return (
    <div className="p-2">
      <h2 className="text-xl font-bold">Danh sách điều xe đã duyệt</h2>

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
      </div>

        <div className="mb-8">

          <div className="overflow-x-auto">
            <table className="w-full border text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border p-2">Mã NV</th>
                  <th className="border p-2">Họ tên</th>
                  <th className="border p-2">Phòng ban</th>
                  <th className="border p-2">Thành viên</th>
                  <th className="border p-2">Mục đích</th>
                  <th className="border p-2">Lộ trình</th>
                  <th className="border p-2">Dụng cụ mang theo</th>
                  <th className="border p-2">TG yêu cầu</th>
                  <th className="border p-2">TG về dự kiến</th>
                  <th className="border p-2">Trạng thái</th>
                  <th className="border p-2">Xe</th>
                  <th className="border p-2">Tài xế</th>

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
                    <td className="border p-2">{item.phong_ban}</td>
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
                    <td className="border p-2 text-yellow-600 font-semibold">
                      {item.trang_thai}
                    </td>
                    <td className="border p-2">{item.bien_so}</td>
                    <td className="border p-2">{item.ho_ten_tx}</td>
                    <td className="border p-2 text-center">
                      <Link
                        to={`/dieu-xe/${item.name}`}
                        className="bg-blue-400 p-2 rounded text-white hover:bg-blue-500"
                      >
                        Điều xe
                      </Link>
                    </td>
                    <td className="border p-2 text-center">
                      <button
                        onClick={() => handleComplete(item)}
                        className="bg-red-400 p-2 rounded text-white hover:bg-red-500"
                      >
                        Kết thúc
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

export default ApprovedTrip;
