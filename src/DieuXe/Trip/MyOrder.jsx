import React, { useEffect, useState } from "react";
import { formatDateLocal } from "../../Utils/FormatDate";
import { Link } from "react-router-dom";
import {
  dieuXeCard,
  dieuXeDangerButton,
  dieuXeInput,
  dieuXePrimaryButton,
  formatDateTimeDisplay,
  getStatusBadgeClass,
} from "../ui";
import Member from "../Crud/Member";

const MyOrder = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const employee = JSON.parse(localStorage.getItem("employee") || "{}");
  const manv = employee?.ma_nv || "";
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState(null);

  useEffect(() => {
    const now = new Date();

    const from = new Date(now);
    from.setDate(from.getDate() - 3);

    const to = new Date(now);
    to.setDate(to.getDate() + 3);

    setFromDate(formatDateLocal(from));
    setToDate(formatDateLocal(to));
  }, []);

  useEffect(() => {
    if (fromDate && toDate) fetchTrips();
  }, [fromDate, toDate]);

  const handleOpenMemberModal = (trip) => {
    setSelectedTrip(trip);
    setMemberModalOpen(true);
  };

  const handleCloseMemberModal = () => {
    setSelectedTrip(null);
    setMemberModalOpen(false);
  };

  const fetchTrips = async () => {
    const fromDateTime = `${fromDate} 00:00:00`;
    const toDateTime = `${toDate} 23:59:59`;
    setLoading(true);
    try {
      const res = await fetch(
        `https://apps.htmp.vn:444/api/resource/Dieu xe?limit=1000&fields=["name","tg_yeu_cau","ma_nv","ho_ten","phong_ban","muc_dich","lo_trinh","dung_cu","tg_ve_dk","trang_thai","duyet_gap"]&filters=[["tg_yeu_cau",">=","${fromDateTime}"],["tg_yeu_cau","<=","${toDateTime}"],["ma_nv","=","${manv}"]]&order_by=tg_yeu_cau asc`,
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
      await fetch(`https://apps.htmp.vn:444/api/resource/Dieu xe/${id}`, {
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

  if (loading) {
    return (
      <div className={`${dieuXeCard} p-8 text-center text-sm text-slate-600`}>
        Đang tải dữ liệu...
      </div>
    );
  }

  return (
    <div className={`${dieuXeCard} `}>
      <div className="p-2 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className=" grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-600">
              Từ ngày
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className={dieuXeInput}
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-600">
              Đến ngày
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className={dieuXeInput}
            />
          </div>
        </div>
        <Link to="/add-dieu-xe" className={dieuXePrimaryButton}>
          Đăng ký
        </Link>
      </div>

      <div className="overflow-hidden rounded-[24px] border border-cyan-100">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] text-sm">
            <thead className="bg-gradient-to-r from-cyan-500 via-sky-500 to-emerald-500 text-white">
              <tr>
                <th className="px-4 border py-3 text-left">Mã NV</th>
                <th className="px-4 border py-3 text-left">Họ tên</th>
                <th className="px-4 border py-3 text-left">Thành viên</th>
                <th className="px-4 border py-3 text-left">Mục đích</th>
                <th className="px-4 border py-3 text-left">Lộ trình</th>
                <th className="px-4 border py-3 text-left">
                  Dụng cụ mang theo
                </th>
                <th className="px-4 border py-3 text-left">TG yêu cầu</th>
                <th className="px-4 border py-3 text-left">TG về dự kiến</th>
                <th className="px-4 border py-3 text-left">Duyệt gấp</th>
                <th className="px-4 border py-3 text-left">Trạng thái</th>
                <th colSpan={2} className="px-4 border py-3 text-center">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody className="bg-white/80">
              {data.length === 0 && (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    Không có dữ liệu trong khoảng thời gian đã chọn.
                  </td>
                </tr>
              )}
              {data.map((item) => (
                <tr
                  key={item.name}
                  className="border-t border-cyan-50 transition hover:bg-cyan-50/60"
                >
                  <td className="px-4 border py-3">{item.ma_nv}</td>
                  <td className="px-4 border py-3 font-medium text-slate-700">
                    {item.ho_ten}
                  </td>
                  <td>
                    <button
                      onClick={() => handleOpenMemberModal(item)}
                      className="ml-4 rounded-lg bg-cyan-100 px-3 py-1 text-sm text-cyan-700 hover:bg-cyan-200"
                    >
                      Xem thành viên
                    </button>
                  </td>
                  <td className="px-4 border py-3">{item.muc_dich}</td>
                  <td className="px-4 border py-3">{item.lo_trinh}</td>
                  <td className="px-4 border py-3">{item.dung_cu}</td>
                  <td className="px-4 border py-3">
                    {formatDateTimeDisplay(item.tg_yeu_cau)}
                  </td>
                  <td className="px-4 border py-3">
                    {formatDateTimeDisplay(item.tg_ve_dk)}
                  </td>
                  <td className="px-4 border py-3 text-center">
                    {item.duyet_gap === 1 ? (
                      <span className="inline-flex rounded-full bg-red-100 px-2 text-xs text-red-700">
                        Gấp
                      </span>
                    ) : (
                      ""
                    )}
                  </td>
                  <td className="px-4 border py-3">
                    <span className={getStatusBadgeClass(item.trang_thai)}>
                      {item.trang_thai}
                    </span>
                  </td>

                  <td className="px-4 border py-3 text-center">
                    {item.trang_thai === "Duyệt" ||
                    item.trang_thai === "Hoàn thành" ||
                    item.trang_thai === "Sắp chuyến" ? (
                      <button
                        disabled
                        className="cursor-not-allowed rounded-2xl bg-slate-300 px-4 py-2 text-slate-500"
                      >
                        Sửa
                      </button>
                    ) : (
                      <Link
                        to={`/edit-dieu-xe/${item.name}`}
                        className="inline-flex rounded-2xl bg-gradient-to-r from-cyan-500 to-sky-500 px-4 border py-2 text-white shadow-sm"
                      >
                        Sửa
                      </Link>
                    )}
                  </td>
                  <td className="px-4 border py-3 text-center">
                    <button
                      onClick={() => handleDelete(item.name)}
                      disabled={
                        item.trang_thai === "Duyệt" ||
                        item.trang_thai === "Hoàn thành" ||
                        item.trang_thai === "Sắp chuyến"
                      }
                      className={`${
                        item.trang_thai === "Duyệt" ||
                        item.trang_thai === "Hoàn thành" ||
                        item.trang_thai === "Sắp chuyến"
                          ? "cursor-not-allowed rounded-2xl bg-slate-300 px-4 py-2 text-slate-500"
                          : dieuXeDangerButton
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
      <Member
        open={memberModalOpen}
        trip={selectedTrip}
        onClose={handleCloseMemberModal}
      />
    </div>
  );
};

export default MyOrder;
