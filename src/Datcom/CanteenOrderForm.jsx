import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import OrderHeader from "./OrderHeader";
import ShiftBlock from "./ShiftBlock";
import OrderList from "./OrderList";
import MenuForm from "./MenuForm";

const frappe = axios.create({
  baseURL: "https://apps.htmp.vn:444/api",
  headers: {
    "Content-Type": "application/json",
    Authorization: "token 1c6c1800fe02123:728304d81036733",
  },
});

const DAT_COM_DOCTYPE = "Dat com";
const THUC_DON_DOCTYPE = "Thuc don theo ngay";

const PERMISSION_METHOD =
  "/method/ql_cong_viec_htmp.api.datcom.get_dat_com_permission_state";

const SAVE_DAT_COM_METHOD =
  "/method/ql_cong_viec_htmp.api.datcom.save_dat_com";

const DEPARTMENT_STATUS_METHOD =
  "/method/ql_cong_viec_htmp.api.datcom.get_dat_com_department_status";

const APP_HEADER_HEIGHT = 40;

const getTodayString = () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
};

const emptyPermission = {
  allow_order_date: true,
  message: "",
  ca_ngay: {
    allow_base: true,
    allow_adjust: false,
    locked: false,
    message: "",
  },
  ca2: {
    allow_base: true,
    allow_adjust: false,
    locked: false,
    message: "",
  },
  kip_dem: {
    allow_base: true,
    allow_adjust: false,
    locked: false,
    message: "",
  },
  bua_phu: {
    allow_base: true,
    allow_adjust: false,
    locked: false,
    message: "",
  },
  khach: {
    allow_base: true,
    allow_adjust: false,
    locked: false,
    message: "",
  },
};

const initialFormData = {
  ngay_can_dat: getTodayString(),
  bo_phan: "",

  thuc_don_ca_ngay_lc1: "",
  thuc_don_ca_ngay_lc2: "",
  thuc_don_ca2: "",
  thuc_don_kip_dem: "",
  thuc_don_bua_phu: "",

  ca_ngay_lc1: 0,
  ca_ngay_lc1_tang: 0,
  ca_ngay_lc1_giam: 0,

  ca_ngay_lc2: 0,
  ca_ngay_lc2_tang: 0,
  ca_ngay_lc2_giam: 0,

  ca2: 0,
  ca2_tang: 0,
  ca2_giam: 0,

  kip_dem: 0,
  kip_dem_tang: 0,
  kip_dem_giam: 0,

  bua_phu: 0,
  bua_phu_tang: 0,
  bua_phu_giam: 0,

  khach_thuong: 0,
  khach_thuong_tang: 0,
  khach_thuong_giam: 0,

  khach_vip: 0,
  khach_vip_tang: 0,
  khach_vip_giam: 0,

  hinh_thuc: "",
  tong_suat_an: 0,
};

const mainShiftConfigs = [
  {
    id: "ca_ngay_lc1",
    label: "Ca ngày lựa chọn 1",
    menuField: "thuc_don_ca_ngay_lc1",
    permissionGroup: "ca_ngay",
  },
  {
    id: "ca_ngay_lc2",
    label: "Ca ngày lựa chọn 2",
    menuField: "thuc_don_ca_ngay_lc2",
    permissionGroup: "ca_ngay",
  },
  {
    id: "ca2",
    label: "Ca 2",
    menuField: "thuc_don_ca2",
    permissionGroup: "ca2",
  },
  {
    id: "kip_dem",
    label: "Kíp đêm",
    menuField: "thuc_don_kip_dem",
    permissionGroup: "kip_dem",
  },
  {
    id: "bua_phu",
    label: "Bữa phụ",
    menuField: "thuc_don_bua_phu",
    permissionGroup: "bua_phu",
  },
];

const khachConfigs = [
  {
    id: "khach_thuong",
    label: "Khách thường",
    permissionGroup: "khach",
  },
  {
    id: "khach_vip",
    label: "Khách VIP",
    permissionGroup: "khach",
  },
];

const allShiftConfigs = [...mainShiftConfigs, ...khachConfigs];

const toNumber = (value) => Number(value || 0);

