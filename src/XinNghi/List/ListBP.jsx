import React, { useEffect, useState } from "react";
import Add from "../Crud/Add";
import UploadGiayTo from "../Crud/UploadGiayTo";
import ViewGT from "../Crud/ViewGT";
import Select from "react-select";
import View from "../Crud/View";
import { khuVucOptions } from "../Crud/data";
import { toast } from "react-toastify";

const ListBP = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [boPhanOptions, setBoPhanOptions] = useState([]);
  const [selectedBoPhan, setSelectedBoPhan] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [openAdd, setOpenAdd] = useState(false); // ✅ trạng thái mở modal
  const [openUpload, setOpenUpload] = useState(null);
  const [openView, setOpenView] = useState(null);
  const [viewName, setViewName] = useState(null);
  const [fromDate, setFromDate] = useState(""); // từ ngày
  const [toDate, setToDate] = useState(""); // đến ngày
  const [selectedKhuVuc, setSelectedKhuVuc] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("employee");
    if (stored) {
      const parsedUser = JSON.parse(stored);
      setUser(parsedUser);
    }
  }, []);

  const formatDateVN = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const getVNDate = () => {
    const vnString = new Date().toLocaleString("en-US", {
      timeZone: "Asia/Ho_Chi_Minh",
    });

    return new Date(vnString);
  };

  useEffect(() => {
    const vnNow = getVNDate();

    const firstDay = new Date(vnNow.getFullYear(), vnNow.getMonth(), 1);
    const lastDay = new Date(vnNow.getFullYear(), vnNow.getMonth() + 1, 0);

    setFromDate(formatDateVN(firstDay));
    setToDate(formatDateVN(lastDay));
  }, []);

  const phongBan = (user?.phong_ban || "")
    .replace(/^(phòng|pb)\s*/i, "")
    .trim()
    .toUpperCase();

  const getPhongBanFetch = () => {
    const phongBanUser = user?.phong_ban
      ?.replace(/^Phòng\s*/i, "")
      ?.toUpperCase()
      ?.trim();

    const boPhanUser = user?.bo_phan?.toLowerCase().trim();

    if (phongBanUser === "SẢN XUẤT") {
      if (boPhanUser === "khuôn" || boPhanUser === "kỹ thuật") {
        return boPhanUser.toUpperCase();
      }

      return phongBanUser;
    }

    if (boPhanUser === "bod office & nmd") {
      return "NEW MODEL";
    }

    return phongBanUser;
  };

  useEffect(() => {
    let filtered = [...data];

    if (selectedBoPhan) {
      filtered = filtered.filter(
        (item) => item.bo_phan === selectedBoPhan.value
      );
    }

    if (selectedKhuVuc) {
      filtered = filtered.filter(
        (item) => item.khu_vuc === selectedKhuVuc.value
      );
    }

    setFilteredData(filtered);
  }, [selectedBoPhan, selectedKhuVuc, data]);

  const fetchData = async () => {
    const phongBanFetch = getPhongBanFetch();

    if (!phongBanFetch) {
      console.warn("Chưa có phòng ban user:", user);
      return;
    }
    try {
      setLoading(true);
      setError("");
      const filters = [["phong_ban", "=", phongBanFetch]];

      if (fromDate && toDate) {
        filters.push(["tg_bd", ">=", fromDate]);
        filters.push(["tg_bd", "<=", toDate]);
      }

      const url = `https://apps.htmp.vn:444/api/resource/Don xin nghi/?limit=1000&fields=["name","ho_ten","ma_nv","bo_phan","chuc_danh","che_do","tong_ngay_nghi","tg_bd","trang_thai","khu_vuc","reason"]&filters=${encodeURIComponent(
        JSON.stringify(filters)
      )}`;

      const response = await fetch(url, {
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        },
      });

      const result = await response.json();

      if (result.data) {
        setData(result.data);
        const uniqueBP = [
          ...new Set(result.data.map((i) => i.bo_phan).filter(Boolean)),
        ];

        setBoPhanOptions(
          uniqueBP.map((bp) => ({
            value: bp,
            label: bp,
          }))
        );
      } else {
        setError("Không có dữ liệu phù hợp.");
        setData([]);
        setFilteredData([]);
      }
    } catch (err) {
      console.error(err);
      setError("Lỗi khi tải dữ liệu!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user || !fromDate || !toDate) return;
    fetchData();
  }, [user, fromDate, toDate]);

  const handleDelete = async (item) => {
    if (item.trang_thai === "Đã duyệt") {
      toast.error("Đơn đã duyệt, không thể xoá!");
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
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
            {/* LEFT */}
            <div>
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-2xl shadow-lg">
                  📝
                </div>

                <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                    Đơn xin nghỉ
                  </h2>

                  <p className="text-gray-500 mt-1">
                    Quản lý danh sách đơn nghỉ nội bộ
                  </p>
                </div>
              </div>
            </div>

            {/* RIGHT */}
            <div className="flex flex-col md:flex-row gap-3">
              <div className="">
                <label className="block text-xs font-medium text-gray-500">
                  Bộ phận
                </label>

                <Select
                  options={boPhanOptions}
                  value={selectedBoPhan}
                  onChange={setSelectedBoPhan}
                  placeholder="Chọn bộ phận..."
                  isClearable
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500">
                  Khu vực
                </label>

                <Select
                  options={khuVucOptions}
                  value={selectedKhuVuc}
                  onChange={setSelectedKhuVuc}
                  placeholder="Chọn khu vực..."
                  isClearable
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500">
                  Từ ngày
                </label>

                <input
                  type="date"
                  className="border border-gray-300 bg-white px-3 py-2 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 ">
                  Đến ngày
                </label>

                <input
                  type="date"
                  className="border border-gray-300 bg-white px-3 py-2 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                />
              </div>

              <div className="flex items-end">
                <button
                  onClick={() => setOpenAdd(true)}
                  className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-5 py-2.5 rounded-xl shadow hover:shadow-lg hover:scale-[1.02] transition-all font-medium"
                >
                  + Thêm mới
                </button>
              </div>
            </div>
          </div>

          {/* FILTER */}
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

        {/* MODAL */}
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
            <div className="overflow-auto">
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
                  {filteredData.length > 0 ? (
                    filteredData.map((item, index) => (
                      <tr
                        key={item.name}
                        className="border-t hover:bg-blue-50/40 transition-all"
                      >
                        <td className="p-2 text-center text-gray-600">
                          {index + 1}
                        </td>

                        <td className="p-2 font-medium text-gray-800">
                          {item.ho_ten}
                        </td>

                        <td className="p-2 text-center text-gray-600">
                          {item.ma_nv}
                        </td>

                        <td className="p-2">
                          <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-xs font-medium">
                            {item.bo_phan}
                          </span>
                        </td>

                        <td className="p-2 text-gray-700">{item.chuc_danh}</td>

                        <td className="p-2 text-gray-700">{item.che_do}</td>

                        <td className="p-2 text-center font-semibold text-blue-700">
                          {item.tong_ngay_nghi}
                        </td>

                        <td className="p-2 text-center text-gray-700">
                          {item.tg_bd
                            ? new Date(item.tg_bd).toLocaleDateString("vi-VN")
                            : ""}
                        </td>

                        <td className="p-2 text-center text-gray-700">
                          {item.khu_vuc}
                        </td>
                        <td className="p-2 text-center text-gray-700">
                          {item.reason || "-"}
                        </td>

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

                        {/* Upload */}
                        <td className="p-2 text-center">
                          <button
                            onClick={() => setViewName(item.name)}
                            className="bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-1.5 rounded-xl text-xs font-medium transition"
                          >
                            👁️ Xem
                          </button>
                        </td>
                        <td className="p-2 text-center">
                          <button
                            onClick={() => setOpenUpload(item)}
                            className="bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-1.5 rounded-xl text-xs font-medium transition"
                          >
                            📤 Tải giấy tờ
                          </button>
                        </td>

                        {/* View */}
                        <td className="p-2 text-center">
                          <button
                            onClick={() => setOpenView(item)}
                            className="bg-green-50 hover:bg-green-100 text-green-700 px-3 py-1.5 rounded-xl text-xs font-medium transition"
                          >
                            👁️ Xem giấy tờ
                          </button>
                        </td>

                        {/* Delete */}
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

export default ListBP;
