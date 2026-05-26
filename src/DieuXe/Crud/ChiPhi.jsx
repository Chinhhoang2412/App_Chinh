import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

const formatMoney = (value) => {
  const num = Number(String(value || "0").replace(/[^\d]/g, ""));
  return num.toLocaleString("vi-VN");
};

const ChiPhi = ({ open, trip, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [chiPhiList, setChiPhiList] = useState([]);

  useEffect(() => {
    if (!open || !trip?.name) return;

    const fetchChiPhi = async () => {
      setLoading(true);
      setChiPhiList([]);

      try {
        const res = await fetch(
          `https://apps.htmp.vn:444/api/resource/Chuyen xe/${trip.name}`,
          {
            headers: {
              Authorization: TOKEN,
            },
          }
        );

        const rs = await res.json();
        const doc = rs?.data || {};

        let list = [];

        if (Array.isArray(doc.chi_phi)) {
          list = doc.chi_phi;
        } else if (typeof doc.chi_phi === "string") {
          try {
            const parsed = JSON.parse(doc.chi_phi);
            if (Array.isArray(parsed)) list = parsed;
          } catch {
            list = [];
          }
        }

        setChiPhiList(list);
      } catch (err) {
        console.error("Lỗi load chi phí", err);
        toast.error("Không tải được danh sách chi phí");
        setChiPhiList([]);
      } finally {
        setLoading(false);
      }
    };

    fetchChiPhi();
  }, [open, trip]);

  if (!open) return null;

  const total = chiPhiList.reduce((sum, item) => sum + Number(item.gia || 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">
              Danh sách chi phí
            </h3>
            <p className="text-sm text-slate-500">Chuyến: {trip?.ten}</p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg px-3 py-1 text-slate-500 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

        <div className="max-h-[70vh] overflow-auto p-6">
          {loading ? (
            <div className="text-sm text-slate-500">
              Đang tải danh sách chi phí...
            </div>
          ) : chiPhiList.length === 0 ? (
            <div className="text-sm text-slate-500">Không có chi phí.</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-slate-50 text-left">
                  <th className="px-4 py-3">STT</th>
                  <th className="px-4 py-3">Tên chi phí</th>
                  <th className="px-4 py-3 text-right">Giá</th>
                </tr>
              </thead>
              <tbody>
                {chiPhiList.map((item, index) => (
                  <tr key={item.name || index} className="border-b">
                    <td className="px-4 py-3">{index + 1}</td>
                    <td className="px-4 py-3">{item.ten || ""}</td>
                    <td className="px-4 py-3 text-right">
                      {formatMoney(item.gia || 0)}
                    </td>
                  </tr>
                ))}

                <tr className="bg-slate-50 font-semibold">
                  <td colSpan={2} className="px-4 py-3 text-right">
                    Tổng cộng
                  </td>
                  <td className="px-4 py-3 text-right">
                    {formatMoney(total)}
                  </td>
                </tr>
              </tbody>
            </table>
          )}
        </div>

        <div className="flex justify-end border-t px-6 py-4">
          <button
            onClick={onClose}
            className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChiPhi;