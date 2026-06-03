import React, { useEffect, useState } from "react";
import { formatDateLocal } from "../../Utils/FormatDate";
import { Link } from "react-router-dom";
import {
  dieuXeCard,
  dieuXeDangerButton,
  dieuXeInput,
  formatDateTimeDisplay,
  getStatusBadgeClass,
} from "../ui";
import Member from "../Crud/Member";
import { useNavigate } from "react-router-dom";
import Manage from "../Crud/Manage";

const ApprovedTrip = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const employee = JSON.parse(localStorage.getItem("employee") || "{}");
  const phongBanUser = employee?.phong_ban || "";
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [selectedRows, setSelectedRows] = useState([]);
  const navigate = useNavigate();
  const [openDieuXeModal, setOpenDieuXeModal] = useState(false);

  const handleOpenMemberModal = (trip) => {
    setSelectedTrip(trip);
    setMemberModalOpen(true);
  };

  const handleCloseMemberModal = () => {
    setSelectedTrip(null);
    setMemberModalOpen(false);
  };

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
        `https://apps.htmp.vn:444/api/resource/Dieu xe?limit=1000&fields=["name","tg_yeu_cau","tg_ve_dk","ma_nv","ho_ten","phong_ban","muc_dich","lo_trinh","dung_cu","trang_thai","duyet_gap"]&filters=[["tg_yeu_cau",">=","${fromDateTime}"],["tg_yeu_cau","<=","${toDateTime}"],["trang_thai","=","Duyệt"]]&order_by=tg_yeu_cau asc`,
        {
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
        }
      );

      const rs = await res.json();

      setData(rs.data || []);
      setSelectedRows([]);
    } catch (err) {
      console.error("Lỗi load PendingTrip", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`${dieuXeCard} p-8 text-center text-sm text-slate-600`}>
        Đang tải dữ liệu...
      </div>
    );
  }

  const handleComplete = async (item) => {
    const confirm = window.confirm("Xác nhận hoàn thành điều xe?");
    if (!confirm) return;

    try {
      await Promise.all([
        fetch(`https://apps.htmp.vn:444/api/resource/Dieu xe/${item.name}`, {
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
            `https://apps.htmp.vn:444/api/resource/List car/${item.bien_so}`,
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
            `https://apps.htmp.vn:444/api/resource/List driver/${item.ma_nv_tx}`,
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
    <div className={`${dieuXeCard} h-screen p-4 md:p-6`}>
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="grid gap-4 sm:grid-cols-2">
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
          <div className="mb-4">
            <button
              disabled={selectedRows.length === 0}
              onClick={() => setOpenDieuXeModal(true)}
              className={`inline-flex rounded-2xl px-4 py-2 text-white shadow-sm ${
                selectedRows.length === 0
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-cyan-500 to-sky-500"
              }`}
            >
              Điều xe ({selectedRows.length})
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-[24px] border border-cyan-100">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1320px] text-sm">
            <thead className="bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-500 text-white">
              <tr>
                <th className="px-4 py-3 text-center">
                  <input
                    type="checkbox"
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedRows(data.map((item) => item.name));
                      } else {
                        setSelectedRows([]);
                      }
                    }}
                    checked={
                      data.length > 0 && selectedRows.length === data.length
                    }
                  />
                </th>
                <th className="px-4 py-3 text-left">Mã NV</th>
                <th className="px-4 py-3 text-left">Họ tên</th>
                <th className="px-4 py-3 text-left">Phòng ban</th>
                <th className="px-4 py-3 text-left">Thành viên</th>
                <th className="px-4 py-3 text-left">Mục đích</th>
                <th className="px-4 py-3 text-left">Lộ trình</th>
                <th className="px-4 py-3 text-left">Dụng cụ mang theo</th>
                <th className="px-4 py-3 text-left">TG yêu cầu</th>
                <th className="px-4 py-3 text-left">TG về dự kiến</th>
                <th className="px-4 py-3 text-left">Duyệt gấp</th>
                <th className="px-4 py-3 text-left">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="bg-white/80">
              {data.length === 0 && (
                <tr>
                  <td
                    colSpan={14}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    Chưa có chuyến xe nào ở trạng thái đã duyệt.
                  </td>
                </tr>
              )}
              {data.map((item) => (
                <tr
                  key={item.name}
                  className="border-t border-cyan-50 transition hover:bg-cyan-50/60"
                >
                  <td className="px-4 py-3 text-center">
                    <input
                      type="checkbox"
                      checked={selectedRows.includes(item.name)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedRows([...selectedRows, item.name]);
                        } else {
                          setSelectedRows(
                            selectedRows.filter((id) => id !== item.name)
                          );
                        }
                      }}
                    />
                  </td>
                  <td className="px-4 py-3">{item.ma_nv}</td>
                  <td className="px-4 py-3 font-medium text-slate-700">
                    {item.ho_ten}
                  </td>
                  <td className="px-4 py-3">{item.phong_ban}</td>
                  <td>
                    <button
                      onClick={() => handleOpenMemberModal(item)}
                      className="ml-4 rounded-lg bg-cyan-100 px-3 py-1 text-sm text-cyan-700 hover:bg-cyan-200"
                    >
                      Xem thành viên
                    </button>
                  </td>
                  <td className="px-4 py-3">{item.muc_dich}</td>
                  <td className="px-4 py-3">{item.lo_trinh}</td>
                  <td className="px-4 py-3">{item.dung_cu}</td>
                  <td className="px-4 py-3">
                    {formatDateTimeDisplay(item.tg_yeu_cau)}
                  </td>
                  <td className="px-4 py-3">
                    {formatDateTimeDisplay(item.tg_ve_dk)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {item.duyet_gap === 1 ? (
                      <span className="inline-flex rounded-full bg-red-100 px-2 text-xs text-red-700">
                        Gấp
                      </span>
                    ) : (
                      ""
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={getStatusBadgeClass(item.trang_thai)}>
                      {item.trang_thai}
                    </span>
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
      <Manage
        open={openDieuXeModal}
        onClose={() => setOpenDieuXeModal(false)}
        onSuccess={() => {
          setOpenDieuXeModal(false);
          setSelectedRows([]);
          fetchTrips();
        }}
        ids={selectedRows}
        loTrinh={data
          .filter((item) => selectedRows.includes(item.name))
          .map((item) => item.lo_trinh)
          .filter(Boolean)
          .join(" - ")}
      />
    </div>
  );
};

export default ApprovedTrip;
