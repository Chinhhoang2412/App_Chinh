import BhldTable, { HistoryPanel, Panel } from "./BhldTable";
import IncidentEditor from "./IncidentEditor";

const MONTH_OPTIONS = [
  { value: "01", label: "Tháng 1" },
  { value: "02", label: "Tháng 2" },
  { value: "03", label: "Tháng 3" },
  { value: "04", label: "Tháng 4" },
  { value: "05", label: "Tháng 5" },
  { value: "06", label: "Tháng 6" },
  { value: "07", label: "Tháng 7" },
  { value: "08", label: "Tháng 8" },
  { value: "09", label: "Tháng 9" },
  { value: "10", label: "Tháng 10" },
  { value: "11", label: "Tháng 11" },
  { value: "12", label: "Tháng 12" },
];

const STATUS_OPTIONS = [
  { value: "new_employee", label: "Nhân viên mới" },
  { value: "due", label: "Đến hạn" },
  { value: "waiting_exchange", label: "Chờ đổi" },
  { value: "completed", label: "Đã cấp" },
  { value: "resigned", label: "Đã nghỉ việc" },
  { value: "overdue", label: "Quá hạn" },
  { value: "upcoming", label: "Sắp đến hạn" },
];

function splitMonthValue(month) {
  const [year, monthNumber] = String(month || "").split("-");

  return {
    year: year || String(new Date().getFullYear()),
    monthNumber:
      monthNumber || String(new Date().getMonth() + 1).padStart(2, "0"),
  };
}

