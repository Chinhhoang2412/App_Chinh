import React, { useEffect, useMemo, useState } from "react";
import Select from "react-select";
import { toast } from "react-toastify";
import View from "../XinNghi/Crud/View";

const API_BASE = "https://apps.htmp.vn:444";
const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

const getEmployee = () => {
  try {
    return JSON.parse(localStorage.getItem("employee") || "{}");
  } catch {
    return {};
  }
};

const getMonthRangeVN = () => {
  const now = new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Ho_Chi_Minh" })
  );

  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  return {
    from: start.toISOString().split("T")[0],
    to: end.toISOString().split("T")[0],
  };
};

const getNowVN = () =>
  new Date().toLocaleString("sv-SE", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour12: false,
  });

const formatDate = (value) => {
  if (!value) return "";

  return new Date(value).toLocaleDateString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
  });
};

const formatDateTime = (value) => {
  if (!value) return "";

  return new Date(value).toLocaleString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour12: false,
  });
};

const normalizeItem = (item = {}) => ({
  ...item,
  bv_da_duyet: Number(item.bv_da_duyet || 0),
  ho_ten_bv: item.ho_ten_bv || "",
  luc_bv_duyet: item.luc_bv_duyet || "",
});

const DuyetNghi = ({ setCount }) => {
  const employee = useMemo(() => getEmployee(), []);
  const monthRange = useMemo(() => getMonthRangeVN(), []);

  const [selectedMode, setSelectedMode] = useState("cho_duyet");

  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);

  const [boPhanOptions, setBoPhanOptions] = useState([]);
  const [selectedBoPhan, setSelectedBoPhan] = useState(null);

  const [maNV, setMaNV] = useState("");
  const [fromDate, setFromDate] = useState(monthRange.from);
  const [toDate, setToDate] = useState(monthRange.to);

  const [loading, setLoading] = useState(false);
  const [viewName, setViewName] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const title =
    selectedMode === "da_duyet"
      ? "Danh sách đơn nghỉ đã bảo vệ duyệt"
      : "Danh sách đơn nghỉ chờ bảo vệ duyệt";

  const description =
    selectedMode === "da_duyet"
      ? "Theo dõi các đơn nghỉ đã được bảo vệ xác nhận"
      : "Bảo vệ xác nhận các đơn nghỉ đã được HCNS duyệt";

  const fetchData = async () => {
    setLoading(true);

    try {
      const filters = [["trang_thai", "=", "Đã duyệt"]];

      if (selectedMode === "da_duyet") {
        filters.push(["bv_da_duyet", "=", 1]);
      } else {
        filters.push(["bv_da_duyet", "!=", 1]);
      }

      if (fromDate) {
        filters.push(["tg_bd", ">=", fromDate]);
      }

      if (toDate) {
        filters.push(["tg_bd", "<=", toDate]);
      }

      const fields = [
        "name",
        "ngay_tao",
        "ho_ten",
        "ma_nv",
        "bo_phan",
        "phong_ban",
        "chuc_danh",
        "chuc_vu",
        "khu_vuc",
        "che_do",
        "ly_do",
        "tong_ngay_nghi",
        "ban_giao",
        "tg_bd",
        "trang_thai",
        "ngay_duyet",
        "bv_da_duyet",
        "ho_ten_bv",
        "luc_bv_duyet",
      ];

      const url = `${API_BASE}/api/resource/Don xin nghi/?limit=1000&fields=${encodeURIComponent(
        JSON.stringify(fields)
      )}&filters=${encodeURIComponent(JSON.stringify(filters))}`;

      const res = await fetch(url, {
        headers: {
          Authorization: TOKEN,
        },
      });

      const result = await res.json();

      if (!res.ok) {
        console.error("Lỗi API Don xin nghi:", result);
        throw new Error("Không tải được danh sách đơn nghỉ");
      }

      const list = (result.data || []).map(normalizeItem);

      setData(list);
      setFilteredData(list);
      setCount?.(list.length);

      const uniqueBoPhan = [
        ...new Set(list.map((item) => item.bo_phan).filter(Boolean)),
      ];

      setBoPhanOptions(
        uniqueBoPhan.map((bp) => ({
          value: bp,
          label: bp,
        }))
      );
    } catch (err) {
      console.error("Lỗi fetch danh sách bảo vệ duyệt nghỉ:", err);
      toast.error("Không tải được danh sách đơn nghỉ");
      setData([]);
      setFilteredData([]);
      setCount?.(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [fromDate, toDate, selectedMode]);

  useEffect(() => {
    let result = [...data];

    if (selectedBoPhan) {
      result = result.filter((item) => item.bo_phan === selectedBoPhan.value);
    }

    if (maNV.trim()) {
      result = result.filter((item) =>
        String(item.ma_nv || "")
          .toLowerCase()
          .includes(maNV.toLowerCase())
      );
    }

    setFilteredData(result);
    setCount?.(result.length);
  }, [selectedBoPhan, maNV, data, setCount]);

  const handleOpenDuyet = (item) => {
    if (item.bv_da_duyet === 1) {
      toast.info("Đơn này bảo vệ đã duyệt");
      return;
    }

    setSelectedItem(item);
  };

  const handleConfirmDuyet = async () => {
    if (!selectedItem || submitting) return;

    const guardName = employee.ho_va_ten || employee.name || "Bảo vệ";
    const now = getNowVN();

    setSubmitting(true);

    try {
      const payload = {
        bv_da_duyet: 1,
        ho_ten_bv: guardName,
        luc_bv_duyet: now,
      };

      const res = await fetch(
        `${API_BASE}/api/resource/Don xin nghi/${encodeURIComponent(
          selectedItem.name
        )}`,
        {
          method: "PUT",
          headers: {
            Authorization: TOKEN,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await res.json().catch(() => ({}));

      if (!res.ok) {
        console.error("Duyệt đơn nghỉ lỗi:", result);
        throw new Error("Không duyệt được đơn nghỉ");
      }

      if (selectedMode === "cho_duyet") {
        setData((prev) =>
          prev.filter((item) => item.name !== selectedItem.name)
        );
      } else {
        setData((prev) =>
          prev.map((item) =>
            item.name === selectedItem.name
              ? {
                  ...item,
                  bv_da_duyet: 1,
                  ho_ten_bv: guardName,
                  luc_bv_duyet: now,
                }
              : item
          )
        );
      }

      toast.success("Bảo vệ đã duyệt đơn nghỉ");
      setSelectedItem(null);
    } catch (err) {
      console.error("Lỗi duyệt đơn nghỉ:", err);
      toast.error("Không duyệt được đơn nghỉ");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-50 p-2">
      <div className="mx-auto max-w-[1800px] space-y-5">
        <div className="rounded-3xl border border-gray-200 bg-white p-3 shadow-sm">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 text-3xl text-white shadow-lg">
                🛡️
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-800 md:text-3xl">
                  {title}
                </h2>

                <p className="mt-1 text-gray-500">{description}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedMode("cho_duyet")}
                className={`rounded-2xl px-4 py-2 text-sm font-semibold ${
                  selectedMode === "cho_duyet"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                Chờ duyệt
              </button>

              <button
                onClick={() => setSelectedMode("da_duyet")}
                className={`rounded-2xl px-4 py-2 text-sm font-semibold ${
                  selectedMode === "da_duyet"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                Đã duyệt
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-600">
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
              <label className="mb-1 block text-sm font-medium text-gray-600">
                Từ ngày
              </label>

              <input
                type="date"
                className="w-full rounded-xl border border-gray-300 px-3 py-2.5 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-600">
                Đến ngày
              </label>

              <input
                type="date"
                className="w-full rounded-xl border border-gray-300 px-3 py-2.5 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-600">
                Mã nhân viên
              </label>

              <input
                type="text"
                placeholder="Nhập mã NV..."
                className="w-full rounded-xl border border-gray-300 px-3 py-2.5 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={maNV}
                onChange={(e) => setMaNV(e.target.value)}
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={fetchData}
                className="w-full rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-3 font-medium text-white shadow transition-all hover:scale-[1.02] hover:shadow-lg"
              >
                🔍 Lọc dữ liệu
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-blue-700 shadow-sm">
            ⏳ Đang tải dữ liệu...
          </div>
        ) : (
          <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead className="bg-gradient-to-r from-slate-100 to-slate-50">
                  <tr className="text-gray-700">
                    <th className="px-3 py-4 text-left font-semibold">Mã NV</th>
                    <th className="px-3 py-4 text-left font-semibold">
                      Họ tên
                    </th>
                    <th className="px-3 py-4 text-left font-semibold">
                      Phòng ban
                    </th>
                    <th className="px-3 py-4 text-left font-semibold">
                      Bộ phận
                    </th>
                    <th className="px-3 py-4 text-left font-semibold">
                      Chế độ
                    </th>
                    <th className="px-3 py-4 text-left font-semibold">Lý do</th>
                    <th className="px-3 py-4 text-center font-semibold">
                      Tổng nghỉ
                    </th>
                    <th className="px-3 py-4 text-center font-semibold">
                      Từ ngày
                    </th>
                    <th className="px-3 py-4 text-center font-semibold">
                      Trạng thái
                    </th>
                    <th className="px-3 py-4 text-center font-semibold">
                      BV duyệt
                    </th>
                    <th className="px-3 py-4 text-center font-semibold">
                      Lúc duyệt
                    </th>
                    <th className="px-3 py-4 text-center font-semibold">
                      Thao tác
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredData.length === 0 ? (
                    <tr>
                      <td
                        colSpan={12}
                        className="py-12 text-center text-gray-400"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <div className="text-5xl">📭</div>
                          <p className="text-base font-medium">
                            Không có đơn nào hiển thị
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredData.map((item) => {
                      const daDuyet = item.bv_da_duyet === 1;

                      return (
                        <tr
                          key={item.name}
                          className={`border-t transition-all hover:bg-blue-50/40 ${
                            daDuyet ? "bg-green-50/60" : ""
                          }`}
                        >
                          <td className="px-3 py-3 text-gray-700">
                            {item.ma_nv}
                          </td>

                          <td className="px-3 py-3 font-medium text-gray-800">
                            {item.ho_ten}
                          </td>

                          <td className="px-3 py-3 text-gray-700">
                            {item.phong_ban || ""}
                          </td>

                          <td className="px-3 py-3">
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                              {item.bo_phan || ""}
                            </span>
                          </td>

                          <td className="px-3 py-3 text-gray-700">
                            {item.che_do || ""}
                          </td>

                          <td className="max-w-[250px] px-3 py-3">
                            <div className="line-clamp-2 text-gray-700">
                              {item.ly_do}
                            </div>
                          </td>

                          <td className="px-3 py-3 text-center font-semibold text-blue-700">
                            {item.tong_ngay_nghi}
                          </td>

                          <td className="py-3 px-3 text-center text-gray-700">
                            {item.tg_bd
                              ? new Date(item.tg_bd).toLocaleDateString("vi-VN")
                              : ""}
                          </td>

                          <td className="px-3 py-3 text-center">
                            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                              ✅ {item.trang_thai}
                            </span>
                          </td>

                          <td className="px-3 py-3 text-center">
                            {item.ho_ten_bv || ""}
                          </td>

                          <td className="whitespace-nowrap px-3 py-3 text-center text-gray-700">
                            {formatDateTime(item.luc_bv_duyet)}
                          </td>

                          <td className="px-3 py-3 text-center">
                            <div className="flex justify-center gap-2">
                              {selectedMode === "cho_duyet" && (
                                <button
                                  onClick={() => handleOpenDuyet(item)}
                                  disabled={daDuyet}
                                  className={`rounded-xl px-3 py-1.5 text-xs font-medium text-white transition ${
                                    daDuyet
                                      ? "cursor-not-allowed bg-gray-300"
                                      : "bg-blue-600 hover:bg-blue-700"
                                  }`}
                                >
                                  {daDuyet ? "Đã duyệt" : "Duyệt"}
                                </button>
                              )}

                              <button
                                onClick={() => setViewName(item.name)}
                                className="rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100"
                              >
                                👁️ Xem
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {viewName && <View name={viewName} onClose={() => setViewName(null)} />}

        {selectedItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
              <div className="bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-4 text-white">
                <h3 className="text-xl font-bold">Xác nhận bảo vệ duyệt</h3>
                <p className="mt-1 text-sm text-blue-50">
                  Xác nhận đơn nghỉ này đã được bảo vệ kiểm tra.
                </p>
              </div>

              <div className="space-y-3 p-6 text-sm">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <div className="text-xs font-semibold uppercase text-slate-400">
                    Nhân viên
                  </div>
                  <div className="mt-1 font-bold text-slate-800">
                    {selectedItem.ho_ten}
                  </div>
                  <div className="text-xs text-slate-500">
                    {selectedItem.ma_nv}
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <div className="text-xs font-semibold uppercase text-slate-400">
                      Bộ phận
                    </div>
                    <div className="mt-1 font-bold text-slate-800">
                      {selectedItem.bo_phan || "-"}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4">
                    <div className="text-xs font-semibold uppercase text-slate-400">
                      Từ ngày
                    </div>
                    <div className="mt-1 font-bold text-slate-800">
                      {formatDate(selectedItem.tg_bd)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t px-6 py-4">
                <button
                  onClick={() => setSelectedItem(null)}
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
    </div>
  );
};

export default DuyetNghi;