const getEmployeeFromStorage = () => {
  try {
    const employee = JSON.parse(localStorage.getItem("employee")) || {};

    return {
      ma_nv: employee.ma_nv || "",
      ho_va_ten: employee.ho_va_ten || "",
      bo_phan: employee.bo_phan || "",
      phong_ban: employee.phong_ban || "",
      chuc_danh: employee.chuc_danh || "",
    };
  } catch {
    return {
      ma_nv: "",
      ho_va_ten: "",
      bo_phan: "",
      phong_ban: "",
      chuc_danh: "",
    };
  }
};

const normalizeDepartment = (employee = {}) => {
  const phongBan = employee.phong_ban
    ?.replace(/^Phòng\s*/i, "")
    ?.toUpperCase()
    ?.trim();

  const boPhan = employee.bo_phan?.toLowerCase().trim();

  if (!phongBan && !boPhan) return "";

  if (phongBan === "SẢN XUẤT") {
    if (boPhan === "khuôn" || boPhan === "khuon") {
      return "KHUÔN";
    }

    if (boPhan === "kỹ thuật" || boPhan === "ky thuat") {
      return "KỸ THUẬT";
    }

    return "SẢN XUẤT";
  }

  if (boPhan === "bod office & nmd") {
    return "NEW MODEL";
  }

  return phongBan || employee.bo_phan || "";
};

