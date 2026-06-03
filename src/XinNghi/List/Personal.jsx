import React, { useEffect, useState } from "react";
import Add from "../Crud/Add";
import UploadGiayTo from "../Crud/UploadGiayTo";
import ViewGT from "../Crud/ViewGT";
import View from "../Crud/View";
import { toast } from "react-toastify";

const Personal = () => {
  const [data, setData] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [openAdd, setOpenAdd] = useState(false); // ✅ trạng thái mở modal
  const [openUpload, setOpenUpload] = useState(null);
  const [openView, setOpenView] = useState(null);
  const [viewName, setViewName] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("employee");
    if (stored) {
      const parsedUser = JSON.parse(stored);
      setUser(parsedUser);
    }
  }, []);

  // ✅ Khi có user → gọi API
  useEffect(() => {
    if (user?.ma_nv) {
      fetchData();
    }
  }, [user]);

  // ✅ Fetch data
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await fetch(
        `https://apps.htmp.vn:444/api/resource/Don xin nghi/?limit=1000&fields=["name","ho_ten","ma_nv","bo_phan","chuc_danh","che_do","tong_ngay_nghi","tg_bd","trang_thai","khu_vuc","reason"]&filters=[["ma_nv","=","${user.ma_nv}"]]`,
        {
          method: "GET",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        }
      );
      const result = await response.json();
      if (result?.data) {
        // parse list_nghi nếu cần
        const parsedData = result.data.map((item) => ({
          ...item,
          list_nghi: item.list_nghi ? JSON.parse(item.list_nghi) : [],
        }));
        setData(parsedData);
      } else {
        setError("Không có dữ liệu phù hợp.");
      }
    } catch (err) {
      console.error(err);
      setError("Lỗi khi tải dữ liệu!");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (item) => {
    if (item.trang_thai === "Đã duyệt") {
      toast.warning("Đơn đã duyệt, không thể xoá!");
      return;
    }
    const confirmDelete = window.confirm(
      `Bạn có chắc muốn xoá đơn ${item.name}?`
    );
    if (!confirmDelete) return;

    try {
      setLoading(true);
      const res = await fetch(
        `https://apps.htmp.vn:444/api/resource/Don xin nghi/${item.name}`,
        {
          method: "DELETE",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
        }
      );
      if (res.ok) {
        toast.success("Đã xoá thành công!");
        fetchData();
      } else {
        const text = await res.text();
        toast.error("Lỗi xoá đơn: " + text);
      }
    } catch (err) {
      console.error("Lỗi khi xoá:", err);
      toast.error("Không thể xoá đơn!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-50 p-2">
      <div className="mx-auto space-y-5">
        {/* HEADER */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-5 md:p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            {/* LEFT */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white flex items-center justify-center text-3xl shadow-lg">
                📄
              </div>

              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                  Đơn xin nghỉ cá nhân
                </h2>

                <p className="text-gray-500 mt-1">
                  Theo dõi và quản lý đơn nghỉ của bạn
                </p>
              </div>
            </div>

            {/* BUTTON */}
            <button
              onClick={() => setOpenAdd(true)}
              className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-5 py-3 rounded-2xl shadow hover:shadow-lg hover:scale-[1.02] transition-all font-medium"
            >
              + Thêm mới
            </button>
          </div>
        </div>

        {/* STATUS */}
        {loading && (
          <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-2xl shadow-sm">
            ⏳ Đang tải dữ liệu...
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl shadow-sm">
            ❌ {error}
          </div>
        )}

        {/* MODAL ADD */}
        {openAdd && (
          <Add
            onClose={() => setOpenAdd(false)}
            onSuccess={() => {
              setOpenAdd(false);
              fetchData();
            }}
          />
        )}

        {/* TABLE */}
        {!loading && !error && (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="">
              <table className="w-full text-sm">
                <thead className="bg-gradient-to-r from-slate-100 to-slate-50">
                  <tr className="text-gray-700">
                    <th className="p-2 text-center font-semibold">STT</th>

                    <th className="p-2 text-left font-semibold">Họ tên</th>

                    <th className="p-2 text-center font-semibold">Mã NV</th>

                    <th className="p-2 text-left font-semibold">Bộ phận</th>

                    <th className="p-2 text-left font-semibold">Chức danh</th>

                    <th className="p-2 text-left font-semibold">Chế độ</th>

                    <th className="p-2 text-center font-semibold">Tổng nghỉ</th>

                    <th className="p-2 text-center font-semibold">Từ ngày</th>

                    <th className="p-2 text-center font-semibold">Khu vực</th>

                    <th className="p-2 text-center font-semibold">
                      Lý do từ chối
                    </th>

                    <th className="p-2 text-center font-semibold">
                      Trạng thái
                    </th>

                    <th className="p-2 text-center font-semibold" colSpan={4}>
                      Thao tác
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {data.length > 0 ? (
                    data.map((item, index) => (
                      <tr
                        key={item.name}
                        className="border-t hover:bg-blue-50/40 transition-all"
                      >
                        {/* STT */}
                        <td className="p-2 text-center text-gray-600">
                          {index + 1}
                        </td>

                        {/* HO TEN */}
                        <td className="p-2 font-medium text-gray-800">
                          {item.ho_ten}
                        </td>

                        {/* MA NV */}
                        <td className="p-2 text-center text-gray-600">
                          {item.ma_nv}
                        </td>

                        {/* BO PHAN */}
                        <td className="p-2">
                          <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-xs font-medium">
                            {item.bo_phan}
                          </span>
                        </td>

                        {/* CHUC DANH */}
                        <td className="p-2 text-gray-700">{item.chuc_danh}</td>

                        {/* CHE DO */}
                        <td className="p-2 text-gray-700">{item.che_do}</td>

                        {/* TONG NGHI */}
                        <td className="p-2 text-center font-semibold text-blue-700">
                          {item.tong_ngay_nghi}
                        </td>

                        {/* TG */}
                        <td className="py-3 px-3 text-center text-gray-700">
                          {item.tg_bd
                            ? new Date(item.tg_bd).toLocaleDateString("vi-VN")
                            : ""}
                        </td>

                        {/* KHU VUC */}
                        <td className="p-2 text-center text-gray-700">
                          {item.khu_vuc}
                        </td>

                        {/* LY DO TU CHOI */}
                        <td className="p-2 text-center text-gray-700">
                          {item.reason}
                        </td>

                        {/* TRANG THAI */}
                        <td className="p-2 text-center">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              item.trang_thai === "Đã duyệt"
                                ? "bg-green-100 text-green-700"
                                : item.trang_thai === "Từ chối"
                                ? "bg-red-100 text-red-700"
                                : "bg-yellow-100 text-yellow-700"
                            }`}
                          >
                            {item.trang_thai}
                          </span>
                        </td>

                        <td className="p-2 text-center">
                          <button
                            onClick={() => setViewName(item.name)}
                            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-xl text-xs font-medium transition"
                          >
                            👁️ Xem
                          </button>
                        </td>

                        {/* UPLOAD */}
                        <td className="p-2 text-center">
                          <button
                            onClick={() => setOpenUpload(item)}
                            className="bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-1.5 rounded-xl text-xs font-medium transition"
                          >
                            📤 Tải giấy tờ
                          </button>
                        </td>

                        {/* VIEW */}
                        <td className="p-2 text-center">
                          <button
                            onClick={() => setOpenView(item)}
                            className="bg-green-50 hover:bg-green-100 text-green-700 px-3 py-1.5 rounded-xl text-xs font-medium transition"
                          >
                            👁️ Xem giấy tờ
                          </button>
                        </td>

                        {/* DELETE */}
                        <td className="p-2 text-center">
                          <button
                            onClick={() => handleDelete(item)}
                            disabled={item.trang_thai === "Đã duyệt"}
                            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition
                            ${
                              item.trang_thai === "Đã duyệt"
                                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                                : "bg-red-50 hover:bg-red-100 text-red-700"
                            }`}
                          >
                            🗑️ Xoá
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="12"
                        className="py-10 text-center text-gray-400"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <div className="text-5xl">📭</div>

                          <p className="text-base font-medium">
                            Không có dữ liệu
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MODALS */}
        {openUpload && (
          <UploadGiayTo
            don={openUpload}
            onClose={() => setOpenUpload(null)}
            onSuccess={() => {
              setOpenUpload(null);
              fetchData();
            }}
          />
        )}

        {openView && (
          <ViewGT don={openView} onClose={() => setOpenView(null)} />
        )}
        {viewName && <View name={viewName} onClose={() => setViewName(null)} />}
      </div>
    </div>
  );
};

export default Personal;
