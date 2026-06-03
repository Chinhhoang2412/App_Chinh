import React, { useEffect, useState } from "react";
import { formatDateLocal } from "../../Utils/FormatDate";
import {
  dieuXeCard,
  dieuXeInput,
  formatDateTimeDisplay,
  getStatusBadgeClass,
} from "../ui";

const TongHop = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const user = JSON.parse(localStorage.getItem("employee") || "{}");

  const getPhongBanParam = () => {
    const phongBan = user.phong_ban
      ?.replace(/^Phòng\s*/i, "")
      ?.toUpperCase()
      ?.trim();

    const boPhan = user.bo_phan?.toLowerCase().trim();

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

  const fetchData = async () => {
    if (!fromDate || !toDate) return;

    setLoading(true);

    try {
      const params = new URLSearchParams({
        from_date: fromDate,
        to_date: toDate,
        phong_ban: getPhongBanParam(),
      });

      const url = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.dieuxe.tong_hop?${params.toString()}`;

      const res = await fetch(url, {
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        },
      });

      const rs = await res.json();

      setData(rs.message || []);
    } catch (err) {
      console.error("Lỗi load tổng hợp:", err);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const today = new Date().toLocaleDateString("en-CA", {
      timeZone: "Asia/Ho_Chi_Minh",
    });
    setFromDate(today);
    setToDate(today);
  }, []);

  useEffect(() => {
    if (fromDate && toDate) {
      fetchData();
    }
  }, [fromDate, toDate]);

  if (loading) {
    return (
      <div className={`${dieuXeCard} p-8 text-center text-sm text-slate-600`}>
        Đang tải dữ liệu...
      </div>
    );
  }

  return (
    <div className={`${dieuXeCard} p-4 md:p-6`}>
      <div className="mb-4 grid gap-4 sm:grid-cols-2">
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

      <div className="overflow-hidden rounded-[24px] border border-cyan-100">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-sm">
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
              </tr>
            </thead>

            <tbody className="bg-white/80">
              {data.length === 0 && (
                <tr>
                  <td
                    colSpan={13}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    Không có dữ liệu trong khoảng thời gian này.
                  </td>
                </tr>
              )}

              {data.map((item) => (
                <tr
                  key={item.name}
                  className="border-t border-orange-50 transition hover:bg-orange-50/60"
                >
                  <td className="p-2">{item.ma_nv}</td>
                  <td className="p-2 font-medium text-slate-700">
                    {item.ho_ten}
                  </td>
                  <td className="p-2">{item.phong_ban}</td>
                  <td className="p-2">{item.muc_dich}</td>
                  <td className="p-2">{item.lo_trinh}</td>
                  <td className="p-2">
                    {formatDateTimeDisplay(item.tg_yeu_cau)}
                  </td>
                  <td className="p-2">{item.bien_so || ""}</td>
                  <td className="p-2">{item.ho_ten_tx || ""}</td>
                  <td className="p-2">{formatDateTimeDisplay(item.tg_bd)}</td>
                  <td className="p-2">{formatDateTimeDisplay(item.tg_kt)}</td>
                  <td className="p-2 text-center">
                    {item.duyet_gap === 1 ? (
                      <span className="inline-flex rounded-full bg-red-100 px-2 text-xs text-red-700">
                        Gấp
                      </span>
                    ) : (
                      ""
                    )}
                  </td>
                  <td className="p-2">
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
    </div>
  );
};

export default TongHop;
