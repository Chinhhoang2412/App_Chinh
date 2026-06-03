import { useEffect, useRef, useState } from "react";
import * as XLSX from "xlsx";
import { Header, PeriodicLayout, IncidentLayout } from "./EmployeeList";
import MonthlySummaryModal from "./MonthlySummaryModal";
import UserGuideModal from "./UserGuideModal";
import BhldChartTab from "./BhldChartTab";

const BASE_URL = import.meta.env.VITE_FRAPPE_BASE_URL || "https://apps.htmp.vn:444";
const FRAPPE_TOKEN = import.meta.env.VITE_FRAPPE_TOKEN || "1c6c1800fe02123:728304d81036733"; 
const PAGE_SIZE = 50;
const CACHE_TTL_MS = 2 * 60 * 1000;
const NO_NEED_STATUS = "Không có nhu cầu";
const MAX_IMPORT_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
const MAX_IMPORT_ROWS = 5000;

const emptyEmployee = {
  name: "",
  ma_nv: "",
  ho_va_ten: "",
  bo_phan: "",
  chuc_danh: "",
  gioi_tinh: "",
  ngay_vao: "",
  ngay_het_thu_viec: "",
  trang_thai: "",
  sdt: "",
  co_hang_cho_doi: 0,
  quan_li_bhld: [],
};

const emptyIncidentRow = {
  hang_muc: "",
  chi_tiet: "",
  so_luong: 1,
  tinh_trang: "Tái sử dụng",
  ghi_chu: "",
};