export default function EmployeeList({
  title,
  subtitle,
  employees = [],
  selectedId,
  onSelect,
  search,
  onSearch,
  month,
  onMonthChange,
  page = 1,
  pageSize = 50,
  departmentOptions = [],
  departmentFilter = "",
  onDepartmentFilterChange,
  statusFilter = "",
  onStatusFilterChange,
}) {
  const startIndex = (Number(page || 1) - 1) * Number(pageSize || 50);
  const { year, monthNumber } = splitMonthValue(month);
  const statusFilterLabel = getStatusFilterLabel(statusFilter);

  function updateMonth(nextMonthNumber, nextYear = year) {
    onMonthChange?.(`${nextYear}-${nextMonthNumber}`);
  }

  function updateYear(nextYear) {
    const cleanYear = String(nextYear || "").slice(0, 4);

    if (cleanYear.length === 4) {
      onMonthChange?.(`${cleanYear}-${monthNumber}`);
    }
  }

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm">
      <div className="mb-4 space-y-3">
        <div>
          {title && <h2 className="text-lg font-semibold">{title}</h2>}
          {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
        </div>

        <div className="grid grid-cols-1 gap-3 xl:grid-cols-[1fr_220px_220px_260px] xl:items-end">
          {onSearch && (
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-600">
                Tìm kiếm
              </label>
              <input
                value={search || ""}
                onChange={(event) => onSearch(event.target.value)}
                placeholder="Tìm mã NV, tên, chức danh..."
                className="h-12 w-full rounded-xl border border-slate-300 px-4 text-base outline-none focus:border-slate-700"
              />
            </div>
          )}

          {onDepartmentFilterChange && (
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-600">
                Bộ phận
              </label>
              <select
                value={departmentFilter || ""}
                onChange={(event) =>
                  onDepartmentFilterChange(event.target.value)
                }
                className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-base font-medium outline-none focus:border-slate-700"
              >
                <option value="">Tất cả bộ phận</option>
                {departmentOptions.map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </select>
            </div>
          )}

          {onStatusFilterChange && (
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-600">
                Trạng thái
              </label>
              <select
                value={statusFilter || ""}
                onChange={(event) =>
                  onStatusFilterChange(event.target.value)
                }
                className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-base font-medium outline-none focus:border-slate-700"
              >
                <option value="">Tất cả trạng thái</option>
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {month && onMonthChange && (
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-600">
                Thời gian
              </label>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <select
                  value={monthNumber}
                  onChange={(event) => updateMonth(event.target.value)}
                  className="h-12 rounded-xl border border-slate-300 bg-white px-4 text-base font-medium outline-none focus:border-slate-700"
                >
                  {MONTH_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  value={year}
                  onChange={(event) => updateYear(event.target.value)}
                  className="h-12 w-28 rounded-xl border border-slate-300 px-4 text-base font-medium outline-none focus:border-slate-700"
                  placeholder="Năm"
                />
              </div>
            </div>
          )}
        </div>

        {(onDepartmentFilterChange || onStatusFilterChange) && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            {departmentFilter ? (
              <>
                Đang xem bộ phận{" "}
                <strong className="text-slate-900">{departmentFilter}</strong>
              </>
            ) : (
              <>Đang xem tất cả bộ phận</>
            )}

            {statusFilterLabel && (
              <>
                {" · "}
                Trạng thái{" "}
                <strong className="text-slate-900">{statusFilterLabel}</strong>
              </>
            )}

            {" · "}
            <strong className="text-slate-900">{employees.length}</strong>{" "}
            nhân viên trong danh sách cần xử lý.
          </div>
        )}
      </div>

      <div className="max-h-[640px] overflow-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-[900px] border-collapse text-left text-sm">
          <thead className="sticky top-0 z-10 bg-slate-50 text-slate-600">
            <tr>
              <th className="border border-slate-200 px-3 py-3 text-center">
                STT
              </th>
              <th className="border border-slate-200 px-3 py-3">Mã NV</th>
              <th className="border border-slate-200 px-3 py-3">Họ tên</th>
              <th className="border border-slate-200 px-3 py-3">
                Trạng thái
              </th>
              <th className="border border-slate-200 px-3 py-3">Bộ phận</th>
              <th className="border border-slate-200 px-3 py-3">Chức danh</th>
              <th className="border border-slate-200 px-3 py-3">Giới tính</th>
              <th className="border border-slate-200 px-3 py-3">Ngày vào</th>
            </tr>
          </thead>

          <tbody>
            {employees.map((employee, index) => {
              const active = selectedId === (employee.name || employee.ma_nv);

              return (
                <tr
                  key={employee.name || employee.ma_nv || index}
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelect?.(employee)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onSelect?.(employee);
                    }
                  }}
                  className={`cursor-pointer select-none ${
                    active ? "bg-yellow-100" : "bg-white hover:bg-yellow-50"
                  }`}
                >
                  <td className="border border-slate-200 px-3 py-3 text-center">
                    {startIndex + index + 1}
                  </td>

                  <td className="border border-slate-200 px-3 py-3 font-semibold">
                    {employee.ma_nv || "-"}
                  </td>

                  <td className="border border-slate-200 px-3 py-3 font-medium">
                    {employee.ho_va_ten || "-"}
                  </td>

                  <td className="whitespace-nowrap border border-slate-200 px-3 py-3">
                    <StatusBadge employee={employee} />
                  </td>

                  <td className="border border-slate-200 px-3 py-3">
                    {employee.bo_phan || "-"}
                  </td>
                  <td className="border border-slate-200 px-3 py-3">
                    {employee.chuc_danh || "-"}
                  </td>
                  <td className="border border-slate-200 px-3 py-3">
                    {employee.gioi_tinh || "-"}
                  </td>
                  <td className="border border-slate-200 px-3 py-3">
                    {employee.ngay_vao || "-"}
                  </td>
                </tr>
              );
            })}

            {employees.length === 0 && (
              <tr>
                <td
                  colSpan="8"
                  className="border border-slate-200 px-3 py-8 text-center text-slate-500"
                >
                  Không có dữ liệu.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusBadge({ employee }) {
  const text =
    employee.status_label ||
    employee.ly_do_xu_ly ||
    employee.trang_thai_xu_ly ||
    employee.trang_thai ||
    getStatusFromOldFlags(employee) ||
    "-";

  const status = employee.status || employee.trang_thai_xu_ly || "";

  let className = "bg-slate-100 text-slate-700";

  if (
    status === "waiting_exchange" ||
    text.includes("Chờ đổi") ||
    text.includes("Đã cấp tái")
  ) {
    className = "bg-purple-100 text-purple-700";
  } else if (status === "overdue" || text.includes("Quá hạn")) {
    className = "bg-red-100 text-red-700";
  } else if (status === "due" || text.includes("Đến hạn")) {
    className = "bg-orange-100 text-orange-700";
  } else if (status === "upcoming" || text.includes("Sắp")) {
    className = "bg-blue-100 text-blue-700";
  } else if (
    status === "new_employee" ||
    text.includes("NV mới") ||
    text.includes("Nhân viên mới")
  ) {
    className = "bg-green-100 text-green-700";
  } else if (
    status === "completed" ||
    status === "issued" ||
    status === "done" ||
    text.includes("Đã cấp")
  ) {
    className = "bg-emerald-100 text-emerald-700";
  } else if (
    status === "resigned" ||
    text.includes("Đã nghỉ") ||
    text.includes("Nghỉ việc")
  ) {
    className = "bg-slate-200 text-slate-700";
  }

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${className}`}
    >
      {text}
    </span>
  );
}

function getStatusFromOldFlags(employee) {
  if (employee.is_new) return "NV mới";
  if (employee.is_due) return "Đến hạn";
  if (employee.is_waiting_exchange) return "Chờ đổi";
  return "";
}

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function getEmployeeStatusText(employee) {
  return [
    employee.status,
    employee.status_label,
    employee.ly_do_xu_ly,
    employee.trang_thai_xu_ly,
    employee.trang_thai,
    getStatusFromOldFlags(employee),
  ]
    .filter(Boolean)
    .join(" ");
}

function filterEmployeesByStatus(employees = [], statusFilter = "") {
  if (!statusFilter) return employees;

  return employees.filter((employee) => {
    const rawStatus = String(
      employee.status || employee.trang_thai_xu_ly || ""
    ).trim();

    const status = normalizeText(rawStatus);
    const text = normalizeText(getEmployeeStatusText(employee));

    if (statusFilter === "new_employee") {
      return (
        rawStatus === "new_employee" ||
        text.includes("nhan vien moi") ||
        text.includes("nv moi") ||
        text.includes("moi")
      );
    }

    if (statusFilter === "due") {
      return (
        rawStatus === "due" ||
        text.includes("den han") ||
        text.includes("dinh ky")
      );
    }

    if (statusFilter === "waiting_exchange") {
      return (
        rawStatus === "waiting_exchange" ||
        text.includes("cho doi") ||
        text.includes("da cap tai")
      );
    }

    if (statusFilter === "completed") {
      return (
        rawStatus === "completed" ||
        rawStatus === "issued" ||
        rawStatus === "done" ||
        text.includes("da cap")
      );
    }

    if (statusFilter === "resigned") {
      return (
        rawStatus === "resigned" ||
        text.includes("da nghi") ||
        text.includes("nghi viec")
      );
    }

    if (statusFilter === "overdue") {
      return rawStatus === "overdue" || text.includes("qua han");
    }

    if (statusFilter === "upcoming") {
      return rawStatus === "upcoming" || text.includes("sap");
    }

    return true;
  });
}

function getStatusFilterLabel(value) {
  return STATUS_OPTIONS.find((option) => option.value === value)?.label || "";
}

export function PeriodicLayout(props) {
  const {
    dashboardEmployees,
    selectedId,
    search,
    month,
    periodicPage,
    periodicHasMore,
    listLoading,
    isBusy,
    lastBatch,
    importFileRef,
    selectedEmployee,
    selectedEmployeeKey,
    periodicItems,
    actionLoading,
    historyLoading,
    onLoadHistory,
    onImportClick,
    onImportFile,
    onBulkCreate,
    bulkCreateLabel,
    bulkCreateDisabled,
    departmentOptions = [],
    departmentFilter = "",
    onDepartmentFilterChange,
    statusFilter = "",
    onStatusFilterChange,
    onRollbackLastBatch,
    onViewSummary,
    onSelectEmployee,
    onSearch,
    onMonthChange,
    onPrevPage,
    onNextPage,
    onCreate,
    onChangeItem,
  } = props;

  const filteredDashboardEmployees = filterEmployeesByStatus(
    dashboardEmployees,
    statusFilter
  );

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="space-y-3 lg:col-span-7">
        <ImportActions
          isBusy={isBusy}
          lastBatch={lastBatch}
          importFileRef={importFileRef}
          onImportClick={onImportClick}
          onImportFile={onImportFile}
          onBulkCreate={onBulkCreate}
          bulkCreateLabel={bulkCreateLabel}
          bulkCreateDisabled={bulkCreateDisabled}
          onRollbackLastBatch={onRollbackLastBatch}
          onViewSummary={onViewSummary}
        />

        <EmployeeList
          subtitle={
            search.trim()
              ? "Đang tìm trong danh sách cần xử lý của tháng đang chọn"
              : "Chọn tháng để xem nhân viên đến hạn hoặc cần xử lý"
          }
          employees={filteredDashboardEmployees}
          selectedId={selectedId}
          onSelect={onSelectEmployee}
          search={search}
          onSearch={onSearch}
          month={month}
          onMonthChange={onMonthChange}
          page={periodicPage}
          pageSize={50}
          departmentOptions={departmentOptions}
          departmentFilter={departmentFilter}
          onDepartmentFilterChange={onDepartmentFilterChange}
          statusFilter={statusFilter}
          onStatusFilterChange={onStatusFilterChange}
        />

        <Pager
          page={periodicPage}
          hasMore={periodicHasMore}
          loading={listLoading}
          onPrev={onPrevPage}
          onNext={onNextPage}
        />
      </div>

      <div className="space-y-5 lg:col-span-5">
        <Panel
          title="BHLĐ sẽ cấp"
          subtitle={
            selectedEmployee?.ma_nv
              ? `${selectedEmployee.ma_nv} - ${selectedEmployee.ho_va_ten}${
                  selectedEmployee.status_label
                    ? ` · ${selectedEmployee.status_label}`
                    : ""
                }`
              : "Chưa chọn nhân viên"
          }
          buttonText={actionLoading ? "Đang xử lý..." : "Cấp phát"}
          onClick={onCreate}
          disabled={
            isBusy || !selectedEmployeeKey || periodicItems.length === 0
          }
        >
          {selectedEmployee?.display_message && (
            <div className="mb-3 rounded-xl bg-amber-50 px-3 py-2 text-sm font-medium text-amber-700">
              {selectedEmployee.display_message}
            </div>
          )}

          <BhldTable
            items={periodicItems}
            editableSoLuong
            editableTinhTrang
            onChangeItem={onChangeItem}
          />
        </Panel>

        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Lịch sử cấp phát
              </h3>
              <p className="text-sm text-slate-500">
                Chỉ tải khi cần xem để giảm nặng khi click nhân viên
              </p>
            </div>

            <button
              type="button"
              onClick={onLoadHistory}
              disabled={!selectedEmployeeKey || historyLoading}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {historyLoading ? "Đang tải..." : "Xem lịch sử"}
            </button>
          </div>

          <HistoryPanel items={selectedEmployee?.quan_li_bhld || []} />
        </div>
      </div>
    </div>
  );
}

export function IncidentLayout(props) {
  const {
    employeeList,
    selectedId,
    search,
    incidentPage,
    incidentHasMore,
    listLoading,
    isBusy,
    selectedEmployee,
    selectedEmployeeKey,
    actionLoading,
    incidentRows,
    onSelectEmployee,
    onSearch,
    onPrevPage,
    onNextPage,
    onCreate,
    onChangeRow,
    onAddRow,
    onRemoveRow,
  } = props;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="space-y-3 lg:col-span-7">
        <EmployeeList
          title="Danh sách nhân viên"
          subtitle="Chọn nhân viên để cấp phát phát sinh"
          employees={employeeList}
          selectedId={selectedId}
          onSelect={onSelectEmployee}
          search={search}
          onSearch={onSearch}
          page={incidentPage}
          pageSize={50}
        />

        <Pager
          page={incidentPage}
          hasMore={incidentHasMore}
          loading={listLoading}
          onPrev={onPrevPage}
          onNext={onNextPage}
        />
      </div>

      <div className="space-y-5 lg:col-span-5">
        <Panel
          title="Cấp phát phát sinh"
          subtitle={
            selectedEmployee?.ma_nv
              ? `${selectedEmployee.ma_nv} - ${selectedEmployee.ho_va_ten} · Phát sinh mới có thể xử lý thay kỳ định kỳ sắp tới`
              : "Chưa chọn nhân viên"
          }
          buttonText={actionLoading ? "Đang xử lý..." : "Cấp phát"}
          onClick={onCreate}
          disabled={isBusy || !selectedEmployeeKey}
        >
          <IncidentEditor
            rows={incidentRows || []}
            onChange={onChangeRow}
            onAdd={onAddRow}
            onRemove={onRemoveRow}
          />
        </Panel>

        <HistoryPanel items={selectedEmployee?.quan_li_bhld || []} />
      </div>
    </div>
  );
}

export function ImportActions({
  isBusy,
  lastBatch,
  importFileRef,
  onImportClick,
  onImportFile,
  onBulkCreate,
  bulkCreateLabel = "Chọn bộ phận để cấp phát",
  bulkCreateDisabled = false,
  onRollbackLastBatch,
  onViewSummary,
}) {
  return (
    <div className="space-y-3 rounded-2xl bg-white p-3 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onImportClick}
          disabled={isBusy}
          className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Import size từ Google Form
        </button>

        <button
          type="button"
          onClick={onViewSummary}
          disabled={isBusy}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Xem tổng hợp báo may
        </button>

        <button
          type="button"
          onClick={onBulkCreate}
          disabled={isBusy || bulkCreateDisabled}
          className="rounded-xl bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {bulkCreateLabel}
        </button>

        {lastBatch?.batch_id && (
          <button
            type="button"
            onClick={onRollbackLastBatch}
            disabled={isBusy || !lastBatch?.batch_id}
            className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Hoàn tác đợt vừa cấp
          </button>
        )}

        <input
          ref={importFileRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={onImportFile}
          className="hidden"
        />
      </div>

      {lastBatch?.batch_id && (
        <div className="text-sm font-medium text-slate-600">
          Đợt vừa cấp: {lastBatch.batch_id} · {lastBatch.employee_count} nhân
          viên · {lastBatch.row_count} dòng
        </div>
      )}
    </div>
  );
}

export function Header({
  tab,
  onChangeTab,
  syncingHr,
  onSyncHr,
  isHCNS = false,
}) {
  return (
    <div className="flex flex-col justify-between gap-3 bg-slate-100 px-0 py-3 md:flex-row md:items-center">
      <div>
        <h1 className="text-2xl font-bold">Quản lý cấp phát BHLĐ</h1>
      </div>

      <div className="flex flex-col gap-2 md:flex-row md:items-center">
        {isHCNS && (
          <button
            type="button"
            onClick={onSyncHr}
            disabled={syncingHr}
            className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {syncingHr ? "Đang đồng bộ HCNS..." : "Cập nhật từ HCNS"}
          </button>
        )}

        <div className="flex flex-wrap gap-1 rounded-2xl bg-white p-2 shadow-sm">
          {isHCNS && (
            <>
              <TabButton
                active={tab === "periodic"}
                onClick={() => onChangeTab("periodic")}
              >
                Cấp phát định kỳ
              </TabButton>

              <TabButton
                active={tab === "chart"}
                onClick={() => onChangeTab("chart")}
              >
                Biểu đồ
              </TabButton>
            </>
          )}

          <TabButton
            active={tab === "incident"}
            onClick={() => onChangeTab("incident")}
          >
            Cấp phát phát sinh
          </TabButton>
        </div>
      </div>
    </div>
  );
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
        active
          ? "bg-slate-900 text-white"
          : "text-slate-600 hover:bg-slate-100"
      }`}
    >
      {children}
    </button>
  );
}

export function Pager({ page, hasMore, loading, onPrev, onNext }) {
  return (
    <div className="flex items-center justify-end gap-2 rounded-2xl bg-white p-3 shadow-sm">
      <button
        type="button"
        onClick={onPrev}
        disabled={loading || page <= 1}
        className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50"
      >
        Trang trước
      </button>

      <span className="text-sm font-medium text-slate-600">Trang {page}</span>

      <button
        type="button"
        onClick={onNext}
        disabled={loading || !hasMore}
        className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50"
      >
        Trang sau
      </button>
    </div>
  );
}