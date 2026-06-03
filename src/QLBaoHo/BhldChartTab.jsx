import { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";

const BASE_URL =
  import.meta.env.VITE_FRAPPE_BASE_URL || "https://apps.htmp.vn:444";

const FRAPPE_TOKEN =
  import.meta.env.VITE_FRAPPE_TOKEN ||
  "1c6c1800fe02123:728304d81036733";

const EMPTY_DATA = {
  total: 0,
  issued_count: 0,
  pending_count: 0,
  pending_employees: [],
};

export default function BhldChartTab({
  month,
  onMonthChange,
  departmentOptions = [],
  departmentFilter = "",
  onDepartmentFilterChange,
}) {
  const [data, setData] = useState(EMPTY_DATA);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  const issuedCount = Number(data.issued_count || 0);
  const pendingCount = Number(data.pending_count || 0);
  const total = Number(data.total || issuedCount + pendingCount || 0);

  const issuedPercent = total ? Math.round((issuedCount / total) * 100) : 0;
  const pendingPercent = total ? Math.round((pendingCount / total) * 100) : 0;

  useEffect(() => {
    loadChartData();
  }, [month, departmentFilter]);

 async function callBhldChartApi(params = {}) {
  const url = new URL(
    `${BASE_URL}/api/method/ql_cong_viec_htmp.api.bhld.get_monthly_allocation_chart`
  );

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.append(key, value);
    }
  });

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      Authorization: `token ${FRAPPE_TOKEN}`,
      Accept: "application/json",
    },
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    let message =
      result?.exception ||
      result?.exc ||
      result?.message ||
      result?._server_messages ||
      `Lỗi API ${response.status}`;

    try {
      if (typeof result?._server_messages === "string") {
        const parsed = JSON.parse(result._server_messages);
        message = parsed
          .map((item) => {
            const obj = JSON.parse(item);
            return obj.message || item;
          })
          .join("\n");
      }
    } catch {
      // giữ message gốc
    }

    throw new Error(String(message));
  }

  return result;
}
  async function loadChartData() {
    setLoading(true);
    setNotice("");

    try {
      const result = await callBhldChartApi({
        month,
        department: departmentFilter || "",
      });

      setData(result.message || EMPTY_DATA);
    } catch (error) {
      console.error("Lỗi tải biểu đồ cấp phát:", error);
      setData(EMPTY_DATA);
      setNotice(error.message || "Lỗi tải dữ liệu biểu đồ cấp phát.");
    } finally {
      setLoading(false);
    }
  }

  function handleExportPendingEmployees() {
    const rows = data.pending_employees || [];

    if (!rows.length) {
      alert("Không có dữ liệu chưa cấp phát để xuất Excel.");
      return;
    }

    const exportRows = rows.map((row, index) => ({
      STT: index + 1,
      Tháng: month || "",
      "Mã NV": row.ma_nv || "",
      "Họ tên": row.ho_va_ten || "",
      "Bộ phận": row.bo_phan || "",
      "Chức danh": row.chuc_danh || "",
      "Lý do": row.reason || row.ly_do || "",
      "Chi tiết":
        row.missing_items ||
        row.chi_tiet_loi ||
        row.display_message ||
        "",
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportRows);

    worksheet["!cols"] = [
      { wch: 8 },
      { wch: 12 },
      { wch: 14 },
      { wch: 28 },
      { wch: 24 },
      { wch: 24 },
      { wch: 34 },
      { wch: 48 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Chua cap phat");

    const cleanDepartment = departmentFilter
      ? `-${String(departmentFilter).replace(/[\\/:*?"<>|]/g, "-")}`
      : "";

    XLSX.writeFile(
      workbook,
      `danh-sach-chua-cap-phat-${month || "bhld"}${cleanDepartment}.xlsx`
    );
  }

  const pieSlices = useMemo(() => {
    return makePieSlices([
      {
        label: "Đã cấp phát",
        value: issuedCount,
        strokeClass: "stroke-emerald-500",
      },
      {
        label: "Chưa cấp phát",
        value: pendingCount,
        strokeClass: "stroke-red-500",
      },
    ]);
  }, [issuedCount, pendingCount]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Biểu đồ cấp phát BHLĐ
            </h2>
            <p className="text-sm text-slate-500">
              Thống kê nhân viên đã cấp và chưa cấp trong tháng {month}.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <MonthPicker month={month} onMonthChange={onMonthChange} />

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">
                Bộ phận
              </label>
              <select
                value={departmentFilter || ""}
                onChange={(event) =>
                  onDepartmentFilterChange?.(event.target.value)
                }
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium outline-none focus:border-slate-700 sm:w-56"
              >
                <option value="">Tất cả bộ phận</option>
                {departmentOptions.map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={loadChartData}
              disabled={loading}
              className="h-10 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Đang tải..." : "Tải lại"}
            </button>
          </div>
        </div>

        {notice && (
          <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
            {notice}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="rounded-2xl bg-white p-5 shadow-sm xl:col-span-4">
          <div className="flex flex-col items-center justify-center">
            <PieChart
              slices={pieSlices}
              total={total}
              issuedCount={issuedCount}
              pendingCount={pendingCount}
            />

            <div className="mt-4 flex flex-wrap justify-center gap-4 text-xs text-slate-600">
              <LegendDot
                className="bg-emerald-500"
                label={`Đã cấp: ${issuedCount} (${issuedPercent}%)`}
              />
              <LegendDot
                className="bg-red-500"
                label={`Chưa cấp: ${pendingCount} (${pendingPercent}%)`}
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm xl:col-span-8">
          <div className="mb-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Danh sách chưa cấp phát
              </h3>
              <p className="text-xs text-slate-500">
                Gồm người thiếu size, chưa đủ điều kiện hoặc bị bỏ qua khi cấp phát.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
                {pendingCount} người
              </span>

              <button
                type="button"
                onClick={handleExportPendingEmployees}
                disabled={loading || !(data.pending_employees || []).length}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Xuất Excel
              </button>
            </div>
          </div>

          <PendingEmployeeTable rows={data.pending_employees || []} />
        </div>
      </div>
    </div>
  );
}

function PieChart({ slices, total, issuedCount, pendingCount }) {
  if (!total) {
    return (
      <div className="flex h-52 w-52 items-center justify-center rounded-full border border-dashed border-slate-300 text-center text-sm font-medium text-slate-500">
        Không có dữ liệu
      </div>
    );
  }

  return (
    <div className="relative h-56 w-56">
      <svg viewBox="0 0 42 42" className="h-full w-full -rotate-90">
        <circle
          cx="21"
          cy="21"
          r="15.915"
          fill="transparent"
          stroke="#e2e8f0"
          strokeWidth="5"
        />

        {slices.map((slice) => (
          <circle
            key={slice.label}
            cx="21"
            cy="21"
            r="15.915"
            fill="transparent"
            strokeWidth="5"
            strokeDasharray={`${slice.percent} ${100 - slice.percent}`}
            strokeDashoffset={slice.offset}
            className={slice.strokeClass}
          />
        ))}
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <div className="text-2xl font-black text-slate-900">{total}</div>
        <div className="text-xs font-semibold text-slate-500">nhân viên</div>

        <div className="mt-2 text-[11px] font-medium text-slate-500">
          {issuedCount} đã cấp · {pendingCount} chưa cấp
        </div>
      </div>
    </div>
  );
}

function makePieSlices(items) {
  const total = items.reduce((sum, item) => sum + Number(item.value || 0), 0);
  let offset = 25;

  return items.map((item) => {
    const percent = total ? (Number(item.value || 0) / total) * 100 : 0;

    const slice = {
      ...item,
      percent,
      offset,
    };

    offset -= percent;

    return slice;
  });
}

function LegendDot({ className, label }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span className={`h-2.5 w-2.5 rounded-full ${className}`} />
      {label}
    </span>
  );
}

function PendingEmployeeTable({ rows = [] }) {
  return (
    <div className="max-h-[590px] overflow-auto rounded-xl border border-slate-200">
      <table className="w-full min-w-[850px] border-collapse text-left text-sm">
        <thead className="sticky top-0 z-10 bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="border border-slate-200 px-3 py-2 text-center">
              STT
            </th>
            <th className="border border-slate-200 px-3 py-2">Mã NV</th>
            <th className="border border-slate-200 px-3 py-2">Họ tên</th>
            <th className="border border-slate-200 px-3 py-2">Bộ phận</th>
            <th className="border border-slate-200 px-3 py-2">Chức danh</th>
            <th className="border border-slate-200 px-3 py-2">Lý do</th>
            <th className="border border-slate-200 px-3 py-2">Chi tiết</th>
          </tr>
        </thead>

        <tbody>
          {rows.map((row, index) => (
            <tr
              key={row.name || row.ma_nv || index}
              className="bg-white hover:bg-slate-50"
            >
              <td className="border border-slate-200 px-3 py-2 text-center text-slate-500">
                {index + 1}
              </td>

              <td className="border border-slate-200 px-3 py-2 font-bold text-slate-900">
                {row.ma_nv || "-"}
              </td>

              <td className="border border-slate-200 px-3 py-2 font-semibold">
                {row.ho_va_ten || "-"}
              </td>

              <td className="border border-slate-200 px-3 py-2">
                {row.bo_phan || "-"}
              </td>

              <td className="border border-slate-200 px-3 py-2">
                {row.chuc_danh || "-"}
              </td>

              <td className="border border-slate-200 px-3 py-2">
                <span className="inline-flex rounded-md bg-red-50 px-2 py-0.5 text-xs font-bold text-red-700">
                  {row.reason || row.ly_do || "-"}
                </span>
              </td>

              <td className="border border-slate-200 px-3 py-2 text-slate-600">
                {row.missing_items ||
                  row.chi_tiet_loi ||
                  row.display_message ||
                  "-"}
              </td>
            </tr>
          ))}

          {rows.length === 0 && (
            <tr>
              <td
                colSpan="7"
                className="border border-slate-200 px-3 py-12 text-center text-slate-500"
              >
                Không có nhân viên chưa cấp phát.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function MonthPicker({ month, onMonthChange }) {
  const [year, monthNumber] = String(month || "").split("-");

  function updateMonth(nextMonthNumber) {
    onMonthChange?.(`${year || new Date().getFullYear()}-${nextMonthNumber}`);
  }

  function updateYear(nextYear) {
    const cleanYear = String(nextYear || "").slice(0, 4);

    if (cleanYear.length === 4) {
      onMonthChange?.(`${cleanYear}-${monthNumber || "01"}`);
    }
  }

  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-slate-500">
        Thời gian
      </label>

      <div className="flex gap-2">
        <select
          value={monthNumber || "01"}
          onChange={(event) => updateMonth(event.target.value)}
          className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium outline-none focus:border-slate-700"
        >
          {Array.from({ length: 12 }).map((_, index) => {
            const value = String(index + 1).padStart(2, "0");

            return (
              <option key={value} value={value}>
                T{index + 1}
              </option>
            );
          })}
        </select>

        <input
          type="number"
          value={year || new Date().getFullYear()}
          onChange={(event) => updateYear(event.target.value)}
          className="h-10 w-24 rounded-lg border border-slate-300 px-3 text-sm font-medium outline-none focus:border-slate-700"
          placeholder="Năm"
        />
      </div>
    </div>
  );
}