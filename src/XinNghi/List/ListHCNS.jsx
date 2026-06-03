import React, { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import {
  CalendarDays,
  FileSpreadsheet,
  ShieldCheck,
  CheckCircle2,
  Clock3,
  MoonStar,
} from "lucide-react";

const ListHCNS = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [checkedRows, setCheckedRows] = useState({});
  const [selectedRows, setSelectedRows] = useState({}); // them state de luu tru cac dong duoc chon
  const [checkFilter, setCheckFilter] = useState("all");

  useEffect(() => {
    const now = new Date();
    const day = now.getDay();

    const diffToMonday = day === 0 ? -6 : 1 - day;
    const diffToSunday = day === 0 ? 0 : 7 - day;

    const start = new Date(now);
    start.setDate(now.getDate() + diffToMonday);
    start.setHours(0, 0, 0, 0);

    const end = new Date(now);
    end.setDate(now.getDate() + diffToSunday);
    end.setHours(23, 59, 59, 999);

    setFromDate(start.toLocaleDateString("en-CA"));
    setToDate(end.toLocaleDateString("en-CA"));
  }, []);

  useEffect(() => {
    if (fromDate && toDate) fetchData();
  }, [fromDate, toDate]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const url = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.donxinnghi.get_don_nghi?from_date=${fromDate}&to_date=${toDate}`;

      const res = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        },
      });

      const result = await res.json();

      if (!result.message || result.message.length === 0) {
        setData([]);
        setError("Không có dữ liệu.");
      } else {
        setData(result.message);
        const initChecked = {}; 
        result.message.forEach((item) => {
          initChecked[item.row_name] = item.checked === 1;
        });

        setCheckedRows(initChecked);
        setSelectedRows({});
      }
    } catch (err) {
      console.error(err);
      setError("Lỗi tải dữ liệu!");
    } finally {
      setLoading(false);
    }
  };

  const exportToExcel = () => {
    if (data.length === 0) return alert("Không có dữ liệu để xuất!");

    const exportData = data.map((item, idx) => ({
      STT: idx + 1,
      "Mã NV": item.ma_nv,
      "Họ tên": item.ho_ten,
      "Bộ phận": item.bo_phan,
      "Chế độ": item.che_do,
      "Ngày duyệt": item.ngay_duyet,
      "Từ ngày": item.tu_ngay,
      "Đến ngày": item.den_ngay,
      "Nửa buổi đầu": item.nua_buoi_dau === 1 ? "X" : "",
      "Nửa buổi cuối": item.nua_buoi_cuoi === 1 ? "X" : "",
      "Đã kiểm tra": checkedRows[item.row_name] ? "X" : "",
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Don nghi");

    const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(
      new Blob([buf], { type: "application/octet-stream" }),
      `Don_nghi_${fromDate}_to_${toDate}.xlsx`
    );
  };

  const updateChecked = async (rowName, checked) => {
    const url = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.donxinnghi.update_checked`;

    await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
      },
      body: JSON.stringify({
        row_name: rowName,
        checked: checked ? 1 : 0,
      }),
    });
  };

  const updateCheckedMany = async (rows, checked) => {
    const url = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.donxinnghi.update_checked_many`;

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
      },
      body: JSON.stringify({
        rows,
        checked: checked ? 1 : 0,
      }),
    });

    const result = await res.json();

    if (!res.ok) {
      throw new Error(result?.message || "API Error");
    }

    return result;
  };
  const handleSelectAll = () => {
    if (isAllSelected) {
      setSelectedRows({});
      return;
    }

    const newSelected = {};
    selectableRows.forEach((item) => {
      newSelected[item.row_name] = true;
    });

    setSelectedRows(newSelected);
  };

  const handleSelectRow = (item) => {
    if (checkedRows[item.row_name]) return; // Không cho chọn nếu đã checked

    setSelectedRows((prev) => ({
      ...prev,
      [item.row_name]: !prev[item.row_name],
    }));
  };

  const handleMarkChecked = async () => {
    // Hàm đánh dấu các dòng đã chọn là checked
    const rows = Object.keys(selectedRows).filter(
      (rowName) => selectedRows[rowName]
    );

    if (rows.length === 0) {
      alert("Vui lòng chọn ít nhất một dòng!");
      return;
    }

    try {
      setLoading(true);

      await updateCheckedMany(rows, true);

      setCheckedRows((prev) => {
        const next = { ...prev };
        rows.forEach((rowName) => {
          next[rowName] = true;
        });
        return next;
      });

      setSelectedRows({});
      alert("Đã kiểm tra các dòng được chọn!");
    } catch (err) {
      console.error(err);
      alert("Kiểm tra thất bại!");
    } finally {
      setLoading(false);
    }
  };

  const selectableRows = data.filter((item) => !checkedRows[item.row_name]);

  const isAllSelected =
    selectableRows.length > 0 &&
    selectableRows.every((item) => selectedRows[item.row_name]);

  const filteredData = data.filter((item) => {
    const isChecked = !!checkedRows[item.row_name];

    if (checkFilter === "checked") return isChecked;
    if (checkFilter === "unchecked") return !isChecked;
    return true;
  });

  return (
    <div className="p-2 bg-gradient-to-br from-slate-50 to-slate-100 min-h-screen">
      {/* Bộ lọc */}
      <div className="bg-white rounded-3xl shadow-lg border border-slate-200 p-5 mb-6">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="text-sm font-medium text-slate-600 mb-1 flex items-center gap-2">
              <CalendarDays size={16} />
              Từ ngày
            </label>

            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="border border-slate-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-600 mb-1 flex items-center gap-2">
              <CalendarDays size={16} />
              Đến ngày
            </label>

            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="border border-slate-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-600 mb-1 block">
              Lọc
            </label>

            <select
              value={checkFilter}
              onChange={(e) => setCheckFilter(e.target.value)}
              className="border border-slate-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Tất cả</option>
              <option value="unchecked">Chưa check</option>
              <option value="checked">Đã check</option>
            </select>
          </div>

          <button
            onClick={handleMarkChecked}
            disabled={Object.values(selectedRows).filter(Boolean).length === 0}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all duration-200 shadow-md
              ${
                Object.values(selectedRows).filter(Boolean).length === 0
                  ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700 text-white hover:scale-[1.02]"
              }
            `}
          >
            <CheckCircle2 size={18} />
            Kiểm tra
          </button>

          <button
            onClick={exportToExcel}
            className="ml-auto flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-xl font-medium shadow-md hover:scale-[1.02] transition-all duration-200"
          >
            <FileSpreadsheet size={18} />
            Xuất Excel
          </button>
        </div>
      </div>

      {/* Loading/Error */}
      {loading && (
        <div className="bg-white rounded-2xl shadow p-5 text-blue-600 font-medium">
          Đang tải dữ liệu...
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-2xl p-4 mb-4">
          {error}
        </div>
      )}

      {/* Table */}
      {!loading && (
        <div className="bg-white rounded-3xl shadow-lg border border-slate-200 overflow-hidden">
          <div className="overflow-auto max-h-[75vh]">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-slate-100 z-10">
                <tr className="text-slate-700">
                  <th className="px-3 py-4 border-b text-center">
                    <input
                      type="checkbox"
                      checked={isAllSelected}
                      onChange={handleSelectAll}
                    />
                  </th>

                  <th className="px-3 py-4 border-b text-center">STT</th>
                  <th className="px-3 py-4 border-b">Mã NV</th>
                  <th className="px-3 py-4 border-b">Họ tên</th>
                  <th className="px-3 py-4 border-b">Bộ phận</th>
                  <th className="px-3 py-4 border-b">Chế độ</th>
                  <th className="px-3 py-4 border-b">Ngày duyệt</th>
                  <th className="px-3 py-4 border-b">Từ ngày</th>
                  <th className="px-3 py-4 border-b">Đến ngày</th>

                  <th className="px-3 py-4 border-b text-center">
                    <Clock3 className="mx-auto text-orange-500" size={18} />
                    <div className="mt-1">Buổi đầu</div>
                  </th>

                  <th className="px-3 py-4 border-b text-center">
                    <Clock3 className="mx-auto text-indigo-500" size={18} />
                    <div className="mt-1">Buổi cuối</div>
                  </th>

                  <th className="px-3 py-4 border-b text-center">
                    <MoonStar className="mx-auto text-slate-700" size={18} />
                    <div className="mt-1">Ca đêm</div>
                  </th>

                  <th className="px-3 py-4 border-b text-center">Kiểm tra</th>
                </tr>
              </thead>

              <tbody>
                {filteredData.length > 0 ? (
                  filteredData.map((item, i) => (
                    <tr
                      key={i}
                      className={`border-b transition-all duration-150 hover:bg-slate-50
                        ${checkedRows[item.row_name] ? "bg-green-50" : ""}
                      `}
                    >
                      <td className="px-3 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={!!selectedRows[item.row_name]}
                          disabled={!!checkedRows[item.row_name]}
                          onChange={() => handleSelectRow(item)}
                        />
                      </td>

                      <td className="px-3 py-3 text-center font-medium">
                        {i + 1}
                      </td>

                      <td className="px-3 py-3 font-semibold text-slate-700">
                        {item.ma_nv}
                      </td>
                      <td className="px-3 py-3 font-semibold text-slate-700">
                        {item.ho_ten}
                      </td>
                      <td className="px-3 py-3 font-semibold text-slate-700">
                        {item.bo_phan}
                      </td>

                      <td className="px-3 py-3">
                        <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">
                          {item.che_do}
                        </span>
                      </td>

                      <td className="px-3 py-3">{item.ngay_duyet}</td>

                      <td className="px-3 py-3">{item.tu_ngay}</td>

                      <td className="px-3 py-3">{item.den_ngay}</td>

                      <td className="px-3 py-3 text-center">
                        {item.nua_buoi_dau === 1 ? (
                          <CheckCircle2
                            className="text-green-600 mx-auto"
                            size={18}
                          />
                        ) : (
                          "-"
                        )}
                      </td>

                      <td className="px-3 py-3 text-center">
                        {item.nua_buoi_cuoi === 1 ? (
                          <CheckCircle2
                            className="text-green-600 mx-auto"
                            size={18}
                          />
                        ) : (
                          "-"
                        )}
                      </td>

                      <td className="px-3 py-3 text-center">
                        {item.ca_dem === 1 ? (
                          <MoonStar
                            className="text-indigo-600 mx-auto"
                            size={18}
                          />
                        ) : (
                          "-"
                        )}
                      </td>

                      <td className="px-3 py-3 text-center">
                        {checkedRows[item.row_name] ? (
                          <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                            <CheckCircle2 size={14} />
                            Đã KT
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-semibold">
                            <Clock3 size={14} />
                            Chờ KT
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="11"
                      className="text-center py-10 text-slate-400"
                    >
                      Không có dữ liệu
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListHCNS;
