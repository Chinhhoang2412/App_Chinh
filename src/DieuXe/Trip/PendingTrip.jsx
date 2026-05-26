import React, { useEffect, useState } from "react";
import { formatDateLocal } from "../../Utils/FormatDate";
import { toast } from "react-toastify";
import {
  dieuXeCard,
  dieuXeDangerButton,
  dieuXeInput,
  dieuXeSuccessButton,
  formatDateTimeDisplay,
  getStatusBadgeClass,
} from "../ui";
import Member from "../Crud/Member";
import { Modal, Input } from "antd";
const { TextArea } = Input;

const PendingTrip = () => {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const employee = JSON.parse(localStorage.getItem("employee") || "{}");
  const phongBanUser = employee?.phong_ban || "";
  const [selected, setSelected] = useState([]);
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectId, setRejectId] = useState(null);
  const [phongBanList, setPhongBanList] = useState([]);
  const [filterPhongBan, setFilterPhongBan] = useState(phongBanUser);

  const chucDanh = employee?.chuc_danh || "";

  const isManager = [
    "Trưởng phòng",
    "Phó phòng",
    "Trưởng phòng cấp cao",
  ].includes(chucDanh);

  const fetchPhongBan = async () => {
    try {
      const res = await fetch(
        'https://apps.htmp.vn:444/api/resource/HCNS%20-%20Phong%20ban?fields=["name"]&limit_page_length=1000',
        {
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
        }
      );

      const rs = await res.json();
      setPhongBanList(rs.data || []);
    } catch (err) {
      console.error("Lỗi load phòng ban", err);
    }
  };

  const handleOpenMemberModal = (trip) => {
    setSelectedTrip(trip);
    setMemberModalOpen(true);
  };

  const handleCloseMemberModal = () => {
    setMemberModalOpen(false);
    setSelectedTrip(null);
  };

  const handleCheck = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleCheckAll = (list) => {
    const allIds = list.map((i) => i.name);

    if (selected.length === allIds.length) {
      setSelected([]);
    } else {
      setSelected(allIds);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    if (!isManager) {
      toast.warning("Bạn không có quyền thực hiện thao tác này");
      return;
    }

    if (!window.confirm(`Bạn có chắc muốn ${status}?`)) return;

    try {
      await fetch(`https://apps.htmp.vn:444/api/resource/Dieu xe/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        },
        body: JSON.stringify({
          trang_thai: status,
        }),
      });

      fetchTrips();
    } catch (err) {
      console.error("Lỗi cập nhật trạng thái", err);
    }
  };

  const handleUpdateMultiple = async (status) => {
    if (!isManager) {
      toast.warning("Bạn không có quyền thực hiện thao tác này");
      return;
    }

    if (selected.length === 0) return;

    if (
      !window.confirm(`Bạn có chắc muốn ${status} ${selected.length} yêu cầu?`)
    )
      return;

    try {
      await Promise.all(
        selected.map((id) =>
          fetch(`https://apps.htmp.vn:444/api/resource/Dieu xe/${id}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            },
            body: JSON.stringify({
              trang_thai: status,
            }),
          })
        )
      );

      setSelected([]);
      fetchTrips();
    } catch (err) {
      console.error("Lỗi cập nhật nhiều", err);
    }
  };

  useEffect(() => {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);

    setFromDate(formatDateLocal(firstDay));
    setToDate(formatDateLocal(now));
    setFilterPhongBan(phongBanUser);
    fetchPhongBan();
  }, []);

  useEffect(() => {
    if (fromDate && toDate && filterPhongBan) fetchTrips();
  }, [fromDate, toDate, filterPhongBan]);

  const fetchTrips = async () => {
    const fromDateTime = `${fromDate} 00:00:00`;
    const toDateTime = `${toDate} 23:59:59`;
    setLoading(true);
    try {
      const res = await fetch(
        `https://apps.htmp.vn:444/api/resource/Dieu xe?limit=1000&fields=["name","tg_yeu_cau","ma_nv","ho_ten","phong_ban","muc_dich","lo_trinh","dung_cu","tg_ve_dk","trang_thai"]&filters=[["tg_yeu_cau",">=","${fromDateTime}"],["tg_yeu_cau","<=","${toDateTime}"],["trang_thai","in",["Từ chối","Chờ duyệt"]],["phong_ban","=","${filterPhongBan}"]]&order_by=tg_yeu_cau asc`,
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

  if (loading) {
    return (
      <div className={`${dieuXeCard} p-8 text-center text-sm text-slate-600`}>
        Đang tải dữ liệu...
      </div>
    );
  }

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      toast.warning("Nhập lý do từ chối");
      return;
    }

    if (!window.confirm("Xác nhận từ chối yêu cầu?")) return;

    try {
      await fetch(`https://apps.htmp.vn:444/api/resource/Dieu xe/${rejectId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        },
        body: JSON.stringify({
          trang_thai: "Từ chối",
          reason: rejectReason,
        }),
      });

      toast.success("Đã từ chối");
      setRejectModalOpen(false);
      fetchTrips();
    } catch (err) {
      console.error(err);
      toast.error("Lỗi từ chối");
    }
  };

  return (
    <div className={`${dieuXeCard} p-4 md:p-6`}>
      <div className="mb-2 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="grid gap-4 sm:grid-cols-3">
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

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-600">
              Phòng ban
            </label>

            <select
              value={filterPhongBan}
              onChange={(e) => setFilterPhongBan(e.target.value)}
              className={dieuXeInput}
            >
              {phongBanList.map((pb) => (
                <option key={pb.name} value={pb.name}>
                  {pb.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isManager && selected.length > 0 && (
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => handleUpdateMultiple("Duyệt")}
              className={dieuXeSuccessButton}
            >
              Duyệt
            </button>

            <button
              onClick={() => handleUpdateMultiple("Từ chối")}
              className={dieuXeDangerButton}
            >
              Từ chối
            </button>
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-[24px] border border-cyan-100">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1220px] text-sm">
            <thead className="bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 text-white">
              <tr>
                <th className="p-2 text-center">
                  <input
                    type="checkbox"
                    onChange={() => handleCheckAll(data)}
                    checked={selected.length === data.length && data.length > 0}
                  />
                </th>
                <th className="p-2 text-left">Mã NV</th>
                <th className="p-2 text-left">Họ tên</th>
                <th className="p-2 text-left">Thành viên</th>
                <th className="p-2 text-left">Mục đích</th>
                <th className="p-2 text-left">Lộ trình</th>
                <th className="p-2 text-left">Dụng cụ mang theo</th>
                <th className="p-2 text-left">TG yêu cầu</th>
                <th className="p-2 text-left">TG về dự kiến</th>
                <th className="p-2 text-left">Trạng thái</th>
                {isManager && (
                  <th colSpan={2} className="p-2 text-center">
                    Phê duyệt
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white/80">
              {data.length === 0 && (
                <tr>
                  <td
                    colSpan={isManager ? 11 : 9}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    Không có yêu cầu cần xử lý trong khoảng thời gian này.
                  </td>
                </tr>
              )}
              {data.map((item) => (
                <tr
                  key={item.name}
                  className="border-t border-orange-50 transition hover:bg-orange-50/60"
                >
                  <td className="p-2 text-center">
                    <input
                      type="checkbox"
                      checked={selected.includes(item.name)}
                      onChange={() => handleCheck(item.name)}
                    />
                  </td>
                  <td className="p-2">{item.ma_nv}</td>
                  <td className="p-2 font-medium text-slate-700">
                    {item.ho_ten}
                  </td>
                  <td className="p-2">
                    <button
                      type="button"
                      onClick={() => handleOpenMemberModal(item)}
                      className="rounded-lg bg-cyan-200 px-3 py-1 text-cyan-700 transition hover:bg-cyan-100"
                    >
                      Xem thành viên
                    </button>
                  </td>
                  <td className="p-2">{item.muc_dich}</td>
                  <td className="p-2">{item.lo_trinh}</td>
                  <td className="p-2">{item.dung_cu}</td>
                  <td className="p-2">
                    {formatDateTimeDisplay(item.tg_yeu_cau)}
                  </td>
                  <td className="p-2">
                    {formatDateTimeDisplay(item.tg_ve_dk)}
                  </td>
                  <td className="p-2">
                    <span className={getStatusBadgeClass(item.trang_thai)}>
                      {item.trang_thai}
                    </span>
                  </td>

                  {isManager && (
                    <>
                      <td className="p-2 text-center">
                        <button
                          onClick={() => handleUpdateStatus(item.name, "Duyệt")}
                          className={dieuXeSuccessButton}
                        >
                          Duyệt
                        </button>
                      </td>
                      <td className="p-2 text-center">
                        <button
                          onClick={() => {
                            setRejectId(item.name);
                            setRejectReason("");
                            setRejectModalOpen(true);
                          }}
                          className={dieuXeDangerButton}
                        >
                          Từ chối
                        </button>
                      </td>
                    </>
                  )}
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
      <Modal
        title="Nhập lý do từ chối"
        open={rejectModalOpen}
        onCancel={() => setRejectModalOpen(false)}
        onOk={handleReject}
      >
        <TextArea
          rows={4}
          placeholder="Nhập lý do..."
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
        />
      </Modal>
    </div>
  );
};

export default PendingTrip;
