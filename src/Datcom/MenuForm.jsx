import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import * as XLSX from "xlsx";

const frappe = axios.create({
  baseURL: "https://apps.htmp.vn:444/api",
  headers: {
    "Content-Type": "application/json",
    Authorization: "token 1c6c1800fe02123:728304d81036733",
  },
});

const THUC_DON_DOCTYPE = "Thuc don theo ngay";
const SAVE_WEEKLY_MENU_METHOD =
  "/method/ql_cong_viec_htmp.api.datcom.save_weekly_menu";

const getToday = () => new Date().toISOString().split("T")[0];

const MENU_FIELDS = [
  {
    field: "thuc_don_ca_ngay_lc1",
    label: "Ca ngày lựa chọn 1",
    placeholder: "VD: Cơm sườn, canh chua...",
  },
  {
    field: "thuc_don_ca_ngay_lc2",
    label: "Ca ngày lựa chọn 2",
    placeholder: "VD: Bún bò Huế...",
  },
  {
    field: "thuc_don_ca2",
    label: "Ca 2",
    placeholder: "VD: Cơm gà, rau xào...",
  },
  {
    field: "thuc_don_kip_dem",
    label: "Kíp đêm",
    placeholder: "VD: Mì xào, trứng...",
  },
  {
    field: "thuc_don_bua_phu",
    label: "Bữa phụ",
    placeholder: "VD: Bánh mì, sữa...",
  },
];

const emptyMenuData = {
  ngay_thuc_don: getToday(),
  thuc_don_ca_ngay_lc1: "",
  thuc_don_ca_ngay_lc2: "",
  thuc_don_ca2: "",
  thuc_don_kip_dem: "",
  thuc_don_bua_phu: "",
};

const getErrorMessage = (error) => {
  const data = error?.response?.data;

  if (data?._server_messages) {
    try {
      const messages = JSON.parse(data._server_messages);
      const firstMessage = JSON.parse(messages[0]);
      return firstMessage.message || "Có lỗi từ server.";
    } catch {
      return data._server_messages;
    }
  }

  if (data?.exception) return data.exception;
  if (data?.message) return data.message;
  if (error?.message) return error.message;

  return "Có lỗi xảy ra.";
};

const getEmployeeFromStorage = () => {
  try {
    return JSON.parse(localStorage.getItem("employee")) || {};
  } catch {
    return {};
  }
};

const normalizeText = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/đ/g, "d") 
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9_ ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const headerAliases = {
  ngay_thuc_don: [
    "ngay thuc don",
    "ngay_thuc_don",
    "ngay",
    "date",
    "ngay an",
  ],
  thuc_don_ca_ngay_lc1: [
    "ca ngay lua chon 1",
    "ca ngay lc1",
    "lc1",
    "lua chon 1",
    "thuc_don_ca_ngay_lc1",
  ],
  thuc_don_ca_ngay_lc2: [
    "ca ngay lua chon 2",
    "ca ngay lc2",
    "lc2",
    "lua chon 2",
    "thuc_don_ca_ngay_lc2",
  ],
  thuc_don_ca2: ["ca 2", "ca2", "thuc_don_ca2"],
  thuc_don_kip_dem: ["kip dem", "kip_dem", "thuc_don_kip_dem"],
  thuc_don_bua_phu: ["bua phu", "bua_phu", "thuc_don_bua_phu"],
};

const getHeaderTargetField = (value) => {
  const normalized = normalizeText(value);

  if (!normalized) return "";

  for (const [field, aliases] of Object.entries(headerAliases)) {
    if (aliases.includes(normalized)) return field;
  }

  return "";
};

const isBlankCell = (value) => String(value ?? "").trim() === "";

const pad2 = (value) => String(value).padStart(2, "0");

const isValidDateParts = (year, month, day) => {
  const y = Number(year);
  const m = Number(month);
  const d = Number(day);

  if (!y || !m || !d) return false;
  if (y < 1900 || y > 2200) return false;
  if (m < 1 || m > 12) return false;
  if (d < 1 || d > 31) return false;

  const date = new Date(y, m - 1, d);

  return (
    date.getFullYear() === y &&
    date.getMonth() === m - 1 &&
    date.getDate() === d
  );
};