export default function BhldMain() {
  const [tab, setTab] = useState("periodic");
  const [month, setMonth] = useState(getCurrentMonth());
  const [dashboardEmployees, setDashboardEmployees] = useState([]);
  const [employeeList, setEmployeeList] = useState([]);
  const [periodicPage, setPeriodicPage] = useState(1);
  const [incidentPage, setIncidentPage] = useState(1);
  const [periodicHasMore, setPeriodicHasMore] = useState(false);
  const [incidentHasMore, setIncidentHasMore] = useState(false);
  const [periodicLoadedKey, setPeriodicLoadedKey] = useState("");
  const [incidentLoadedKey, setIncidentLoadedKey] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState(emptyEmployee);
  const [periodicItems, setPeriodicItems] = useState([]);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [listLoading, setListLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
const [historyLoading, setHistoryLoading] = useState(false);
const [actionLoading, setActionLoading] = useState(false);
  const [syncingHr, setSyncingHr] = useState(false);
  const [incidentRows, setIncidentRows] = useState([{ ...emptyIncidentRow }]);
  const [lastBatch, setLastBatch] = useState(null);
  const [canAccessBhld, setCanAccessBhld] = useState(null);

  // States quản lý Modal 
  const [summaryData, setSummaryData] = useState([]);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryModalOpen, setSummaryModalOpen] = useState(false);
  
  const [skippedEmployees, setSkippedEmployees] = useState([]);
  const [skippedModalOpen, setSkippedModalOpen] = useState(false);
  const [importIssues, setImportIssues] = useState([]);
  const [importIssuesModalOpen, setImportIssuesModalOpen] = useState(false);
  const [guideModalOpen, setGuideModalOpen] = useState(false);
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [periodicStatusFilter, setPeriodicStatusFilter] = useState("");
  const [departmentPreview, setDepartmentPreview] = useState(null);
  const [departmentPreviewOpen, setDepartmentPreviewOpen] = useState(false);

  const importFileRef = useRef(null);
const periodicRequestRef = useRef(0);
const incidentRequestRef = useRef(0);
const employeeRequestRef = useRef(0);

const employeeDetailCacheRef = useRef({});
const employeeIssueItemsCacheRef = useRef({});
const employeeDetailPendingRef = useRef({});
const employeeIssueItemsPendingRef = useRef({});

const dashboardPageCacheRef = useRef({});
const dashboardCacheVersionRef = useRef(0);
const periodicAutoSelectRef = useRef(true);
const incidentAutoSelectRef = useRef(true);
const debouncedSearch = useDebounce(search, 400);

  const selectedEmployeeKey = getEmployeeKey(selectedEmployee);
  const isBusy = listLoading || detailLoading || actionLoading || syncingHr;
  const scrollToTop = () => {
  setTimeout(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, 100);
};

useEffect(() => {
  if (!notice) return;
  scrollToTop();
}, [notice]);
useEffect(() => {
  const stored = localStorage.getItem("employee");

  if (!stored) {
    setCanAccessBhld(false);
    return;
  }

  try {
    const parsed = JSON.parse(stored);

    const boPhan = parsed.bo_phan?.toLowerCase() || "";
    const phongBan = parsed.phong_ban?.toLowerCase() || "";

    const isHcnsUser =
      boPhan === "hcns" || phongBan.includes("hành chính nhân sự");

    const isItUser =
      boPhan === "it" ||
      boPhan.includes("công nghệ thông tin") ||
      phongBan === "it" ||
      phongBan.includes("công nghệ thông tin");

    setCanAccessBhld(isHcnsUser || isItUser);
  } catch (error) {
    console.error("Không đọc được employee:", error);
    setCanAccessBhld(false);
  }
}, []);
  useEffect(() => {
  if (tab !== "periodic") return;

  const keyword = debouncedSearch.trim();
  const key = `${month}|${periodicPage}|${keyword}|${periodicStatusFilter}`;

  if (periodicLoadedKey !== key) {
    loadPeriodicList(
      month,
      periodicPage,
      keyword,
      key,
      false,
      periodicStatusFilter
    );
  }
}, [
  tab,
  month,
  periodicPage,
  debouncedSearch,
  periodicStatusFilter,
  periodicLoadedKey,
]);

useEffect(() => {
  if (tab !== "incident") return;
  const keyword = debouncedSearch.trim();
  const key = `${incidentPage}|${keyword}`;
  if (incidentLoadedKey !== key) loadIncidentEmployeeList(incidentPage, keyword, key);
}, [tab, incidentPage, debouncedSearch, incidentLoadedKey]);

useEffect(() => {
  if (tab !== "periodic") return;
  loadLatestBatch();
}, [tab, month]);

useEffect(() => {
  if (tab !== "periodic" && tab !== "chart") return;
  loadBhldDepartments();
}, [tab]);
  async function loadPeriodicList(
    selectedMonth,
    page = 1,
    keyword = "",
    loadedKey = "",
    forceRefresh = false,
    statusFilter = periodicStatusFilter
  ) {
    const requestId = nextRequestId(periodicRequestRef);
    const cacheKey = makeDashboardCacheKey(selectedMonth, page, keyword, statusFilter);
    if (!forceRefresh) {
      const cached = getDashboardCachePage(cacheKey);
      if (cached) {
        const employees = cached.employees || [];
        setNotice("");
        setDashboardEmployees(employees);
        setPeriodicHasMore(Boolean(cached.has_more));
        if (loadedKey) setPeriodicLoadedKey(loadedKey);

        if (!employees.length) {
          clearSelectedEmployee();
          return;
        }
        handleListAfterLoad(employees, keyword, "periodic", false);
        return;
      }
    }

    setListLoading(true);
    setNotice("");

    try {
      const result = await callMethod("ql_cong_viec_htmp.api.bhld.get_periodic_dashboard", {
        month: selectedMonth,
        page,
        page_size: PAGE_SIZE,
        search: keyword || "",
        status_filter: statusFilter || "",
        force_refresh: forceRefresh ? 1 : 0,
      });

      if (periodicRequestRef.current !== requestId) return;

      const data = result.message || {};
      const employees = data.employees || [];
      const cacheData = {
        employees,
        has_more: Boolean(data.has_more),
        total_count: data.total_count ?? null,
      };

      setDashboardCachePage(cacheKey, cacheData);
      setDashboardEmployees(employees);
      setPeriodicHasMore(Boolean(data.has_more));
      if (loadedKey) setPeriodicLoadedKey(loadedKey);

      if (!employees.length) {
        clearSelectedEmployee();
        if (keyword) {
          setNotice(`Không tìm thấy nhân viên cần xử lý khớp "${keyword}" trong tháng ${selectedMonth}.`);
        }
        return;
      }

      const shouldAutoSelect = periodicAutoSelectRef.current;
      periodicAutoSelectRef.current = true;
      handleListAfterLoad(employees, keyword, "periodic", shouldAutoSelect);

      if (data.has_more) {
        prefetchNextPeriodicPage({ selectedMonth, page, keyword, statusFilter });
      }
    } catch (error) {
      if (periodicRequestRef.current === requestId) {
        setNotice(error.message || "Lỗi tải danh sách định kỳ");
      }
    } finally {
      if (periodicRequestRef.current === requestId) {
        setListLoading(false);
      }
    }
  }

  async function loadIncidentEmployeeList(page = 1, keyword = "", loadedKey = "") {
    const requestId = nextRequestId(incidentRequestRef);
    setListLoading(true);
    setNotice("");

    try {
      const result = await callMethod("ql_cong_viec_htmp.api.bhld.get_incident_employee_list", {
        page,
        page_size: PAGE_SIZE,
        search: keyword || "",
      });

      if (incidentRequestRef.current !== requestId) return;

      const data = result.message || {};
      const employees = data.employees || [];
      const shouldAutoSelect = incidentAutoSelectRef.current;
      incidentAutoSelectRef.current = true;

      setEmployeeList(employees);
      setIncidentHasMore(Boolean(data.has_more));
      if (loadedKey) setIncidentLoadedKey(loadedKey);
      handleListAfterLoad(employees, keyword, "incident", shouldAutoSelect);
    } catch (error) {
      if (incidentRequestRef.current === requestId) setNotice(error.message || "Lỗi tải danh sách phát sinh");
    } finally {
      if (incidentRequestRef.current === requestId) setListLoading(false);
    }
  }

  function handleListAfterLoad(employees, keyword, currentTab, autoSelect = true) {
    if (!employees.length) return clearSelectedEmployee();

    const selectedStillInPage =
      selectedEmployeeKey && employees.some((employee) => getEmployeeKey(employee) === selectedEmployeeKey);

    if (selectedStillInPage) return;
    if (!autoSelect) return clearSelectedEmployee();

    if (!String(keyword || "").trim() || employees.length === 1) {
      selectEmployee(employees[0], currentTab);
    } else {
      clearSelectedEmployee();
    }
  }

function handleSearchChange(value) {
  setSearch(value);
  clearSelectedEmployee();

  if (tab === "periodic") {
    setPeriodicPage(1);
    setPeriodicLoadedKey("");
  } else {
    setIncidentPage(1);
    setIncidentLoadedKey("");
  }

  scrollToTop();
}

  function updateIncidentRow(index, field, value) {
    setIncidentRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  }

  function addIncidentRow() {
    setIncidentRows((prev) => [...prev, { ...emptyIncidentRow }]);
  }

  function removeIncidentRow(index) {
    setIncidentRows((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  }

  async function handleImportFile(event) {
    const file = event.target.files?.[0];
if (!file) return;

if (file.size > MAX_IMPORT_FILE_SIZE_BYTES) {
  event.target.value = "";
  return setNotice("File quá lớn. Vui lòng dùng file Excel dưới 2MB để tránh treo trình duyệt.");
}

    const reader = new FileReader();
    reader.onload = async (e) => {
      setActionLoading(true);
      setNotice("Đang cập nhật size và loại BHLĐ của nhân viên vào hệ thống...");

      try {
        const workbook = XLSX.read(new Uint8Array(e.target.result), { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const excelRows = XLSX.utils.sheet_to_json(sheet, { defval: "" });

if (excelRows.length > MAX_IMPORT_ROWS) {
  return setNotice(`File có ${excelRows.length} dòng, vượt giới hạn ${MAX_IMPORT_ROWS} dòng/lần import.`);
}

const { validRows, errors, missingSizeCount } = parseEmployeeSizeRows(excelRows);

if (!validRows.length) {
  const issues = normalizeImportIssues({ frontendErrors: errors });
  setImportIssues(issues);
  setImportIssuesModalOpen(issues.length > 0);

  if (missingSizeCount > 0) {
    return setNotice(`Có ${missingSizeCount} dòng bị chặn do thiếu size.`);
  }

  if (errors.length > 0) {
    return setNotice(`Có ${errors.length} dòng lỗi trong file import.`);
  }

  return setNotice("Không đọc được Mã NV hoặc file trống.");
}

const importResult = await callMethod(
  "ql_cong_viec_htmp.api.bhld.import_employee_sizes",
  {},
  "POST",
  {
    rows: validRows,
    request_id: makeClientRequestId("import-size"),
  }
);

const importData = importResult.message || {};

if (importData.errors?.length) {
  const issues = normalizeImportIssues({ backendErrors: importData.errors || [] });
  setImportIssues(issues);
  setImportIssuesModalOpen(true);

  return setNotice(
    `Cập nhật lỗi từ hệ thống: ${issues[0]?.message || "Có lỗi khi import"}`
  );
}

let successMsg = `✅ Đã cập nhật size cho ${importData.updated || 0} nhân viên.`;

if (missingSizeCount > 0) {
  successMsg += ` ${missingSizeCount} NV chưa điền size.`;
}

const backendWarnings = importData.warnings || [];

if (backendWarnings.length > 0 || errors.length > 0) {
  const issues = normalizeImportIssues({
    frontendErrors: errors,
    backendWarnings,
  });
  setImportIssues(issues);
  setImportIssuesModalOpen(issues.length > 0);
}

const ignoredSizeCount = backendWarnings.reduce((total, warning) => {
  return total + (Array.isArray(warning.ignored_fields) ? warning.ignored_fields.length : 0);
}, 0);

const hardShoeWarningCount = backendWarnings.filter((warning) =>
  String(warning.message || "").includes("Giày cứng bắt buộc")
).length;

const noValidSizeCount = backendWarnings.filter((warning) =>
  String(warning.message || "").includes("Không có size hợp lệ")
).length;

const ignoredRuleWarningCount = backendWarnings.filter((warning) =>
  Array.isArray(warning.ignored_fields) && warning.ignored_fields.length > 0
).length;

const otherWarningCount =
  backendWarnings.length -
  ignoredRuleWarningCount -
  hardShoeWarningCount -
  noValidSizeCount;

if (ignoredSizeCount > 0) {
  successMsg += ` ${ignoredSizeCount} ô size không áp dụng theo quy định.`;
}

if (hardShoeWarningCount > 0) {
  successMsg += ` ${hardShoeWarningCount} dòng thiếu size hoặc loại giày cứng.`;
}

if (noValidSizeCount > 0) {
  successMsg += ` ${noValidSizeCount} dòng không có size hợp lệ để cập nhật.`;
}

if (otherWarningCount > 0) {
  successMsg += ` ${otherWarningCount} cảnh báo khác.`;
}

clearDashboardCacheByMonth(month);
setPeriodicLoadedKey("");
await reloadCurrentTab(true);

setNotice(successMsg);
      } catch (error) {
        setNotice(error.message || "Lỗi import size nhân viên");
      } finally {
        setActionLoading(false);
        event.target.value = "";
      }
    };

    reader.onerror = () => {
      setNotice("Lỗi đọc file từ máy tính.");
      setActionLoading(false);
    };

    reader.readAsArrayBuffer(file);
  }
  async function loadLatestBatch() {
  try {
    const result = await callMethod(
      "ql_cong_viec_htmp.api.bhld.get_latest_periodic_issue_batch",
      { month }
    );

    const data = result.message || {};

    setLastBatch(
      data.batch_id
        ? {
            batch_id: data.batch_id,
            employee_count: data.employee_count || 0,
            row_count: data.row_count || 0,
          }
        : null
    );
  } catch (error) {
    console.warn("Không tải được đợt cấp phát gần nhất", error);
  }
}
async function loadBhldDepartments() {
  try {
    const result = await callMethod("ql_cong_viec_htmp.api.bhld.get_bhld_departments");
    setDepartmentOptions(result.message?.departments || []);
  } catch (error) {
    console.warn("Không tải được danh sách bộ phận", error);
  }
}

function handleDepartmentFilterChange(value) {
  setDepartmentFilter(value);
  setDepartmentPreview(null);
  setDepartmentPreviewOpen(false);
  clearSelectedEmployee();
  setPeriodicPage(1);
  setPeriodicLoadedKey("");

  // Tạm dùng search hiện có để lọc danh sách theo bộ phận, không cần sửa API dashboard.
  setSearch(value || "");
  scrollToTop();
}

function handlePeriodicStatusFilterChange(value) {
  setPeriodicStatusFilter(value);
  clearSelectedEmployee();
  setPeriodicPage(1);
  setPeriodicLoadedKey("");
  scrollToTop();
}

async function handlePreviewDepartmentBulkCreate() {
  if (!departmentFilter) {
    return setNotice("Vui lòng chọn bộ phận trước khi cấp phát theo bộ phận.");
  }

  setActionLoading(true);
  setNotice("");

  try {
    const result = await callMethod(
      "ql_cong_viec_htmp.api.bhld.preview_periodic_issues_by_department",
      {
        month,
        department: departmentFilter,
      }
    );

    setDepartmentPreview(result.message || {});
    setDepartmentPreviewOpen(true);
  } catch (error) {
    setNotice(error.message || "Lỗi xem trước cấp phát theo bộ phận");
  } finally {
    setActionLoading(false);
  }
}

async function handleConfirmDepartmentBulkCreate() {
  if (!departmentFilter) {
    return setNotice("Vui lòng chọn bộ phận trước khi cấp phát.");
  }

  setActionLoading(true);
  setNotice(`Đang cấp phát BHLĐ cho bộ phận ${departmentFilter}...`);

  try {
    const result = await callMethod(
      "ql_cong_viec_htmp.api.bhld.bulk_create_periodic_issues_by_department",
      {},
      "POST",
      {
        month,
        department: departmentFilter,
        request_id: makeClientRequestId(`bulk-department-${departmentFilter}`),
      }
    );

    const data = result.message || {};
    const errors = data.errors || [];
    const successCount = data.employee_count || 0;

    setDepartmentPreviewOpen(false);
    setDepartmentPreview(null);

    clearEmployeeDataCache();
    clearDashboardCacheByMonth(month);
    setPeriodicLoadedKey("");

    if (errors.length) {
      setSkippedEmployees(errors);
      setSkippedModalOpen(true);
      setNotice(
        `Cấp phát bộ phận ${departmentFilter} hoàn thành một phần: thành công ${successCount} nhân viên, có ${errors.length} nhân viên bị bỏ qua.`
      );
    } else {
      setNotice(
        `✅ Đã cấp phát bộ phận ${departmentFilter}: ${successCount} nhân viên, ${data.row_count || 0} món.`
      );
    }

    if (successCount > 0 && data.batch_id) {
      setLastBatch({
        batch_id: data.batch_id,
        employee_count: successCount,
        row_count: data.row_count || 0,
      });
    }

    await reloadCurrentTab(true);
    await loadLatestBatch();
  } catch (error) {
    setNotice(error.message || "Lỗi cấp phát theo bộ phận");
  } finally {
    setActionLoading(false);
  }
}

  async function handleViewSummary() {
    setSummaryLoading(true);
    setNotice("");
    try {
      const result = await callMethod("ql_cong_viec_htmp.api.bhld.get_monthly_issue_summary", { month });
      setSummaryData(result.message?.summary || []);
      setSummaryModalOpen(true);
    } catch (error) {
      setNotice(error.message || "Lỗi lấy dữ liệu tổng hợp BHLĐ");
    } finally {
      setSummaryLoading(false);
    }
  }

  async function handleRollbackLastBatch() {
  if (!lastBatch?.batch_id) {
    return setNotice("Chưa có mã đợt cấp phát để hoàn tác.");
  }

  const ok = window.confirm(
    `Hoàn tác đợt cấp phát ${lastBatch.batch_id}? Thao tác này sẽ xóa các dòng lịch sử thuộc đúng mã đợt này.`
  );

  if (!ok) return;

  setActionLoading(true);
  setNotice("Đang hoàn tác đợt cấp phát...");

  try {
    const result = await callMethod(
      "ql_cong_viec_htmp.api.bhld.rollback_periodic_issue_batch",
      {},
      "POST",
      {
        batch_id: lastBatch.batch_id,
      }
    );

    const data = result.message || {};
    const affectedEmployees = data.affected_employees || [];

    setNotice(
      `${data.message || "Đã hoàn tác đợt cấp phát"}: Đã xóa phiếu của ${
        data.employee_count || 0
      } nhân viên.`
    );
setLastBatch(null);
clearEmployeeDataCache();
clearDashboardCacheByMonth(month);

if (affectedEmployees.length) {
  await refreshPeriodicRowsByEmployees(affectedEmployees);
} else {
  setPeriodicLoadedKey("");
  await reloadCurrentTab(true);
}

await loadLatestBatch();
  } catch (error) {
    setNotice(error.message || "Lỗi hoàn tác đợt cấp phát");
  } finally {
    setActionLoading(false);
  }
}
function shouldShowPeriodicDashboardRow(row) {
  if (!row) return false;

  const itemCount = Number(row.so_mon_can_cap || 0);
  const label = String(row.status_label || row.ly_do_xu_ly || "");

  if (itemCount > 0) return true;
  // CHÚ Ý DÒNG NÀY: Cho phép "Đã cấp" và "Đã nghỉ việc" được phép hiển thị dù có 0 món đồ
  if (label === "Đã cấp" || label === "Đã nghỉ việc") return true;

  return false;
}
async function refreshPeriodicRowsByEmployees(employeeKeys = []) {
  const uniqueKeys = Array.from(
    new Set((employeeKeys || []).map((key) => String(key || "").trim()).filter(Boolean))
  );

  if (!uniqueKeys.length) return;

  const result = await callMethod(
    "ql_cong_viec_htmp.api.bhld.get_employee_statuses",
    {},
    "POST",
    {
      employee_names: uniqueKeys,
      month,
    }
  );

  const rows = result.message?.employees || [];
  const rowMap = new Map(rows.map((row) => [getEmployeeKey(row), row]));

  setDashboardEmployees((prev) => {
    const existingKeys = new Set(prev.map((row) => getEmployeeKey(row)));

    const updatedRows = prev
      .map((row) => {
        const key = getEmployeeKey(row);
        const updated = rowMap.get(key);
        return updated ? { ...row, ...updated } : row;
      })
      .filter(shouldShowPeriodicDashboardRow);

    const newRows = rows.filter((row) => {
      const key = getEmployeeKey(row);
      return key && !existingKeys.has(key) && shouldShowPeriodicDashboardRow(row);
    });

    return [...newRows, ...updatedRows];
  });

  if (selectedEmployeeKey && rowMap.has(selectedEmployeeKey)) {
    const updatedSelected = rowMap.get(selectedEmployeeKey);

    setSelectedEmployee((prev) => ({
      ...prev,
      ...updatedSelected,
      quan_li_bhld: prev.quan_li_bhld || [],
    }));

    setPeriodicItems(updatedSelected.items || []);
  }
}
  async function selectEmployee(employee, currentTab = tab) {
  const employeeKey = getEmployeeKey(employee);

  if (!employeeKey) {
    return setNotice("Nhân viên không có name hoặc mã nhân viên để gọi API");
  }

  if (
    employeeKey &&
    selectedId === employeeKey &&
    selectedEmployeeKey === employeeKey &&
    !detailLoading
  ) {
    return;
  }

  const requestId = nextRequestId(employeeRequestRef);

  setSelectedId(employeeKey);
  setNotice("");

  // Hiển thị ngay thông tin có sẵn từ danh sách, chưa gọi API nặng
  setSelectedEmployee((prev) => ({
    ...emptyEmployee,
    ...employee,
    name: employeeKey,
    quan_li_bhld:
      getEmployeeKey(prev) === employeeKey ? prev.quan_li_bhld || [] : [],
  }));

  // TAB PHÁT SINH: vẫn lấy detail vì cần lịch sử phát sinh
  if (currentTab === "incident") {
    setDetailLoading(true);

    try {
      const detail = await fetchEmployeeDetail(employeeKey, currentTab);

      if (employeeRequestRef.current !== requestId) return;

      setSelectedEmployee({
        ...emptyEmployee,
        ...employee,
        ...detail,
        name: employeeKey,
      });

      setPeriodicItems([]);
    } catch (error) {
      if (employeeRequestRef.current !== requestId) return;

      setNotice(error.message || "Lỗi tải thông tin nhân viên");
      setSelectedEmployee({
        ...emptyEmployee,
        ...employee,
        name: employeeKey,
        quan_li_bhld: [],
      });
      setPeriodicItems([]);
    } finally {
      if (employeeRequestRef.current === requestId) {
        setDetailLoading(false);
      }
    }

    return;
  }

  // TAB ĐỊNH KỲ: chỉ gọi API lấy món cần cấp, không gọi get_employee_detail nữa
  setDetailLoading(true);

  try {
    const issueData = await fetchEmployeeIssueItems(employeeKey, month);

    if (employeeRequestRef.current !== requestId) return;

    const issueItems = issueData.items || [];

    const mergedDetail = mergeEmployeeDetail(
      {
        ...emptyEmployee,
        ...employee,
        name: employeeKey,
        quan_li_bhld: [],
      },
      employee,
      issueData
    );

    setSelectedEmployee(mergedDetail);
    setPeriodicItems(issueItems);

    updateSelectedDashboardRow(employeeKey, mergedDetail);

    if (!issueItems.length && !["Đã cấp", "Đã nghỉ việc"].includes(mergedDetail.status_label)) {
      setNotice(
        mergedDetail.display_message ||
          "Nhân viên này chưa đến hạn cấp phát trong tháng đang chọn."
      );

      setDashboardEmployees((prev) =>
        prev.filter((row) => getEmployeeKey(row) !== employeeKey)
      );
    }
  } catch (error) {
    if (employeeRequestRef.current !== requestId) return;

    setNotice(error.message || "Lỗi tải BHLĐ cần cấp");
    setSelectedEmployee({
      ...emptyEmployee,
      ...employee,
      name: employeeKey,
      quan_li_bhld: [],
    });
    setPeriodicItems([]);
  } finally {
    if (employeeRequestRef.current === requestId) {
      setDetailLoading(false);
    }
  }
}

  function updateSelectedDashboardRow(employeeKey, detail) {
    setDashboardEmployees((prev) =>
      prev.map((row) =>
        getEmployeeKey(row) === employeeKey
          ? {
              ...row,
              status: detail.status,
              status_label: detail.status_label,
              ly_do_xu_ly: detail.ly_do_xu_ly,
              display_message: detail.display_message,
            }
          : row
      )
    );
  }
function makeEmployeeDetailCacheKey(employeeKey, currentTab) {
  return `${currentTab}|${employeeKey}`;
}

function makeEmployeeIssueItemsCacheKey(employeeKey, selectedMonth) {
  return `${selectedMonth}|${employeeKey}`;
}

function getCachedEmployeeData(ref, key) {
  const cached = ref.current[key];

  if (!cached) return null;

  if (Date.now() - cached.createdAt > CACHE_TTL_MS) {
    delete ref.current[key];
    return null;
  }

  return cached.data;
}

function setCachedEmployeeData(ref, key, data) {
  ref.current[key] = {
    data,
    createdAt: Date.now(),
  };
}

function clearEmployeeDataCache(employeeKey = "") {
  if (!employeeKey) {
    employeeDetailCacheRef.current = {};
    employeeIssueItemsCacheRef.current = {};
    employeeDetailPendingRef.current = {};
    employeeIssueItemsPendingRef.current = {};
    return;
  }

  Object.keys(employeeDetailCacheRef.current).forEach((key) => {
    if (key.endsWith(`|${employeeKey}`)) {
      delete employeeDetailCacheRef.current[key];
    }
  });

  Object.keys(employeeIssueItemsCacheRef.current).forEach((key) => {
    if (key.endsWith(`|${employeeKey}`)) {
      delete employeeIssueItemsCacheRef.current[key];
    }
  });

  Object.keys(employeeDetailPendingRef.current).forEach((key) => {
    if (key.endsWith(`|${employeeKey}`)) {
      delete employeeDetailPendingRef.current[key];
    }
  });

  Object.keys(employeeIssueItemsPendingRef.current).forEach((key) => {
    if (key.endsWith(`|${employeeKey}`)) {
      delete employeeIssueItemsPendingRef.current[key];
    }
  });
}
  async function fetchEmployeeDetail(name, currentTab = tab, forceRefresh = false) {
  const cacheKey = makeEmployeeDetailCacheKey(name, currentTab);

  if (!forceRefresh) {
    const cached = getCachedEmployeeData(employeeDetailCacheRef, cacheKey);
    if (cached) return cached;

    if (employeeDetailPendingRef.current[cacheKey]) {
      return employeeDetailPendingRef.current[cacheKey];
    }
  }

  const requestPromise = (async () => {
    const isIncident = currentTab === "incident";

    const result = await callMethod(
      isIncident
        ? "ql_cong_viec_htmp.api.bhld.get_incident_employee_detail"
        : "ql_cong_viec_htmp.api.bhld.get_employee_detail",
      isIncident ? { employee: name, page: 1, page_size: 20 } : { employee: name }
    );

    const data = result.message || {};

    const detail = {
      ...emptyEmployee,
      ...(data.employee || {}),
      // Bổ sung lấy data.employee.quan_li_bhld nếu data.history bị rỗng
      quan_li_bhld: data.history || (data.employee && data.employee.quan_li_bhld) || [],
      ...(isIncident ? { incident_doc: data.incident_doc || "" } : {}),
    };

    setCachedEmployeeData(employeeDetailCacheRef, cacheKey, detail);

    return detail;
  })();

  employeeDetailPendingRef.current[cacheKey] = requestPromise;

  try {
    return await requestPromise;
  } finally {
    delete employeeDetailPendingRef.current[cacheKey];
  }
}

  async function fetchEmployeeIssueItems(employeeName, selectedMonth, forceRefresh = false) {
  const cacheKey = makeEmployeeIssueItemsCacheKey(employeeName, selectedMonth);

  if (!forceRefresh) {
    const cached = getCachedEmployeeData(employeeIssueItemsCacheRef, cacheKey);
    if (cached) return cached;

    if (employeeIssueItemsPendingRef.current[cacheKey]) {
      return employeeIssueItemsPendingRef.current[cacheKey];
    }
  }

  const requestPromise = (async () => {
    const result = await callMethod("ql_cong_viec_htmp.api.bhld.get_employee_issue_items", {
      employee: employeeName,
      month: selectedMonth,
    });

    const data = result.message || {};

    const issueData = {
      ...data,
      items: (data.items || []).map((item) => ({
        ...item,
        original_chi_tiet: item.original_chi_tiet ?? item.chi_tiet ?? "",
        tinh_trang_cap: item.tinh_trang_cap || item.tinh_trang || "Mới",
      })),
    };

    setCachedEmployeeData(employeeIssueItemsCacheRef, cacheKey, issueData);

    return issueData;
  })();

  employeeIssueItemsPendingRef.current[cacheKey] = requestPromise;

  try {
    return await requestPromise;
  } finally {
    delete employeeIssueItemsPendingRef.current[cacheKey];
  }
}

  function updatePeriodicItem(index, field, value) {
    setPeriodicItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        const next = { ...item, [field]: value };
        if (field === "tinh_trang_cap" || field === "tinh_trang") {
          if (value === NO_NEED_STATUS) {
            next.tinh_trang_cap = NO_NEED_STATUS;
            next.so_luong = 0;
            next.ghi_chu = next.ghi_chu || "Không có nhu cầu cấp phát";
          } else if (Number(next.so_luong) === 0) {
            next.so_luong = 1;
          }
        }
        return next;
      })
    );
  }

  async function handleCreatePeriodic() {
  if (!selectedEmployeeKey) return setNotice("Chưa chọn nhân viên");
  if (!periodicItems.length) return setNotice("Không có BHLĐ cần cấp");

  const rows = periodicItems.map(makePeriodicPayloadRow);
  const employeeKeyBeforeSave = selectedEmployeeKey;

  setActionLoading(true);
  setNotice("");

  try {
    const result = await callMethod(
      "ql_cong_viec_htmp.api.bhld.create_periodic_issue",
      {},
      "POST",
      {
        employee: employeeKeyBeforeSave,
        month,
        rows,
        request_id: makeClientRequestId("periodic-issue"),
      }
    );

    const data = result.message || {};
    const employeeStatus = data.employee_status || {};

    setNotice(data.message || "Đã cấp phát định kỳ thành công");
    setPeriodicItems(employeeStatus.items || []);

    setDashboardEmployees((prev) =>
      prev.map((employee) =>
        getEmployeeKey(employee) === employeeKeyBeforeSave
          ? {
              ...employee,
              status: employeeStatus.status || "done",
              status_label: employeeStatus.status_label || "Đã cấp",
              ly_do_xu_ly: (employeeStatus.reasons || ["Đã cấp"]).join(", "),
              display_message:
                employeeStatus.display_message || "Đã cấp phát trong tháng này.",
              so_mon_can_cap: (employeeStatus.items || []).length,
            }
          : employee
      )
    );

    clearEmployeeDataCache(employeeKeyBeforeSave);
    clearDashboardCacheByMonth(month);
  } catch (error) {
    setNotice(error.message || "Lỗi cấp phát định kỳ");
  } finally {
    setActionLoading(false);
  }
}
async function handleCreateIncident() {
  if (!selectedEmployeeKey) {
    setNotice("Chưa chọn nhân viên");
    scrollToTop();
    return;
  }

  const rows = incidentRows
    .filter((row) => String(row.hang_muc || "").trim())
    .map((row) => ({
      hang_muc: String(row.hang_muc || "").trim(),
      chi_tiet: row.chi_tiet || "",
      so_luong: Number(row.so_luong) || 1,
      tinh_trang: row.tinh_trang || "Tái sử dụng",
      ghi_chu: row.ghi_chu || "",
    }));

  if (!rows.length) {
    setNotice("Chưa có dòng cấp phát phát sinh");
    scrollToTop();
    return;
  }

  setActionLoading(true);
  setNotice("");

  try {
    await callMethod(
      "ql_cong_viec_htmp.api.bhld.create_incident_issue",
      {},
      "POST",
      { employee: selectedEmployeeKey, rows }
    );

    clearEmployeeDataCache(selectedEmployeeKey);
    setNotice("Đã cấp phát phát sinh thành công");
    scrollToTop();

    setIncidentRows([{ ...emptyIncidentRow }]);
    clearDashboardCacheByMonth(month);
    await refreshSelectedEmployee();
  } catch (error) {
    setNotice(error.message || "Lỗi cấp phát phát sinh");
    scrollToTop();
  } finally {
    setActionLoading(false);
  }
}

  async function refreshSelectedEmployee() {
    if (!selectedEmployeeKey) return;
    const detail = await fetchEmployeeDetail(selectedEmployeeKey, tab);
    setSelectedEmployee((prev) => ({
      ...detail,
      status: detail.status || prev.status || "",
      status_label: detail.status_label || prev.status_label || "",
      ly_do_xu_ly: detail.ly_do_xu_ly || prev.ly_do_xu_ly || "",
      display_message: detail.display_message || prev.display_message || "",
    }));

    if (tab === "periodic") {
      const data = await fetchEmployeeIssueItems(selectedEmployeeKey, month);
      setPeriodicItems(data.items || []);
    }
  }

  function clearSelectedEmployee() {
    employeeRequestRef.current += 1;
    setSelectedId("");
    setSelectedEmployee(emptyEmployee);
    setPeriodicItems([]);
  }
function changeTab(nextTab) {
  setTab(nextTab);
  setNotice("");
  scrollToTop();
}
  async function handleSyncHr() {
    if (syncingHr) return;
    setSyncingHr(true);
    setNotice("Đang đồng bộ nhân sự từ HCNS sang QL BHLD...");

    try {
      const result = await callMethod("ql_cong_viec_htmp.api.bhld.sync_hr_to_ql_bhld");
      const stats = result.message || {};
      setNotice(`Đồng bộ xong: tạo mới ${stats.created || 0}, cập nhật ${stats.updated || 0}, nghỉ ${stats.marked_left || 0}`);
    } catch (error) {
      setNotice(error.message || "Lỗi đồng bộ nhân sự từ HCNS");
    } finally {
      setSyncingHr(false);
    }

    clearDashboardCache();
    setPeriodicLoadedKey("");
    setIncidentLoadedKey("");
    await reloadCurrentTab(true);
  }

  function getDashboardCachePage(cacheKey) {
    const cached = dashboardPageCacheRef.current[cacheKey];
    if (!cached) return null;
    if (Date.now() - cached.createdAt > CACHE_TTL_MS) {
      delete dashboardPageCacheRef.current[cacheKey];
      return null;
    }
    return cached.data;
  }

  function setDashboardCachePage(cacheKey, data) {
    dashboardPageCacheRef.current[cacheKey] = { data, createdAt: Date.now() };
  }

  function clearDashboardCache() {
    dashboardPageCacheRef.current = {};
    dashboardCacheVersionRef.current += 1;
  }

  function clearDashboardCacheByMonth(selectedMonth) {
    const prefix = `${selectedMonth}|`;
    Object.keys(dashboardPageCacheRef.current).forEach((key) => {
      if (key.startsWith(prefix)) delete dashboardPageCacheRef.current[key];
    });
    dashboardCacheVersionRef.current += 1;
  }
  async function loadSelectedEmployeeHistory() {
  if (!selectedEmployeeKey) {
    return setNotice("Chưa chọn nhân viên");
  }

  setHistoryLoading(true);
  setNotice("");

  try {
    const detail = await fetchEmployeeDetail(selectedEmployeeKey, tab, true);

    setSelectedEmployee((prev) => ({
      ...prev,
      ...detail,
      quan_li_bhld: detail.quan_li_bhld || [],
    }));
  } catch (error) {
    setNotice(error.message || "Lỗi tải lịch sử cấp phát");
  } finally {
    setHistoryLoading(false);
  }
}

  async function prefetchNextPeriodicPage({
    selectedMonth,
    page,
    keyword = "",
    statusFilter = periodicStatusFilter,
  }) {
    const nextPage = page + 1;
    const cacheKey = makeDashboardCacheKey(
      selectedMonth,
      nextPage,
      keyword,
      statusFilter
    );
    const cacheVersion = dashboardCacheVersionRef.current;

    if (getDashboardCachePage(cacheKey)) return;

    try {
      const result = await callMethod("ql_cong_viec_htmp.api.bhld.get_periodic_dashboard", {
        month: selectedMonth,
        page: nextPage,
        page_size: PAGE_SIZE,
        search: keyword || "",
        status_filter: statusFilter || "",
      });

      if (dashboardCacheVersionRef.current !== cacheVersion) return;

      const data = result.message || {};
      setDashboardCachePage(cacheKey, {
        employees: data.employees || [],
        has_more: Boolean(data.has_more),
        total_count: data.total_count ?? null,
      });
    } catch (error) {
      console.warn("Không prefetch được trang kế tiếp", error);
    }
  }

  async function reloadCurrentTab(forceRefresh = false) {
    const keyword = debouncedSearch.trim();

    if (tab === "periodic") {
      await loadPeriodicList(
        month,
        periodicPage,
        keyword,
        `${month}|${periodicPage}|${keyword}|${periodicStatusFilter}`,
        forceRefresh,
        periodicStatusFilter
      );
      return;
    }

    if (tab === "incident") {
      await loadIncidentEmployeeList(
        incidentPage,
        keyword,
        `${incidentPage}|${keyword}`
      );
    }
  }

function changePeriodicPage(nextPage) {
  periodicAutoSelectRef.current = false;
  clearSelectedEmployee();
  setPeriodicPage(Math.max(1, nextPage));
  setPeriodicLoadedKey("");
  scrollToTop();
}

function changeIncidentPage(nextPage) {
  incidentAutoSelectRef.current = false;
  clearSelectedEmployee();
  setIncidentPage(Math.max(1, nextPage));
  setIncidentLoadedKey("");
  scrollToTop();
}
if (canAccessBhld === null) {
  return (
    <div className="min-h-screen bg-slate-100 p-6 text-slate-900">
      <div className="rounded-xl bg-white p-5 shadow-sm">
        Đang kiểm tra quyền truy cập...
      </div>
    </div>
  );
}

if (!canAccessBhld) {
  return (
    <div className="min-h-screen bg-slate-100 p-6 text-slate-900">
      <div className="rounded-xl bg-white p-5 shadow-sm">
        <h1 className="text-xl font-bold text-red-600">
          Bạn không có quyền truy cập module BHLĐ
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Chức năng này chỉ dành cho bộ phận Hành chính nhân sự.
        </p>
      </div>
    </div>
  );
}
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="w-full space-y-5 px-6">
        
        {/* HEADER VÀ NÚT HƯỚNG DẪN */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between">
         <Header
            tab={tab}
            onChangeTab={changeTab}
            syncingHr={syncingHr}
            onSyncHr={handleSyncHr}
            isHCNS={canAccessBhld}
          />
          
          <div className="flex justify-end px-6 pb-2 sm:pb-0">
            <button
              onClick={() => setGuideModalOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477-4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              Hướng dẫn sử dụng
            </button>
          </div>
        </div>

        {notice && <div className=" rounded-xl bg-yellow-50 p-3 text-sm font-medium text-yellow-700">{notice}</div>}
        
        {tab === "chart" ? (
  <BhldChartTab
    month={month}
    onMonthChange={(value) => {
      clearSelectedEmployee();
      setMonth(value);
      setPeriodicPage(1);
      setPeriodicLoadedKey("");
    }}
    departmentOptions={departmentOptions}
    departmentFilter={departmentFilter}
    onDepartmentFilterChange={(value) => {
      setDepartmentFilter(value);
    }}
  />
) : tab === "periodic" ? (
  <div className="space-y-4">
    {/* LƯU Ý: KHỐI BẢNG XANH ĐÃ BỊ XÓA BỎ Ở ĐÂY ĐỂ TRÁNH TRÙNG NÚT HOÀN TÁC */}

    <PeriodicLayout
      dashboardEmployees={dashboardEmployees}
      selectedId={selectedId}
      search={search}
      month={month}
      periodicPage={periodicPage}
      periodicHasMore={periodicHasMore}
      listLoading={listLoading}
      onSearch={handleSearchChange}
      isBusy={isBusy}
      lastBatch={lastBatch}
      importFileRef={importFileRef}
      selectedEmployee={selectedEmployee}
      selectedEmployeeKey={selectedEmployeeKey}
      periodicItems={periodicItems}
      actionLoading={actionLoading}
      historyLoading={historyLoading}
      onLoadHistory={loadSelectedEmployeeHistory}
      onImportClick={() => importFileRef.current?.click()}
      onImportFile={handleImportFile}
      onBulkCreate={handlePreviewDepartmentBulkCreate}
      bulkCreateLabel={
        departmentFilter
          ? `Cấp phát bộ phận ${departmentFilter}`
          : "Chọn bộ phận để cấp phát"
      }
      bulkCreateDisabled={isBusy || !departmentFilter}
      departmentOptions={departmentOptions}
      departmentFilter={departmentFilter}
      onDepartmentFilterChange={handleDepartmentFilterChange}
      statusFilter={periodicStatusFilter}
      onStatusFilterChange={handlePeriodicStatusFilterChange}
      onRollbackLastBatch={handleRollbackLastBatch}
      onViewSummary={handleViewSummary}
      onSelectEmployee={(employee) => selectEmployee(employee, "periodic")}
      onMonthChange={(value) => {
        periodicAutoSelectRef.current = false;
        clearSelectedEmployee();
        setMonth(value);
        setPeriodicPage(1);
        setPeriodicLoadedKey("");
      }}
      onPrevPage={() => changePeriodicPage(periodicPage - 1)}
      onNextPage={() => changePeriodicPage(periodicPage + 1)}
      onCreate={handleCreatePeriodic}
      onChangeItem={updatePeriodicItem}
    />
  </div>
) : (
  <IncidentLayout
    employeeList={employeeList}
    selectedId={selectedId}
    search={search}
    incidentPage={incidentPage}
    incidentHasMore={incidentHasMore}
    listLoading={listLoading}
    isBusy={isBusy}
    selectedEmployee={selectedEmployee}
    selectedEmployeeKey={selectedEmployeeKey}
    actionLoading={actionLoading}
    incidentRows={incidentRows}
    onSelectEmployee={(employee) => selectEmployee(employee, "incident")}
    onSearch={handleSearchChange}
    onPrevPage={() => changeIncidentPage(incidentPage - 1)}
    onNextPage={() => changeIncidentPage(incidentPage + 1)}
    onCreate={handleCreateIncident}
    onChangeRow={updateIncidentRow}
    onAddRow={addIncidentRow}
    onRemoveRow={removeIncidentRow}
  />
)}

        {departmentPreviewOpen && departmentPreview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
            <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
              <div className="border-b p-5">
                <h2 className="text-xl font-bold text-slate-900">
                  Xác nhận cấp phát bộ phận {departmentPreview.department}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Tháng {departmentPreview.month}. Kiểm tra kỹ trước khi tạo lịch sử cấp phát.
                </p>
              </div>

              <div className="space-y-4 p-5">
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                  <div className="rounded-xl bg-emerald-50 p-4">
                    <div className="text-xs font-semibold text-emerald-700">Sẽ cấp</div>
                    <div className="mt-1 text-2xl font-bold text-emerald-900">
                      {departmentPreview.employee_count || 0}
                    </div>
                    <div className="text-xs text-emerald-700">nhân viên</div>
                  </div>

                  <div className="rounded-xl bg-blue-50 p-4">
                    <div className="text-xs font-semibold text-blue-700">Tổng món</div>
                    <div className="mt-1 text-2xl font-bold text-blue-900">
                      {departmentPreview.row_count || 0}
                    </div>
                    <div className="text-xs text-blue-700">món BHLĐ</div>
                  </div>

                  <div className="rounded-xl bg-amber-50 p-4">
                    <div className="text-xs font-semibold text-amber-700">Bỏ qua</div>
                    <div className="mt-1 text-2xl font-bold text-amber-900">
                      {departmentPreview.skipped_count || 0}
                    </div>
                    <div className="text-xs text-amber-700">thiếu size/lỗi</div>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <div className="text-xs font-semibold text-slate-600">Tổng ứng viên</div>
                    <div className="mt-1 text-2xl font-bold text-slate-900">
                      {departmentPreview.total_candidate_employees || 0}
                    </div>
                    <div className="text-xs text-slate-600">nhân viên</div>
                  </div>
                </div>

                {(departmentPreview.skipped || []).length > 0 && (
                  <div className="max-h-48 overflow-auto rounded-xl border border-amber-200 bg-amber-50">
                    <div className="border-b border-amber-200 px-4 py-2 text-sm font-bold text-amber-800">
                      Danh sách bị bỏ qua
                    </div>
                    {(departmentPreview.skipped || []).slice(0, 20).map((row, index) => (
                      <div
                        key={`${row.ma_nv || index}-${index}`}
                        className="border-b border-amber-100 px-4 py-2 text-sm text-amber-900 last:border-0"
                      >
                        <strong>{row.ma_nv}</strong> - {row.ho_va_ten}: {row.chi_tiet_loi}
                      </div>
                    ))}
                  </div>
                )}

                {Number(departmentPreview.employee_count || 0) === 0 && (
                  <div className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">
                    Không có nhân viên hợp lệ để cấp phát trong bộ phận này.
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 border-t p-5">
                <button
                  type="button"
                  onClick={() => {
                    setDepartmentPreviewOpen(false);
                    setDepartmentPreview(null);
                  }}
                  className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Hủy
                </button>

                <button
                  type="button"
                  onClick={handleConfirmDepartmentBulkCreate}
                  disabled={actionLoading || Number(departmentPreview.employee_count || 0) === 0}
                  className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  {actionLoading ? "Đang cấp phát..." : "Xác nhận cấp phát"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Tổng hợp báo may mua vật tư */}
        <MonthlySummaryModal open={summaryModalOpen} month={month} summaryRows={summaryData} loading={summaryLoading} onClose={() => setSummaryModalOpen(false)} />

        {/* Modal Báo lỗi danh sách nhân viên thiếu thông tin size */}
        <SkippedEmployeesModal open={skippedModalOpen} employees={skippedEmployees} onClose={() => setSkippedModalOpen(false)} />
        <ImportIssuesModal open={importIssuesModalOpen} issues={importIssues} onClose={() => setImportIssuesModalOpen(false)} />
        
        {/* Modal Hướng dẫn sử dụng */}
        <UserGuideModal open={guideModalOpen} onClose={() => setGuideModalOpen(false)} />
      </div>
    </div>
  );
}

// ==========================================
// HELPERS & PURE FUNCTIONS
// ==========================================
function makePeriodicPayloadRow(item) {
  const status = item.tinh_trang_cap || item.tinh_trang || "Mới";
  const noNeed = status === NO_NEED_STATUS;
  return {
    loai_bhld: item.loai_bhld || item.hang_muc || item.vat_tu,
    hang_muc: item.hang_muc || item.loai_bhld || item.vat_tu,
    original_chi_tiet: item.original_chi_tiet ?? item.chi_tiet ?? "",
    chi_tiet: item.chi_tiet || "",
    so_luong: noNeed ? 0 : Number(item.so_luong) || 1,
    tinh_trang_cap: status,
    ghi_chu: noNeed ? item.ghi_chu || "Không có nhu cầu cấp phát" : item.ghi_chu || "",
  };
}

function mergeEmployeeDetail(detail, employee, issueData) {
  return {
    ...detail,
    status: issueData.status || detail.status || employee.status || "",
    status_label: issueData.status_label || detail.status_label || employee.status_label || "",
    ly_do_xu_ly: Array.isArray(issueData.reasons) && issueData.reasons.length ? issueData.reasons.join(", ") : detail.ly_do_xu_ly || employee.ly_do_xu_ly || "",
    display_message: issueData.display_message || detail.display_message || employee.display_message || "",
  };
}

function getEmployeeKey(employee) {
  return employee?.name || employee?.ma_nv || "";
}

function normalizeHeader(value) {
  return stripVietnameseAccents(String(value || "")).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function stripVietnameseAccents(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");
}

function getFlexibleValue(row, patterns) {
  const entries = Object.entries(row || {});
  const normalizedPatterns = patterns.map(normalizeHeader).filter(Boolean);
  for (const [key, value] of entries) {
    if (value === undefined || value === null || value === "") continue;
    const normalizedKey = normalizeHeader(key);
    if (normalizedPatterns.some((pattern) => normalizedKey === pattern || normalizedKey.includes(pattern))) return value;
  }
  return "";
}

function normalizeEmployeeCode(value) {
  return String(value || "").trim().toUpperCase().replace(/\s+/g, "");
}

function cleanSizeValue(value) {
  const text = String(value || "").trim();
  const normalized = normalizeHeader(text);
  if (["khong dung", "khong su dung", "khong biet", "khong co", "khong"].includes(normalized)) return "";
  return text;
}
function makeClientRequestId(prefix = "bhld") {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
function findEmployeeCodeInRow(row) {
  const values = Object.values(row || {});

  for (const value of values) {
    const text = String(value || "").trim().toUpperCase().replace(/\s+/g, "");

    if (/^HP\d{3,}$/.test(text)) {
      return text;
    }
  }

  return "";
}
function parseEmployeeSizeRows(excelRows) {
  const latestByEmployee = new Map();
  const errors = [];
  let missingSizeCount = 0;

  (excelRows || []).forEach((row, index) => {
    const rowNumber = index + 2;

    const rawMaNv =
      getFlexibleValue(row, [
        "Mã NV",
        "Mã nhân viên",
        "Mã số nhân viên",
        "MSNV",
        "Mã số NV",
        "Nhập mã nhân viên",
        "ma_nv",
      ]) || findEmployeeCodeInRow(row);

    const maNv = normalizeEmployeeCode(rawMaNv);

    const sizeQuanAo = cleanSizeValue(
      getFlexibleValue(row, [
        "Size quần áo",
        "Size áo",
        "Áo",
        "size_quan_ao",
      ])
    );

    const sizeGiayCung = cleanSizeValue(
      getFlexibleValue(row, [
        "Giày cứng",
        "Size giày cứng",
        "size_giay_cung",
      ])
    );

    const sizeGiayVai = cleanSizeValue(
      getFlexibleValue(row, [
        "Giày vải",
        "Size giày vải",
        "size_giay_vai",
      ])
    );

    const sizeDepVanPhong = cleanSizeValue(
      getFlexibleValue(row, [
        "Dép văn phòng",
        "Size dép văn phòng",
        "Size dép",
        "Dép VP",
        "size_dep_van_phong",
      ])
    );

    const loaiGiayCung = getFlexibleValue(row, [
      "Loại giày cứng",
      "Loại giày",
      "loai_giay_cung",
    ]);

    const hasAnySize = Boolean(sizeQuanAo || sizeGiayCung || sizeGiayVai || sizeDepVanPhong);

    if (!maNv && !hasAnySize) return;

    if (!maNv) {
      errors.push(`Dòng ${rowNumber}: thiếu mã nhân viên`);
      return;
    }

    if (!hasAnySize) {
  missingSizeCount += 1;
  errors.push(`Dòng ${rowNumber} (Mã NV: ${maNv}): chưa nhập size nào`);
  return;
}

    latestByEmployee.set(maNv, {
      ma_nv: maNv,
      size_quan_ao: sizeQuanAo,
      size_giay_cung: sizeGiayCung,
      size_giay_vai: sizeGiayVai,
      size_dep_van_phong: sizeDepVanPhong,
      loai_giay_cung: String(loaiGiayCung || "").trim(),
    });
  });

  return {
    validRows: Array.from(latestByEmployee.values()),
    errors,
    missingSizeCount,
  };
}
function normalizeImportIssues({ frontendErrors = [], backendErrors = [], backendWarnings = [] }) {
  return [
    ...frontendErrors.map((message, index) => ({
      row: index + 1,
      ma_nv: "",
      message,
      ignored_fields: [],
    })),
    ...backendErrors.map((error) => ({
      row: error.row || "",
      ma_nv: error.ma_nv || "",
      message: error.message || String(error),
      ignored_fields: error.ignored_fields || [],
    })),
    ...backendWarnings.map((warning) => ({
      row: warning.row || "",
      ma_nv: warning.ma_nv || "",
      message: warning.message || "Cảnh báo import",
      ignored_fields: warning.ignored_fields || [],
    })),
  ];
}

async function callMethod(methodPath, params = {}, method = "GET", body = null) {
  const query = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") query.set(key, String(value));
  });

  const response = await fetch(`${BASE_URL}/api/method/${methodPath}${query.toString() ? `?${query}` : ""}`, {
    method,
    headers: { ...(FRAPPE_TOKEN ? { Authorization: `token ${FRAPPE_TOKEN}` } : {}), "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });

  const result = await safeReadJson(response);
  if (!response.ok) throw new Error(result?.exception || result?.message || "Lỗi gọi API");
  return result;
}

async function safeReadJson(response) {
  try { return await response.json(); } catch { return {}; }
}

function nextRequestId(ref) {
  ref.current += 1;
  return ref.current;
}

function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
}

function makeDashboardCacheKey(selectedMonth, page, keyword = "", statusFilter = "") {
  return `${selectedMonth}|${page}|${String(keyword || "").trim().toLowerCase()}|${String(statusFilter || "").trim().toLowerCase()}`;
}

function getCurrentMonth() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}


function ImportIssuesModal({ open, issues = [], onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-amber-100 bg-white shadow-2xl">
        <div className="flex flex-col gap-2 border-b border-amber-100 bg-amber-50/70 p-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-bold text-amber-800">⚠️ Chi tiết lỗi / cảnh báo import size</h2>
            <p className="mt-0.5 text-sm text-amber-700">Có {issues.length} dòng cần kiểm tra lại trong file import.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-xl border border-amber-200 bg-white px-4 py-2 text-sm font-semibold text-amber-700 hover:bg-amber-50">Đóng</button>
        </div>
        <div className="overflow-auto p-5">
          <div className="max-h-[460px] overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead className="sticky top-0 z-10 bg-slate-100 text-slate-600 shadow-sm">
                <tr>
                  <th className="w-20 border-b border-slate-200 px-4 py-3 text-center font-semibold">Dòng</th>
                  <th className="w-32 border-b border-slate-200 px-4 py-3 font-semibold">Mã NV</th>
                  <th className="border-b border-slate-200 px-4 py-3 font-semibold">Nội dung</th>
                  <th className="w-56 border-b border-slate-200 px-4 py-3 font-semibold">Field bị bỏ qua</th>
                </tr>
              </thead>
              <tbody>
                {issues.map((issue, index) => (
                  <tr key={`${issue.row || index}-${issue.ma_nv || index}`}>
                    <td className="border-b border-slate-100 px-4 py-3 text-center text-slate-500">{issue.row || "-"}</td>
                    <td className="border-b border-slate-100 px-4 py-3 font-semibold text-slate-700">{issue.ma_nv || "-"}</td>
                    <td className="border-b border-slate-100 px-4 py-3 font-medium text-amber-700">{issue.message || "-"}</td>
                    <td className="border-b border-slate-100 px-4 py-3 text-slate-600">{Array.isArray(issue.ignored_fields) && issue.ignored_fields.length ? issue.ignored_fields.join(", ") : "-"}</td>
                  </tr>
                ))}
                {issues.length === 0 && (
                  <tr>
                    <td colSpan="4" className="border-b border-slate-100 px-4 py-8 text-center text-slate-500">Không có lỗi import.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        <div className="flex justify-end border-t bg-slate-50 p-4">
          <button type="button" onClick={onClose} className="rounded-xl bg-amber-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-amber-800">Xác nhận và đóng</button>
        </div>
      </div>
    </div>
  );
}

function SkippedEmployeesModal({ open, employees = [], onClose }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-red-100">
        <div className="flex flex-col gap-2 border-b border-red-100 bg-red-50/50 p-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-bold text-red-800 flex items-center gap-2">⚠️ Danh sách nhân viên thiếu thông tin size BHLĐ</h2>
            <p className="text-sm text-red-600/90 mt-0.5">Hệ thống đã tự động bỏ qua {employees.length} nhân sự này để không làm gián đoạn đợt cấp phát hàng loạt.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">Đóng</button>
        </div>
        <div className="overflow-auto p-5">
          <div className="max-h-[460px] overflow-auto rounded-xl border border-slate-200 shadow-sm bg-white">
            <table className="w-full min-w-[650px] border-collapse text-left text-sm">
              <thead className="sticky top-0 z-10 bg-slate-100 text-slate-600 shadow-sm">
                <tr>
                  <th className="border-b border-slate-200 px-4 py-3 text-center font-semibold w-16">STT</th>
                  <th className="border-b border-slate-200 px-4 py-3 font-semibold w-32">Mã NV</th>
                  <th className="border-b border-slate-200 px-4 py-3 font-semibold w-48">Họ và tên</th>
                  <th className="border-b border-slate-200 px-4 py-3 font-semibold w-44">Bộ phận</th>
                  <th className="border-b border-slate-200 px-4 py-3 font-semibold text-red-700">Chi tiết thông tin thiếu</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp, index) => (
                  <tr key={index} className="hover:bg-red-50/30 transition-colors">
                    <td className="border-b border-slate-100 px-4 py-3 text-center text-slate-400">{index + 1}</td>
                    <td className="border-b border-slate-100 px-4 py-3 font-bold text-slate-700">{emp.ma_nv}</td>
                    <td className="border-b border-slate-100 px-4 py-3 font-medium text-slate-800">{emp.ho_va_ten}</td>
                    <td className="border-b border-slate-100 px-4 py-3 text-slate-600">{emp.bo_phan}</td>
                    <td className="border-b border-slate-100 px-4 py-3 font-medium text-red-600">{emp.chi_tiet_loi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="flex justify-end border-t bg-slate-50 p-4">
          <button type="button" onClick={onClose} className="rounded-xl bg-red-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-red-800 transition-colors">Xác nhận và đóng</button>
        </div>
      </div>
    </div>
  );
}