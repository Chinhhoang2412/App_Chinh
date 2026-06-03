import React, { useEffect, useState } from "react";
import { cheDoOptions } from "../CheDo";
import {
  User,
  Building2,
  Briefcase,
  CalendarDays,
  ClipboardList,
  CheckCircle2,
  ShieldCheck,
  X,
} from "lucide-react";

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

  if (!name) return null;

  const cheDoLabel =
    cheDoOptions.find((opt) => opt.value === data?.che_do)?.label ||
    data?.che_do;

  const getTrangThaiStyle = (status) => {
    switch (status) {
      case "QL trực tiếp":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";

      case "QL bộ phận":
        return "bg-blue-100 text-blue-700 border-blue-200";

      case "QL phòng":
        return "bg-indigo-100 text-indigo-700 border-indigo-200";

      case "Đã duyệt":
        return "bg-green-100 text-green-700 border-green-200";

      case "Từ chối":
        return "bg-red-100 text-red-700 border-red-200";

      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-2">
      <div className="bg-slate-50 w-full max-w-7xl max-h-[95vh] overflow-y-auto rounded-3xl shadow-2xl border border-white">
        {/* HEADER */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 p-2 rounded-t-3xl">
          <div className="flex items-center justify-end">
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-red-100 hover:bg-red-400 hover:text-red-600 transition flex items-center justify-center"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="p-2 text-center">
            <div className="animate-pulse text-blue-600 font-medium">
              Đang tải dữ liệu...
            </div>
          </div>
        ) : !data ? (
          <div className="p-2 text-center text-gray-500">
            Không tìm thấy dữ liệu
          </div>
        ) : (
          <div className="p-2 space-y-2">
            {/* STATUS */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                  <div className="text-sm text-slate-500 ">
                    Trạng thái hiện tại
                  </div>

                  <div
                    className={`inline-flex items-center gap-2 p-2 rounded-2xl border font-semibold ${getTrangThaiStyle(
                      data.trang_thai
                    )}`}
                  >
                    <CheckCircle2 size={18} />
                    {data.trang_thai || "-"}
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <MiniCard label="Ngày tạo" value={data.ngay_tao} />

                  <MiniCard label="Ngày duyệt" value={data.ngay_duyet || "-"} />

                  <MiniCard
                    label="Tổng nghỉ"
                    value={`${data.tong_ngay_nghi || 0} ngày`}
                  />

                  <MiniCard
                    label="Ca đêm"
                    value={data.ca_dem === 1 ? "Có" : "Không"}
                  />
                </div>
              </div>
            </div>

            {/* THONG TIN NHAN VIEN */}
            <Section icon={User} title="Thông tin nghỉ phép">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                <Info label="Mã nhân viên" value={data.ma_nv} />
                <Info label="Họ tên" value={data.ho_ten} />
                <Info label="Chức danh" value={data.chuc_danh} />
                <Info label="Chế độ nghỉ" value={cheDoLabel} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Info label="Bộ phận" value={data.bo_phan} />
                <Info label="Phòng ban" value={data.phong_ban} />
                <Info label="Bàn giao công việc" value={data.ban_giao || "-"} />

                <Info
                  label="Chức vụ người bàn giao"
                  value={data.chuc_vu || "-"}
                />
              </div>
              <Info colSpan={2} label="Lý do nghỉ" value={data.ly_do} />
              <Info colSpan={2} label="Khu vực" value={data.khu_vuc} />
              <Info colSpan={2} label="Lý do từ chối" value={data.reason} />

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <div className="grid grid-cols-1 gap-4"></div>
              </div>

              {/* DUYET */}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                <ApproveCard title="QL trực tiếp" value={data.ql_truc_tiep} />

                <ApproveCard title="QL bộ phận" value={data.ql_bp} />

                <ApproveCard title="QL phòng" value={data.ql_phong} />
              </div>
            </Section>

            {/* LIST NGHI */}
            <Section icon={CalendarDays} title="Danh sách ngày nghỉ">
              <div className="overflow-hidden border border-slate-200 rounded-2xl">
                <table className="w-full text-sm">
                  <thead className="bg-slate-100">
                    <tr className="text-slate-700">
                      <th className="px-4 py-3 text-left font-semibold">STT</th>

                      <th className="px-4 py-3 text-left font-semibold">
                        Từ ngày
                      </th>

                      <th className="px-4 py-3 text-left font-semibold">
                        Đến ngày
                      </th>

                      <th className="px-4 py-3 text-left font-semibold">
                        Nghỉ nửa ngày
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {data.list_nghi?.length > 0 ? (
                      data.list_nghi.map((item, index) => (
                        <tr
                          key={index}
                          className="border-t hover:bg-blue-50/40 transition"
                        >
                          <td className="px-4 py-3 font-medium">{index + 1}</td>

                          <td className="px-4 py-3">{item.tu_ngay}</td>

                          <td className="px-4 py-3">{item.den_ngay}</td>

                          <td className="px-4 py-3">
                            {item.nua_ngay ? (
                              <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-xs font-medium">
                                {item.nua_ngay}
                              </span>
                            ) : (
                              "-"
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={4}
                          className="text-center py-10 text-gray-400"
                        >
                          Không có dữ liệu ngày nghỉ
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Section>
          </div>
        )}
      </div>
    </div>
  );
};

const Section = ({ icon: Icon, title, children }) => (
  <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
    <div className="flex items-center gap-3 p-2 border-b bg-slate-50">
      <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
        <Icon size={20} />
      </div>

      <h3 className="text-lg font-bold text-slate-800">{title}</h3>
    </div>

    <div className="p-2">{children}</div>
  </div>
);

const Info = ({ label, value, multiline = false }) => (
  <div>
    <div className="text-sm font-medium text-slate-500">{label}</div>

    <div
      className={`border border-slate-200 bg-slate-50 rounded-2xl px-4 py-3 text-slate-800`}
    >
      {value || "-"}
    </div>
  </div>
);

const MiniCard = ({ label, value }) => (
  <div className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3">
    <div className="text-xs text-slate-500 mb-1">{label}</div>

    <div className="font-semibold text-slate-800">{value}</div>
  </div>
);

const ApproveCard = ({ title, value }) => (
  <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50">
    <div className="text-sm text-slate-500 mb-2">{title}</div>
    <div className="font-semibold text-slate-800">{value || "-"}</div>
  </div>
);

export default View;