const normalizeDateParts = (year, month, day) => {
  if (!isValidDateParts(year, month, day)) return "";

  return `${String(year).padStart(4, "0")}-${pad2(month)}-${pad2(day)}`;
};

const formatDateValue = (value) => {
  if (value === null || value === undefined || value === "") return "";

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return normalizeDateParts(
      value.getFullYear(),
      value.getMonth() + 1,
      value.getDate()
    );
  }

  if (typeof value === "number") {
    const parsed = XLSX.SSF.parse_date_code(value);

    if (parsed) {
      return normalizeDateParts(parsed.y, parsed.m, parsed.d);
    }
  }

  const text = String(value).trim();

  if (!text) return "";

  let match = text.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  if (match) {
    return normalizeDateParts(match[1], match[2], match[3]);
  }

  match = text.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (match) {
    return normalizeDateParts(match[3], match[2], match[1]);
  }

  match = text.match(/^(\d{8})$/);
  if (match) {
    const compact = match[1];

    return normalizeDateParts(
      compact.slice(0, 4),
      compact.slice(4, 6),
      compact.slice(6, 8)
    );
  }

  const jsDate = new Date(text);
  if (!Number.isNaN(jsDate.getTime())) {
    return normalizeDateParts(
      jsDate.getFullYear(),
      jsDate.getMonth() + 1,
      jsDate.getDate()
    );
  }

  return "";
};

const getCell = (rows2d, rowIndex, columnIndex) => {
  return rows2d?.[rowIndex]?.[columnIndex] ?? "";
};

const isTechnicalHeaderRow = (rowValues = []) => {
  const normalizedValues = rowValues.map(normalizeText);

  return (
    normalizedValues.includes("ngay_thuc_don") &&
    normalizedValues.includes("thuc_don_ca_ngay_lc1")
  );
};

const findHeaderRowIndex = (rows2d) => {
  return rows2d.findIndex((row = []) => {
    const mappedFields = row
      .map((cell) => getHeaderTargetField(cell))
      .filter(Boolean);

    const hasDateColumn = mappedFields.includes("ngay_thuc_don");
    const menuColumnCount = mappedFields.filter(
      (field) => field !== "ngay_thuc_don"
    ).length;

    return hasDateColumn && menuColumnCount >= 2;
  });
};

const buildColumnMap = (headerRow = []) => {
  const columnMap = {};

  headerRow.forEach((cell, columnIndex) => {
    const targetField = getHeaderTargetField(cell);

    if (targetField && !Object.values(columnMap).includes(targetField)) {
      columnMap[columnIndex] = targetField;
    }
  });

  return columnMap;
};

const hasAnyMenuValue = (row) => {
  return MENU_FIELDS.some((item) => String(row[item.field] || "").trim());
};