const checkIsHCNS = () => {
  const employee = getEmployeeFromStorage();

  const boPhan = employee.bo_phan?.toLowerCase() || "";
  const phongBan = employee.phong_ban?.toLowerCase() || "";

  return (
    boPhan === "hcns" ||
    phongBan.includes("hành chính nhân sự") ||
    phongBan.includes("hanh chinh nhan su")
  );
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

const SidebarButton = ({ active, children, onClick, color = "blue" }) => {
  const activeClass =
    color === "orange"
      ? "bg-orange-600 text-white shadow-sm"
      : color === "indigo"
      ? "bg-indigo-600 text-white shadow-sm"
      : "bg-blue-600 text-white shadow-sm";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-xl px-4 py-3 text-left text-sm font-bold transition-all ${
        active ? activeClass : "bg-gray-100 text-gray-700 hover:bg-gray-200"
      }`}
    >
      {children}
    </button>
  );
};




const MissingDepartmentsNotice = ({
  loading,
  error,
  missingDepartments,
  onReload,
}) => {
  if (loading) {
    return (
      <div className="mt-4 flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700">
        Đang kiểm tra bộ phận chưa đặt cơm...
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
        {error}
      </div>
    );
  }

  if (!missingDepartments.length) {
    return (
      <div className="mt-4 flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm">
        <div className="flex items-center gap-2 font-semibold text-green-700">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-green-500 text-xs font-black text-white">
            ✓
          </span>
          Tất cả bộ phận đã đặt cơm
        </div>

        <button
          type="button"
          onClick={onReload}
          className="text-xs font-bold text-green-700 hover:underline"
        >
          Kiểm tra lại
        </button>
      </div>
    );
  }

  const departmentNames = missingDepartments
    .map((item) => item.department)
    .filter(Boolean)
    .join(", ");

  return (
    <div className="mt-4 flex flex-col gap-2 rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 text-sm md:flex-row md:items-start md:justify-between">
      <div className="flex min-w-0 flex-1 items-start gap-2 text-orange-800">
        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-400 text-xs font-black text-white">
          !
        </span>

        <span className="whitespace-normal break-words leading-6">
          <span className="font-semibold">Bộ phận chưa đặt cơm: </span>
          <span className="font-bold">{departmentNames}</span>
        </span>
      </div>

      <button
        type="button"
        onClick={onReload}
        className="shrink-0 text-xs font-bold text-orange-700 hover:underline"
      >
        Kiểm tra lại
      </button>
    </div>
  );
};

const CanteenOrderForm = () => {
  const contentRef = useRef(null);

  const [activeTab, setActiveTab] = useState("order");
  const [isHCNS, setIsHCNS] = useState(false);

  const [loading, setLoading] = useState(false);
  const [menuLoading, setMenuLoading] = useState(false);
  const [permissionLoading, setPermissionLoading] = useState(false);
  const [existingDocName, setExistingDocName] = useState(null);

  const [message, setMessage] = useState("");
  const [menu, setMenu] = useState({});
  const [permissionState, setPermissionState] = useState(emptyPermission);
  const [formData, setFormData] = useState(initialFormData);

  const [departmentStatusLoading, setDepartmentStatusLoading] = useState(false);
  const [departmentStatusError, setDepartmentStatusError] = useState("");
  const [departmentStatus, setDepartmentStatus] = useState({
    total_departments: 0,
    placed_count: 0,
    missing_departments: [],
  });

  const localTotal = useMemo(() => {
    return allShiftConfigs.reduce((total, shift) => {
      const base = toNumber(formData[shift.id]);
      const tang = toNumber(formData[`${shift.id}_tang`]);
      const giam = toNumber(formData[`${shift.id}_giam`]);

      return total + base + tang - giam;
    }, 0);
  }, [formData]);

  const hasKhach = useMemo(() => {
    return (
      toNumber(formData.khach_thuong) > 0 ||
      toNumber(formData.khach_thuong_tang) > 0 ||
      toNumber(formData.khach_thuong_giam) > 0 ||
      toNumber(formData.khach_vip) > 0 ||
      toNumber(formData.khach_vip_tang) > 0 ||
      toNumber(formData.khach_vip_giam) > 0
    );
  }, [formData]);

  const isExistingOrder = Boolean(existingDocName);

  const isOrderDateAllowed = permissionState?.allow_order_date !== false;

  const isSaveDisabled =
    loading || permissionLoading || menuLoading || !isOrderDateAllowed;

  const scrollToTop = () => {
    setTimeout(() => {
      contentRef.current?.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }, 100);
  };

  const changeTab = (tabKey) => {
    setActiveTab(tabKey);
    scrollToTop();
  };

  const getPermissionByGroup = (group) => {
    return (
      permissionState?.[group] ||
      emptyPermission[group] || {
        allow_base: true,
        allow_adjust: false,
        locked: false,
        message: "",
      }
    );
  };

  const resetOrderDraftForDate = (dateValue, departmentValue) => {
    setExistingDocName(null);

    setFormData((prev) => ({
      ...initialFormData,
      ngay_can_dat: dateValue || prev.ngay_can_dat,
      bo_phan: departmentValue || prev.bo_phan,
      thuc_don_ca_ngay_lc1: prev.thuc_don_ca_ngay_lc1 || "",
      thuc_don_ca_ngay_lc2: prev.thuc_don_ca_ngay_lc2 || "",
      thuc_don_ca2: prev.thuc_don_ca2 || "",
      thuc_don_kip_dem: prev.thuc_don_kip_dem || "",
      thuc_don_bua_phu: prev.thuc_don_bua_phu || "",
    }));
  };

  const loadMenuByDate = async (dateValue) => {
    if (!dateValue) return;

    setMenuLoading(true);

    try {
      const response = await frappe.get(
        `/resource/${encodeURIComponent(THUC_DON_DOCTYPE)}`,
        {
          params: {
            filters: JSON.stringify([["ngay_thuc_don", "=", dateValue]]),
            fields: JSON.stringify([
              "name",
              "ngay_thuc_don",
              "thuc_don_ca_ngay_lc1",
              "thuc_don_ca_ngay_lc2",
              "thuc_don_ca2",
              "thuc_don_kip_dem",
              "thuc_don_bua_phu",
            ]),
            limit_page_length: 1,
          },
        }
      );

      const menuDoc = response.data?.data?.[0] || {};

      setMenu(menuDoc);
      setFormData((prev) => ({
        ...prev,
        thuc_don_ca_ngay_lc1: menuDoc.thuc_don_ca_ngay_lc1 || "",
        thuc_don_ca_ngay_lc2: menuDoc.thuc_don_ca_ngay_lc2 || "",
        thuc_don_ca2: menuDoc.thuc_don_ca2 || "",
        thuc_don_kip_dem: menuDoc.thuc_don_kip_dem || "",
        thuc_don_bua_phu: menuDoc.thuc_don_bua_phu || "",
      }));
    } catch (error) {
      console.error("Load menu error:", error);
      setMenu({});
    } finally {
      setMenuLoading(false);
    }
  };

  const loadPermissionState = async (dateValue) => {
    if (!dateValue) return;

    setPermissionLoading(true);

    try {
      const response = await frappe.get(PERMISSION_METHOD, {
        params: {
          ngay_can_dat: dateValue,
        },
      });

      setPermissionState(response.data?.message || emptyPermission);
    } catch (error) {
      console.error("Permission API error:", error.response || error);

      setPermissionState(emptyPermission);
      setMessage(
        "Chưa gọi được backend permission. FE đang tạm mở theo trạng thái mặc định."
      );
    } finally {
      setPermissionLoading(false);
    }
  };


  const loadDepartmentStatus = async (dateValue) => {
    const employee = getEmployeeFromStorage();

    if (!dateValue || !checkIsHCNS() || !employee.ma_nv) {
      setDepartmentStatus({
        total_departments: 0,
        placed_count: 0,
        missing_departments: [],
      });
      setDepartmentStatusError("");
      return;
    }

    setDepartmentStatusLoading(true);
    setDepartmentStatusError("");

    try {
      const response = await frappe.get(DEPARTMENT_STATUS_METHOD, {
        params: {
          ngay_can_dat: dateValue,
          ma_nv: employee.ma_nv || "",
          bo_phan: employee.bo_phan || "",
          phong_ban: employee.phong_ban || "",
        },
      });

      setDepartmentStatus(
        response.data?.message || {
          total_departments: 0,
          placed_count: 0,
          missing_departments: [],
        }
      );
    } catch (error) {
      console.error("Load department status error:", error.response || error);
      setDepartmentStatusError(getErrorMessage(error));
    } finally {
      setDepartmentStatusLoading(false);
    }
  };

  const loadExistingOrder = async (dateValue, departmentValue) => {
    if (!dateValue || !departmentValue) {
      resetOrderDraftForDate(dateValue, departmentValue);
      return;
    }

    try {
      const response = await frappe.get(
        `/resource/${encodeURIComponent(DAT_COM_DOCTYPE)}`,
        {
          params: {
            filters: JSON.stringify([
              ["ngay_can_dat", "=", dateValue],
              ["bo_phan", "=", departmentValue],
            ]),
            fields: JSON.stringify(["*"]),
            limit_page_length: 1,
          },
        }
      );

      const existing = response.data?.data?.[0];

      if (!existing) {
        resetOrderDraftForDate(dateValue, departmentValue);
        setMessage("");
        return;
      }

      setExistingDocName(existing.name);
      setFormData((prev) => ({
        ...prev,
        ...existing,
        ngay_can_dat: dateValue,
        bo_phan: departmentValue,
      }));

      setMessage(
        "Đã tìm thấy đơn gốc đã lưu. Số gốc bị khóa, bạn chỉ được cập nhật tăng/giảm theo khung giờ."
      );
      scrollToTop();
    } catch (error) {
      console.error("Load existing order error:", error);
      resetOrderDraftForDate(dateValue, departmentValue);
    }
  };

  useEffect(() => {
    const employee = getEmployeeFromStorage();
    const department = normalizeDepartment(employee);

    setIsHCNS(checkIsHCNS());

    setFormData((prev) => ({
      ...prev,
      bo_phan: department,
    }));
  }, []);

  useEffect(() => {
    loadMenuByDate(formData.ngay_can_dat);
    loadPermissionState(formData.ngay_can_dat);
  }, [formData.ngay_can_dat]);

  useEffect(() => {
    if (isHCNS) {
      loadDepartmentStatus(formData.ngay_can_dat);
    }
  }, [isHCNS, formData.ngay_can_dat]);

  useEffect(() => {
    loadExistingOrder(formData.ngay_can_dat, formData.bo_phan);
  }, [formData.ngay_can_dat, formData.bo_phan]);

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      tong_suat_an: localTotal,
    }));
  }, [localTotal]);

  useEffect(() => {
    if (!hasKhach && formData.hinh_thuc) {
      setFormData((prev) => ({
        ...prev,
        hinh_thuc: "",
      }));
    }
  }, [hasKhach, formData.hinh_thuc]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const saveByBackendMethod = async () => {
    const employee = getEmployeeFromStorage();
    const department = normalizeDepartment(employee);

    const payload = {
      ...formData,
      ma_nv_nguoi_dat: employee.ma_nv,
      nguoi_dat: employee.ho_va_ten,
      bo_phan_nguoi_dat: department,
      bo_phan: department,
    };

    if (existingDocName) {
      payload.name = existingDocName;
    } else {
      delete payload.name;
    }

    if (!hasKhach) {
      payload.hinh_thuc = "";
    }

    const response = await frappe.post(SAVE_DAT_COM_METHOD, {
      doc: payload,
    });

    return response.data.message;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isOrderDateAllowed) {
      setMessage(permissionState?.message || "Ngày đặt không hợp lệ.");
      scrollToTop();
      return;
    }

    if (!formData.bo_phan) {
      setMessage("Không xác định được bộ phận từ tài khoản đăng nhập.");
      scrollToTop();
      return;
    }

    if (hasKhach && !formData.hinh_thuc) {
      setMessage("Có suất khách thì vui lòng chọn hình thức phục vụ khách.");
      scrollToTop();
      return;
    }

    setLoading(true);
    setMessage("");

    const wasUpdating = Boolean(existingDocName);

    try {
      const result = await saveByBackendMethod();

      if (result?.name) {
        setExistingDocName(result.name);
      }

      if (result?.doc) {
        setFormData((prev) => ({
          ...prev,
          ...result.doc,
        }));

        if (result.doc.name) {
          setExistingDocName(result.doc.name);
        }
      }

      setMessage(
        wasUpdating
          ? "Đã cập nhật tăng/giảm thành công. Số gốc đã lưu vẫn được giữ nguyên."
          : "Đã lưu số gốc thành công. Từ giờ không sửa số gốc nữa, chỉ cập nhật tăng/giảm theo khung giờ."
      );

      if (isHCNS) {
        loadDepartmentStatus(formData.ngay_can_dat);
      }

      scrollToTop();
    } catch (error) {
      console.error("Save Dat Com error data:", error.response?.data);
      console.error("Save Dat Com full error:", error);

      setMessage(getErrorMessage(error));
      scrollToTop();
    } finally {
      setLoading(false);
    }
  };

  const resetQuantityFields = () => {
    setMessage("");
    loadExistingOrder(formData.ngay_can_dat, formData.bo_phan);
    scrollToTop();
  };


  const renderShiftBlock = (shift) => {
    const permission = getPermissionByGroup(shift.permissionGroup);
    const baseLockedAfterCreate = isExistingOrder;
    const baseLockedMessage = baseLockedAfterCreate
      ? "Đơn đã đặt gốc nên không được sửa số gốc, chỉ được báo tăng/giảm trong khung giờ cho phép."
      : "";

    return (
      <ShiftBlock
        key={shift.id}
        shiftId={shift.id}
        label={shift.label}
        menuText={shift.menuField ? menu[shift.menuField] || "" : undefined}
        baseValue={formData[shift.id] ?? ""}
        tangValue={formData[`${shift.id}_tang`] ?? ""}
        giamValue={formData[`${shift.id}_giam`] ?? ""}
        onChange={handleInputChange}
        showBase={permission.allow_base && !baseLockedAfterCreate}
        showAdjust={permission.allow_adjust}
        disabled={loading || permission.locked || !isOrderDateAllowed}
        message={""}
      />
    );
  };

  const renderNoMenuPermission = () => {
    return (
      <div>
        <h2 className="text-xl font-bold text-red-600">
          Bạn không có quyền lên thực đơn
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Chức năng này chỉ dành cho HCNS.
        </p>
      </div>
    );
  };

  const renderOrderForm = () => {
    return (
      <form onSubmit={handleSubmit} className="w-full space-y-5">
        <div className="border-b border-gray-300 pb-4">
          <h2 className="text-2xl font-bold text-gray-800">
            Đặt Cơm Nhà Máy
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {existingDocName
              ? `Đang cập nhật đơn: ${existingDocName}`
              : "Tạo đơn đặt cơm mới"}
          </p>
        </div>


        {isHCNS && (
          <MissingDepartmentsNotice
            loading={departmentStatusLoading}
            error={departmentStatusError}
            missingDepartments={departmentStatus.missing_departments || []}
            onReload={() => loadDepartmentStatus(formData.ngay_can_dat)}
          />
        )}

        {permissionState?.message && (
          <div
            className={`rounded border p-3 text-sm font-medium ${
              isOrderDateAllowed
                ? "border-blue-100 bg-blue-50 text-blue-700"
                : "border-red-100 bg-red-50 text-red-700"
            }`}
          >
            {permissionState.message}
          </div>
        )}

        {message && (
          <div
            className={`rounded border p-3 text-sm font-medium ${
              message.includes("thành công")
                ? "border-green-100 bg-green-50 text-green-700"
                : "border-yellow-100 bg-yellow-50 text-yellow-700"
            }`}
          >
            {message}
          </div>
        )}

        <OrderHeader
          ngay_can_dat={formData.ngay_can_dat}
          bo_phan={formData.bo_phan}
          onChange={handleInputChange}
          disabled={loading}
        />


        <section>
          <h3 className="mb-4 rounded bg-gray-100 p-2 text-lg font-semibold text-gray-800">
            Thông tin số lượng suất ăn
          </h3>

          {menuLoading && (
            <div className="mb-4 text-sm text-blue-600">
              Đang tải thực đơn theo ngày...
            </div>
          )}

          {permissionLoading && (
            <div className="mb-4 text-sm text-blue-600">
              Đang kiểm tra khung giờ đặt cơm...
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {mainShiftConfigs.map(renderShiftBlock)}
          </div>
        </section>

        <section>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {khachConfigs.map(renderShiftBlock)}
          </div>

          <div className="mt-6">
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Hình thức phục vụ khách
            </label>

            <select
              name="hinh_thuc"
              value={formData.hinh_thuc || ""}
              onChange={handleInputChange}
              disabled={loading || !isOrderDateAllowed}
              className="w-full rounded-md border border-gray-300 bg-white p-2 focus:border-blue-500 focus:ring-blue-500 disabled:bg-gray-100"
            >
              <option value="">-- Chọn hình thức --</option>
              <option value="Ăn cùng BGD">Ăn cùng BGD</option>
              <option value="Ăn nhà hàng">Ăn nhà hàng</option>
              <option value="Ăn cơm Nhật">Ăn cơm Nhật</option>
              <option value="Ăn ở Canteen">Ăn ở Canteen</option>
              <option value="Khác">Khác</option>
            </select>

            <p className="mt-1 text-xs text-gray-500">
              Chỉ cần chọn khi có khách thường hoặc khách VIP.
            </p>
          </div>
        </section>

        <div className="flex items-center justify-between rounded-lg border border-orange-200 bg-orange-50 p-4">
          <span className="text-lg font-bold text-gray-800">
            Tổng số suất ăn dự kiến:
          </span>
          <span className="text-3xl font-black text-orange-600">
            {localTotal}
          </span>
        </div>

        <div className="flex items-center gap-4 pb-10">
          <button
            type="submit"
            disabled={isSaveDisabled}
            className={`rounded-md px-8 py-3 font-bold text-white transition-colors ${
              isSaveDisabled
                ? "cursor-not-allowed bg-gray-400"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading
              ? "Đang lưu..."
              : existingDocName
              ? "Cập nhật đơn"
              : "Lưu dữ liệu"}
          </button>

          <button
            type="button"
            onClick={resetQuantityFields}
            className="rounded-md bg-gray-200 px-6 py-3 font-bold text-gray-700 transition-colors hover:bg-gray-300"
          >
            Làm mới form
          </button>
        </div>
      </form>
    );
  };

  const renderContent = () => {
    if (activeTab === "menu") {
      return isHCNS ? <MenuForm /> : renderNoMenuPermission();
    }

    if (activeTab === "list") {
      return <OrderList canManage={isHCNS} />;
    }

    return renderOrderForm();
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900">
      <aside
        style={{
          top: APP_HEADER_HEIGHT,
          height: `calc(100vh - ${APP_HEADER_HEIGHT}px)`,
        }}
        className="fixed left-0 z-30 w-60 border-r border-gray-200 bg-white px-3 py-4 shadow-sm"
      >
        <div className="mb-4 px-2">
          <div className="text-lg font-black text-gray-800">HTMP</div>
          <div className="text-xs text-gray-500">App đặt cơm</div>
        </div>

        <nav className="space-y-2">
          <SidebarButton
            active={activeTab === "order"}
            onClick={() => changeTab("order")}
          >
            Đặt cơm
          </SidebarButton>

          <SidebarButton
            active={activeTab === "menu"}
            color="orange"
            onClick={() => changeTab("menu")}
          >
            Lên thực đơn
          </SidebarButton>

          <SidebarButton
            active={activeTab === "list"}
            color="indigo"
            onClick={() => changeTab("list")}
          >
            Danh sách
          </SidebarButton>
        </nav>
      </aside>

      <main
        ref={contentRef}
        style={{
          height: `calc(100vh - ${APP_HEADER_HEIGHT}px)`,
        }}
        className="ml-60 overflow-y-auto px-4 py-4"
      >
        <div className="w-full">{renderContent()}</div>
      </main>
    </div>
  );
};

export default CanteenOrderForm;