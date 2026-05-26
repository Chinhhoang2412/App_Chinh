import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

const Member = ({ open, trip, onClose }) => {
  const [memberLoading, setMemberLoading] = useState(false);
  const [memberList, setMemberList] = useState([]);

  useEffect(() => {
    if (!open || !trip?.name) return;

    const fetchMembers = async () => {
      setMemberLoading(true);
      setMemberList([]);

      try {
        const res = await fetch(
          `https://apps.htmp.vn:444/api/resource/Dieu xe/${trip.name}`,
          {
            headers: {
              Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            },
          }
        );

        const rs = await res.json();
        const doc = rs?.data || {};

        let members = [];

        if (Array.isArray(doc.member)) {
          members = doc.member;
        } else if (typeof doc.member === "string") {
          try {
            const parsed = JSON.parse(doc.member);
            if (Array.isArray(parsed)) members = parsed;
          } catch (e) {
            members = [];
          }
        }

        setMemberList(members);
      } catch (err) {
        console.error("Lỗi load member", err);
        toast.error("Không tải được danh sách thành viên");
        setMemberList([]);
      } finally {
        setMemberLoading(false);
      }
    };

    fetchMembers();
  }, [open, trip]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">
              Danh sách member
            </h3>
            <p className="text-sm text-slate-500">
              Yêu cầu: {trip?.ho_ten}
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg px-3 py-1 text-slate-500 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

        <div className="max-h-[70vh] overflow-auto p-6">
          {memberLoading ? (
            <div className="text-sm text-slate-500">
              Đang tải danh sách member...
            </div>
          ) : memberList.length === 0 ? (
            <div className="text-sm text-slate-500">Không có member.</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-slate-50 text-left">
                  <th className="px-4 py-3">STT</th>
                  <th className="px-4 py-3">Mã NV</th>
                  <th className="px-4 py-3">Họ tên</th>
                </tr>
              </thead>
              <tbody>
                {memberList.map((mem, index) => (
                  <tr
                    key={mem.name || `${mem.ma_nv}-${index}`}
                    className="border-b"
                  >
                    <td className="px-4 py-3">{index + 1}</td>
                    <td className="px-4 py-3">{mem.ma_nv || ""}</td>
                    <td className="px-4 py-3">{mem.ho_ten || ""}</td>
                  </tr>
                ))}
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

export default Member;