const parseWorksheetToImportRows = (worksheet) => {
  const rowsFormatted = XLSX.utils.sheet_to_json(worksheet, {
    header: 1,
    defval: "",
    raw: false,
    dateNF: "yyyy-mm-dd",
  });

  const rowsRaw = XLSX.utils.sheet_to_json(worksheet, {
    header: 1,
    defval: "",
    raw: true,
  });

  const headerRowIndex = findHeaderRowIndex(rowsFormatted);

  if (headerRowIndex < 0) {
    throw new Error(
      "Không tìm thấy dòng tiêu đề. File cần có các cột: Ngày thực đơn, Ca ngày lựa chọn 1, Ca ngày lựa chọn 2, Ca 2, Kíp đêm, Bữa phụ."
    );
  }

  const columnMap = buildColumnMap(rowsFormatted[headerRowIndex] || []);
  const columnIndexes = Object.keys(columnMap).map(Number);

  if (!Object.values(columnMap).includes("ngay_thuc_don")) {
    throw new Error("Template thiếu cột Ngày thực đơn.");
  }

  const parsedRows = [];

  for (
    let rowIndex = headerRowIndex + 1;
    rowIndex < rowsFormatted.length;
    rowIndex += 1
  ) {
    const formattedRow = rowsFormatted[rowIndex] || [];
    const rawRow = rowsRaw[rowIndex] || [];
    const excelRowNumber = rowIndex + 1;

    if (formattedRow.every(isBlankCell) && rawRow.every(isBlankCell)) {
      continue;
    }

    if (isTechnicalHeaderRow(formattedRow)) {
      continue;
    }

    const row = {
      excelRowNumber,
      ngay_thuc_don: "",
      thuc_don_ca_ngay_lc1: "",
      thuc_don_ca_ngay_lc2: "",
      thuc_don_ca2: "",
      thuc_don_kip_dem: "",
      thuc_don_bua_phu: "",
    };

    for (const columnIndex of columnIndexes) {
      const targetField = columnMap[columnIndex];
      const formattedValue = getCell(rowsFormatted, rowIndex, columnIndex);
      const rawValue = getCell(rowsRaw, rowIndex, columnIndex);

      if (targetField === "ngay_thuc_don") {
        row.ngay_thuc_don =
          formatDateValue(rawValue) || formatDateValue(formattedValue);
      } else {
        row[targetField] = String(formattedValue || rawValue || "").trim();
      }
    }

    const hasAnyMappedValue = columnIndexes.some((columnIndex) => {
      return (
        !isBlankCell(getCell(rowsFormatted, rowIndex, columnIndex)) ||
        !isBlankCell(getCell(rowsRaw, rowIndex, columnIndex))
      );
    });

    if (!hasAnyMappedValue) continue;

    // Dòng chỉ có ngày nhưng chưa nhập món thì bỏ qua.
    // Nhờ vậy template trống 7 dòng ngày sẽ không báo lỗi.
    if (row.ngay_thuc_don && !hasAnyMenuValue(row)) {
      continue;
    }

    parsedRows.push(row);
  }

  return parsedRows;
};

const validateImportRows = (rows) => {
  if (!rows.length) {
    return "File import chưa có dòng thực đơn nào có món ăn.";
  }

  if (rows.length > 7) {
    return "Import tuần chỉ được tối đa 7 dòng thực đơn.";
  }

  const missingDateRow = rows.find((row) => !row.ngay_thuc_don);

  if (missingDateRow) {
    return `Dòng ${missingDateRow.excelRowNumber} thiếu hoặc sai định dạng ngày thực đơn. Kiểm tra cột Ngày thực đơn, ví dụ đúng: 2026-06-01.`;
  }

  const duplicateDateSet = new Set();

  for (const row of rows) {
    if (duplicateDateSet.has(row.ngay_thuc_don)) {
      return `File có ngày bị trùng: ${row.ngay_thuc_don}.`;
    }

    duplicateDateSet.add(row.ngay_thuc_don);
  }

  return "";
};

const mapRowsForSaving = (rows) => {
  return rows.map((row) => {
    const next = {
      ngay_thuc_don: row.ngay_thuc_don,
    };

    MENU_FIELDS.forEach((item) => {
      next[item.field] = row[item.field] || "";
    });

    return next;
  });
};

