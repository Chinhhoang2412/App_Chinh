import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

const API_BASE = "https://apps.htmp.vn:444";
const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

const dieuXeCard = "rounded-2xl border border-cyan-100 bg-white shadow-sm";

const dieuXeInput =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100";

const getTodayVN = () =>
  new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
  });

const getNowVN = () =>
  new Date().toLocaleString("sv-SE", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour12: false,
  });

const getEmployee = () => {
  try {
    return JSON.parse(localStorage.getItem("employee") || "{}");
  } catch {
    return {};
  }
};

const safeText = (value) => String(value || "").toLowerCase().trim();

const normalizePhongBan = (value) =>
  String(value || "")
    .replace(/^Phòng\s*/i, "")
    .toUpperCase()
    .trim();

const isBaoVeUser = (user = {}) => {
  const boPhan = safeText(user.bo_phan);
  return boPhan === "bảo vệ" || boPhan === "bao ve";
};

const getPhongBanParam = (user = {}) => {
  const phongBan = normalizePhongBan(user.phong_ban);
  const boPhan = safeText(user.bo_phan);

  if (isBaoVeUser(user)) return "";

  if (phongBan === "SẢN XUẤT") {
    if (boPhan === "khuôn" || boPhan === "kỹ thuật") {
      return boPhan.toUpperCase();
    }

    return phongBan;
  }

  if (boPhan === "bod office & nmd") {
    return "NEW MODEL";
  }

  return phongBan || "";
};

const formatDateTimeDisplay = (value) => {
  if (!value) return "";

  return new Date(value).toLocaleString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour12: false,
  });
};

const getStatusBadgeClass = (status) => {
  const base =
    "inline-flex rounded-full px-2 py-1 text-xs font-semibold whitespace-nowrap";

  switch (status) {
    case "Khởi tạo":
      return `${base} bg-slate-100 text-slate-700`;

    case "Chờ duyệt":
      return `${base} bg-yellow-100 text-yellow-700`;

    case "Duyệt":
      return `${base} bg-blue-100 text-blue-700`;

    case "Sắp chuyến":
      return `${base} bg-slate-100 text-slate-700`;

    case "Đang chạy":
      return `${base} bg-orange-100 text-orange-700`;

    case "Hoàn thành":
      return `${base} bg-green-100 text-green-700`;

    case "Từ chối":
      return `${base} bg-red-100 text-red-700`;

    default:
      return `${base} bg-slate-100 text-slate-700`;
  }
};

const normalizeItem = (item = {}) => ({
  ...item,

  phong_ban: item.phong_ban || "",

  da_duyet: Number(item.da_duyet || 0),
  ho_ten_bv: item.ho_ten_bv || "",
  luc_duyet: item.luc_duyet || "",
});

const DieuXe = ({ setCount }) => {
  const [rawData, setRawData] = useState([]);
  const [loading, setLoading] = useState(false);

  const [fromDate, setFromDate] = useState(getTodayVN());
  const [toDate, setToDate] = useState(getTodayVN());

  const [filterPhongBan, setFilterPhongBan] = useState("");
  const [filterBienSo, setFilterBienSo] = useState("");
  const [filterTaiXe, setFilterTaiXe] = useState("");
  const [filterDuyet, setFilterDuyet] = useState("Chưa duyệt");

  const [selectedTrip, setSelectedTrip] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const user = useMemo(() => getEmployee(), []);
  const isBaoVe = useMemo(() => isBaoVeUser(user), [user]);

  const phongBanOptions = useMemo(() => {
    const list = rawData
      .map((item) => item.phong_ban)
      .filter(Boolean)
      .map((item) => item.trim());

    return [...new Set(list)].sort((a, b) => a.localeCompare(b));
  }, [rawData]);

  const filteredData = useMemo(() => {
    return rawData
      .filter((item) => {
        if (!filterPhongBan) return true;
        return safeText(item.phong_ban) === safeText(filterPhongBan);
      })
      .filter((item) =>
        safeText(item.bien_so).includes(safeText(filterBienSo))
      )
      .filter((item) =>
        safeText(item.ho_ten_tx).includes(safeText(filterTaiXe))
      )
      .filter((item) => {
        if (filterDuyet === "Tất cả") return true;
        if (filterDuyet === "Đã duyệt") return item.da_duyet === 1;
        return item.da_duyet !== 1;
      });
  }, [rawData, filterPhongBan, filterBienSo, filterTaiXe, filterDuyet]);

  useEffect(() => {
    setCount?.(filteredData.length);
  }, [filteredData.length, setCount]);

  const fetchData = async () => {
    if (!fromDate || !toDate) return;

    setLoading(true);

    try {
      const params = new URLSearchParams({
        from_date: fromDate,
        to_date: toDate,
        trang_thai_bv: filterDuyet,
      });

      const phongBanParam = getPhongBanParam(user);

      if (phongBanParam) {
        params.set("phong_ban", phongBanParam);
      }

      const url = `${API_BASE}/api/method/ql_cong_viec_htmp.api.dieuxe.tong_hop?${params.toString()}`;

      const res = await fetch(url, {
        headers: {
          Authorization: TOKEN,
        },
      });

      const rs = await res.json();

      if (!res.ok) {
        console.error("API tong_hop error:", rs);
        throw new Error("Không tải được dữ liệu điều xe");
      }

      setRawData((rs.message || []).map(normalizeItem));
    } catch (err) {
      console.error("Lỗi load điều xe:", err);
      toast.error("Không tải được dữ liệu điều xe");
      setRawData([]);
      setCount?.(0);
    } finally {
      setLoading(false);
    }
  };

    useEffect(() => {
      const timer = setTimeout(fetchData, 300);
      return () => clearTimeout(timer);
    }, [fromDate, toDate, filterDuyet]);

  const handleOpenDuyet = (item) => {
    if (item.da_duyet === 1) {
      toast.info("Phiếu này đã được bảo vệ duyệt");
      return;
    }

    setSelectedTrip(item);
  };

  const handleConfirmDuyet = async () => {
    if (!selectedTrip || submitting) return;

    const dieuXeName = selectedTrip.name;

    if (!dieuXeName) {
      toast.error("Không tìm thấy phiếu điều xe để duyệt");
      return;
    }

    const employee = getEmployee();
    const guardName = employee.ho_va_ten || employee.name || "Bảo vệ";
    const now = getNowVN();

    setSubmitting(true);

    try {
      const payload = {
        da_duyet: 1,
        ho_ten_bv: guardName,
        luc_duyet: now,
      };

      const res = await fetch(
        `${API_BASE}/api/resource/Dieu xe/${encodeURIComponent(dieuXeName)}`,
        {
          method: "PUT",
          headers: {
            Authorization: TOKEN,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const rs = await res.json().catch(() => ({}));

      if (!res.ok) {
        console.error("Duyệt phiếu điều xe lỗi:", rs);
        throw new Error("Không duyệt được phiếu điều xe");
      }

      setRawData((prev) =>
        prev.map((item) =>
          item.name === dieuXeName
            ? {
                ...item,
                da_duyet: 1,
                ho_ten_bv: guardName,
                luc_duyet: now,
              }
            : item
        )
      );

      toast.success("Bảo vệ đã duyệt phiếu điều xe");
      setSelectedTrip(null);
    } catch (err) {
      console.error("Lỗi duyệt phiếu điều xe:", err);
      toast.error("Không duyệt được phiếu điều xe");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`${dieuXeCard} p-4 md:p-6`}>
      <div className="mb-4 grid gap-4 md:grid-cols-6">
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
            disabled={!isBaoVe}
            className={`${dieuXeInput} ${
              !isBaoVe ? "cursor-not-allowed bg-slate-100" : ""
            }`}
          >
            <option value="">
              {isBaoVe ? "Tất cả phòng ban" : user.phong_ban || "Phòng ban"}
            </option>

            {isBaoVe &&
              phongBanOptions.map((pb) => (
                <option key={pb} value={pb}>
                  {pb}
                </option>
              ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-600">
            Biển số
          </label>
          <input
            value={filterBienSo}
            onChange={(e) => setFilterBienSo(e.target.value)}
            placeholder="Lọc biển số"
            className={dieuXeInput}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-600">
            Tài xế
          </label>
          <input
            value={filterTaiXe}
            onChange={(e) => setFilterTaiXe(e.target.value)}
            placeholder="Lọc tài xế"
            className={dieuXeInput}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-600">
            Trạng thái BV
          </label>
          <select
            value={filterDuyet}
            onChange={(e) => setFilterDuyet(e.target.value)}
            className={dieuXeInput}
          >
            <option value="Chưa duyệt">Chưa duyệt</option>
            <option value="Đã duyệt">Đã duyệt</option>
            <option value="Tất cả">Tất cả</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-[24px] border border-cyan-100">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1450px] text-sm">
            <thead className="bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 text-white">
              <tr>
                <th className="p-2 text-left">Mã NV</th>
                <th className="p-2 text-left">Họ tên</th>
                <th className="p-2 text-left">Phòng ban</th>
                <th className="p-2 text-left">Mục đích</th>
                <th className="p-2 text-left">Lộ trình</th>
                <th className="p-2 text-left">TG yêu cầu</th>
                <th className="p-2 text-left">Biển số</th>
                <th className="p-2 text-left">Tài xế</th>
                <th className="p-2 text-left">TG bắt đầu</th>
                <th className="p-2 text-left">TG kết thúc</th>
                <th className="p-2 text-left">Duyệt gấp</th>
                <th className="p-2 text-left">Trạng thái</th>
                <th className="p-2 text-left">BV duyệt</th>
                <th className="p-2 text-left">Lúc duyệt</th>
                <th className="p-2 text-center">Hành động</th>
              </tr>
            </thead>

            <tbody className="bg-white/80">
              {loading && (
                <tr>
                  <td
                    colSpan={15}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    Đang tải dữ liệu...
                  </td>
                </tr>
              )}

              {!loading && filteredData.length === 0 && (
                <tr>
                  <td
                    colSpan={15}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    Không có dữ liệu trong khoảng thời gian này.
                  </td>
                </tr>
              )}

              {!loading &&
                filteredData.map((item) => {
                  const daDuyet = item.da_duyet === 1;

                  return (
                    <tr
                      key={item.name}
                      className={`border-t border-orange-50 transition hover:bg-orange-50/60 ${
                        daDuyet ? "bg-green-50/70" : ""
                      }`}
                    >
                      <td className="p-2">{item.ma_nv || ""}</td>

                      <td className="p-2 font-medium text-slate-700">
                        {item.ho_ten || ""}
                      </td>

                      <td className="p-2">{item.phong_ban || ""}</td>

                      <td className="p-2">{item.muc_dich || ""}</td>

                      <td className="p-2">{item.lo_trinh || ""}</td>

                      <td className="p-2">
                        {formatDateTimeDisplay(item.tg_yeu_cau)}
                      </td>

                      <td className="p-2 font-semibold text-slate-800">
                        {item.bien_so || ""}
                      </td>

                      <td className="p-2">{item.ho_ten_tx || ""}</td>

                      <td className="p-2">
                        {formatDateTimeDisplay(item.tg_bd)}
                      </td>

                      <td className="p-2">
                        {formatDateTimeDisplay(item.tg_kt)}
                      </td>

                      <td className="p-2 text-center">
                        {item.duyet_gap === 1 ? (
                          <span className="inline-flex rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-700">
                            Gấp
                          </span>
                        ) : (
                          ""
                        )}
                      </td>

                      <td className="p-2">
                        <span className={getStatusBadgeClass(item.trang_thai)}>
                          {item.trang_thai || ""}
                        </span>
                      </td>

                      <td className="p-2">{item.ho_ten_bv || ""}</td>

                      <td className="p-2">
                        {formatDateTimeDisplay(item.luc_duyet)}
                      </td>

                      <td className="p-2 text-center">
                        <button
                          disabled={daDuyet}
                          onClick={() => handleOpenDuyet(item)}
                          className={`rounded-xl px-3 py-2 text-sm font-semibold text-white ${
                            daDuyet
                              ? "cursor-not-allowed bg-slate-300"
                              : "bg-blue-600 hover:bg-blue-700"
                          }`}
                        >
                          {daDuyet ? "Đã duyệt" : "Duyệt"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedTrip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-4 text-white">
              <h3 className="text-xl font-bold">Xác nhận duyệt điều xe</h3>
              <p className="mt-1 text-sm text-blue-50">
                Bảo vệ xác nhận đã kiểm tra thông tin phiếu điều xe.
              </p>
            </div>

            <div className="space-y-3 p-6 text-sm">
              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="text-xs font-semibold uppercase text-slate-400">
                    Người yêu cầu
                  </div>
                  <div className="mt-1 font-bold text-slate-800">
                    {selectedTrip.ho_ten || "-"}
                  </div>
                  <div className="text-xs text-slate-500">
                    {selectedTrip.ma_nv || ""}
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="text-xs font-semibold uppercase text-slate-400">
                    Phòng ban
                  </div>
                  <div className="mt-1 font-bold text-slate-800">
                    {selectedTrip.phong_ban || "-"}
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <div className="text-xs font-semibold uppercase text-slate-400">
                  Lộ trình
                </div>
                <div className="mt-1 font-bold text-slate-800">
                  {selectedTrip.lo_trinh || "-"}
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="text-xs font-semibold uppercase text-slate-400">
                    Biển số
                  </div>
                  <div className="mt-1 font-bold text-slate-800">
                    {selectedTrip.bien_so || "-"}
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="text-xs font-semibold uppercase text-slate-400">
                    Tài xế
                  </div>
                  <div className="mt-1 font-bold text-slate-800">
                    {selectedTrip.ho_ten_tx || "-"}
                  </div>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="text-xs font-semibold uppercase text-slate-400">
                    TG bắt đầu
                  </div>
                  <div className="mt-1 text-slate-800">
                    {formatDateTimeDisplay(selectedTrip.tg_bd)}
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="text-xs font-semibold uppercase text-slate-400">
                    TG kết thúc
                  </div>
                  <div className="mt-1 text-slate-800">
                    {formatDateTimeDisplay(selectedTrip.tg_kt)}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t px-6 py-4">
              <button
                onClick={() => setSelectedTrip(null)}
                disabled={submitting}
                className="rounded-xl bg-slate-100 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Hủy
              </button>

              <button
                onClick={handleConfirmDuyet}
                disabled={submitting}
                className={`rounded-xl px-4 py-2 font-semibold text-white ${
                  submitting
                    ? "cursor-not-allowed bg-blue-300"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {submitting ? "Đang duyệt..." : "Xác nhận duyệt"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DieuXe;