const MenuForm = () => {
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [loadingExisting, setLoadingExisting] = useState(false);
  const [existingDocName, setExistingDocName] = useState(null);
  const [importLoading, setImportLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewRows, setPreviewRows] = useState([]);
  const [previewFileName, setPreviewFileName] = useState("");
  const [status, setStatus] = useState({
    type: "",
    message: "",
  });

  const [menuData, setMenuData] = useState(emptyMenuData);

  const previewTitle = useMemo(() => {
    if (!previewRows.length) return "";

    const sortedRows = [...previewRows].sort((a, b) =>
      String(a.ngay_thuc_don).localeCompare(String(b.ngay_thuc_don))
    );

    return `Xem trước ${sortedRows.length} ngày: ${sortedRows[0].ngay_thuc_don} đến ${
      sortedRows[sortedRows.length - 1].ngay_thuc_don
    }`;
  }, [previewRows]);

  const setStatusMessage = (type, message) => {
    setStatus({ type, message });
  };

  const loadExistingMenu = async (dateValue) => {
    if (!dateValue) return;

    setLoadingExisting(true);
    setStatusMessage("info", "Đang tải thực đơn theo ngày...");

    try {
      const response = await frappe.get(
        `/resource/${encodeURIComponent(THUC_DON_DOCTYPE)}`,
        {
          params: {
            filters: JSON.stringify([["ngay_thuc_don", "=", dateValue]]),
            fields: JSON.stringify(["*"]),
            limit_page_length: 1,
          },
        }
      );

      const existingData = response.data.data?.[0];

      if (existingData) {
        setExistingDocName(existingData.name);

        setMenuData({
          ngay_thuc_don: existingData.ngay_thuc_don || dateValue,
          thuc_don_ca_ngay_lc1: existingData.thuc_don_ca_ngay_lc1 || "",
          thuc_don_ca_ngay_lc2: existingData.thuc_don_ca_ngay_lc2 || "",
          thuc_don_ca2: existingData.thuc_don_ca2 || "",
          thuc_don_kip_dem: existingData.thuc_don_kip_dem || "",
          thuc_don_bua_phu: existingData.thuc_don_bua_phu || "",
        });

        setStatusMessage(
          "warning",
          "Ngày này đã có thực đơn. Bạn đang ở chế độ cập nhật."
        );

        return;
      }

      setExistingDocName(null);

      setMenuData((prev) => ({
        ...prev,
        ngay_thuc_don: dateValue,
        thuc_don_ca_ngay_lc1: "",
        thuc_don_ca_ngay_lc2: "",
        thuc_don_ca2: "",
        thuc_don_kip_dem: "",
        thuc_don_bua_phu: "",
      }));

      setStatusMessage("success", "Ngày này chưa có thực đơn. Bạn có thể tạo mới.");
    } catch (error) {
      console.error(error);
      setExistingDocName(null);
      setStatusMessage("error", getErrorMessage(error));
    } finally {
      setLoadingExisting(false);
    }
  };

  useEffect(() => {
    loadExistingMenu(menuData.ngay_thuc_don);
  }, [menuData.ngay_thuc_don]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setMenuData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (!menuData.ngay_thuc_don) {
      setStatusMessage("error", "Vui lòng chọn ngày thực đơn.");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    setStatusMessage("", "");

    try {
      if (existingDocName) {
        await frappe.put(
          `/resource/${encodeURIComponent(THUC_DON_DOCTYPE)}/${encodeURIComponent(
            existingDocName
          )}`,
          menuData
        );

        setStatusMessage("success", "Đã cập nhật thực đơn thành công!");
      } else {
        const response = await frappe.post(
          `/resource/${encodeURIComponent(THUC_DON_DOCTYPE)}`,
          menuData
        );

        const createdDoc = response.data.data;

        if (createdDoc?.name) {
          setExistingDocName(createdDoc.name);
        }

        setStatusMessage("success", "Đã tạo mới thực đơn thành công!");
      }
    } catch (error) {
      console.error(error);
      setStatusMessage("error", getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setExistingDocName(null);
    setMenuData({
      ...emptyMenuData,
      ngay_thuc_don: menuData.ngay_thuc_don || getToday(),
    });
    setStatusMessage("success", "Đã làm mới form.");
  };

  const openImportFile = () => {
    fileInputRef.current?.click();
  };

  const handleImportFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) return;

    setImportLoading(true);

    try {
      const data = await file.arrayBuffer();

      const workbook = XLSX.read(data, {
        type: "array",
        cellDates: true,
      });

      const firstSheetName = workbook.SheetNames[0];

      if (!firstSheetName) {
        throw new Error("File không có sheet dữ liệu.");
      }

      const worksheet = workbook.Sheets[firstSheetName];

      const rows = parseWorksheetToImportRows(worksheet);
      const error = validateImportRows(rows);

      if (error) {
        setPreviewRows([]);
        setShowPreview(false);
        setStatusMessage("error", error);
        return;
      }

      setPreviewRows(rows);
      setPreviewFileName(file.name);
      setShowPreview(true);
      setStatusMessage(
        "warning",
        `Đã đọc file: ${file.name}. Vui lòng kiểm tra dữ liệu trước khi lưu.`
      );
    } catch (error) {
      console.error("Read import file error:", error);
      setStatusMessage(
        "error",
        error?.message || "Không đọc được file. Vui lòng kiểm tra lại template Excel."
      );
    } finally {
      setImportLoading(false);
    }
  };

  const confirmImport = async () => {
    if (!previewRows.length) {
      setStatusMessage("error", "Không có dữ liệu import.");
      return;
    }

    const employee = getEmployeeFromStorage();
    const items = mapRowsForSaving(previewRows);

    setImportLoading(true);

    try {
      const response = await frappe.post(SAVE_WEEKLY_MENU_METHOD, {
        items: JSON.stringify(items), 
        ma_nv_nguoi_sua: employee.ma_nv || "",
      });

      const result = response.data?.message || {};
      const savedCount = result.count || result.items?.length || items.length;

      setShowPreview(false);
      setPreviewRows([]);
      setStatusMessage("success", `Import thành công ${savedCount} ngày thực đơn.`);

      await loadExistingMenu(menuData.ngay_thuc_don);
    } catch (error) {
      console.error(error);
      setStatusMessage("error", getErrorMessage(error));
    } finally {
      setImportLoading(false);
    }
  };

  const statusClass = {
    success: "bg-green-100 text-green-700 border-green-200",
    warning: "bg-yellow-100 text-yellow-700 border-yellow-200",
    info: "bg-blue-100 text-blue-700 border-blue-200",
    error: "bg-red-100 text-red-700 border-red-200",
  };

  return (
    <div className="max-w-5xl mx-auto">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow-lg p-6 border-t-4 border-orange-500"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 border-b pb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              Quản Lý Thực Đơn Theo Ngày
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {existingDocName
                ? `Đang cập nhật: ${existingDocName}`
                : "Tạo thực đơn mới theo ngày"}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">
              Chọn ngày:
            </label>
            <input
              type="date"
              name="ngay_thuc_don"
              value={menuData.ngay_thuc_don}
              onChange={handleInputChange}
              className="border border-gray-300 rounded-md p-2 focus:ring-orange-500 focus:border-orange-500 font-semibold text-blue-700 bg-blue-50"
              required
            />
          </div>
        </div>

        {status.message && (
          <div
            className={`mb-6 p-3 rounded-md border text-sm font-medium ${
              statusClass[status.type] || statusClass.info
            }`}
          >
            {status.message}
          </div>
        )}

        {loadingExisting && (
          <div className="mb-6 p-3 rounded-md bg-blue-50 text-blue-700 border border-blue-100 text-sm font-medium">
            Đang kiểm tra thực đơn đã tồn tại...
          </div>
        )}

        {importLoading && (
          <div className="mb-6 p-3 rounded-md bg-blue-50 text-blue-700 border border-blue-100 text-sm font-medium">
            Đang xử lý import...
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Ca ngày lựa chọn 1
              </label>
              <input
                type="text"
                name="thuc_don_ca_ngay_lc1"
                value={menuData.thuc_don_ca_ngay_lc1}
                onChange={handleInputChange}
                placeholder="VD: Cơm sườn, canh chua..."
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-orange-500 focus:border-orange-500"
              />
            </div>

            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Ca ngày lựa chọn 2
              </label>
              <input
                type="text"
                name="thuc_don_ca_ngay_lc2"
                value={menuData.thuc_don_ca_ngay_lc2}
                onChange={handleInputChange}
                placeholder="VD: Bún bò Huế..."
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-orange-500 focus:border-orange-500"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Ca 2
              </label>
              <input
                type="text"
                name="thuc_don_ca2"
                value={menuData.thuc_don_ca2}
                onChange={handleInputChange}
                placeholder="VD: Cơm gà, rau xào..."
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-orange-500 focus:border-orange-500"
              />
            </div>

            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Kíp đêm
              </label>
              <input
                type="text"
                name="thuc_don_kip_dem"
                value={menuData.thuc_don_kip_dem}
                onChange={handleInputChange}
                placeholder="VD: Mì xào, trứng..."
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-orange-500 focus:border-orange-500"
              />
            </div>

            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Bữa phụ
              </label>
              <input
                type="text"
                name="thuc_don_bua_phu"
                value={menuData.thuc_don_bua_phu}
                onChange={handleInputChange}
                placeholder="VD: Bánh mì, sữa..."
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-orange-500 focus:border-orange-500"
              />
            </div>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleImportFileChange}
          className="hidden"
        />

        <div className="flex flex-col md:flex-row md:items-center md:justify-end gap-3 pt-4 border-t">
          <button
            type="button"
            onClick={openImportFile}
            disabled={loading || loadingExisting || importLoading}
            className="px-6 py-3 rounded-lg font-bold text-white bg-blue-600 hover:bg-blue-700 transition-all disabled:opacity-60"
          >
            Import tuần
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={loading || importLoading}
            className="px-6 py-3 rounded-lg font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-all disabled:opacity-60"
          >
            Làm mới
          </button>

          <button
            type="submit"
            disabled={loading || loadingExisting || importLoading}
            className={`px-8 py-3 rounded-lg font-bold text-white shadow-md transition-all ${
              loading || loadingExisting || importLoading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-orange-600 hover:bg-orange-700 hover:shadow-lg"
            }`}
          >
            {loading
              ? "Đang lưu..."
              : existingDocName
              ? "Cập nhật thực đơn"
              : "Lưu thực đơn"}
          </button>
        </div>
      </form>

      {showPreview && (
        <ImportPreviewModal
          rows={previewRows}
          fileName={previewFileName}
          title={previewTitle}
          loading={importLoading}
          onClose={() => setShowPreview(false)}
          onConfirm={confirmImport}
        />
      )}
    </div>
  );
};

const ImportPreviewModal = ({
  rows,
  fileName,
  title,
  loading,
  onClose,
  onConfirm,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-6xl overflow-hidden rounded-xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b p-4">
          <div>
            <h3 className="text-xl font-bold text-gray-900">
              Xác nhận import thực đơn tuần
            </h3>
            <p className="mt-1 text-sm text-gray-500">{title}</p>
            <p className="mt-1 text-xs text-gray-400">File: {fileName}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded bg-gray-100 px-3 py-1 text-gray-700 hover:bg-gray-200 disabled:opacity-50"
          >
            Đóng
          </button>
        </div>

        <div className="max-h-[60vh] overflow-auto p-4">
          <table className="min-w-full border-collapse rounded-lg border border-gray-200">
            <thead className="bg-orange-100">
              <tr>
                <th className="whitespace-nowrap px-3 py-3 text-left text-sm font-bold text-gray-900">
                  Ngày thực đơn
                </th>
                {MENU_FIELDS.map((item) => (
                  <th
                    key={item.field}
                    className="whitespace-nowrap px-3 py-3 text-left text-sm font-bold text-gray-900"
                  >
                    {item.label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {rows.map((row) => (
                <tr key={row.ngay_thuc_don} className="border-t border-gray-200">
                  <td className="whitespace-nowrap px-3 py-3 text-sm font-semibold text-gray-900">
                    {row.ngay_thuc_don}
                  </td>

                  {MENU_FIELDS.map((item) => (
                    <td
                      key={item.field}
                      className="min-w-[180px] px-3 py-3 text-sm text-gray-700"
                    >
                      {row[item.field] || "-"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end gap-3 border-t p-4">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded bg-gray-100 px-5 py-2 font-semibold text-gray-700 hover:bg-gray-200 disabled:opacity-50"
          >
            Hủy
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`rounded px-5 py-2 font-semibold text-white ${
              loading
                ? "cursor-not-allowed bg-gray-400"
                : "bg-orange-600 hover:bg-orange-700"
            }`}
          >
            {loading ? "Đang import..." : "Xác nhận lưu cả tuần"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MenuForm;
