import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";

const frappe = axios.create({
  baseURL: "https://apps.htmp.vn:444/api",
  headers: {
    "Content-Type": "application/json",
    Authorization: "token 1c6c1800fe02123:728304d81036733",
  },
});

const DAT_COM_DOCTYPE = "Dat com";
const SAVE_DAT_COM_METHOD =
  "/method/ql_cong_viec_htmp.api.datcom.save_dat_com";

const detailGroups = [
  {
    key: "caNgay",
    label: "Ca ngày",
    note: "Gồm LC1 và LC2",
    children: [
      {
        label: "LC1",
        base: "ca_ngay_lc1",
        tang: "ca_ngay_lc1_tang",
        giam: "ca_ngay_lc1_giam",
      },
      {
        label: "LC2",
        base: "ca_ngay_lc2",
        tang: "ca_ngay_lc2_tang",
        giam: "ca_ngay_lc2_giam",
      },
    ],
  },
  {
    key: "ca2",
    label: "Ca 2",
    base: "ca2",
    tang: "ca2_tang",
    giam: "ca2_giam",
  },
  {
    key: "kipDem",
    label: "Kíp đêm",
    base: "kip_dem",
    tang: "kip_dem_tang",
    giam: "kip_dem_giam",
  },
  {
    key: "buaPhu",
    label: "Bữa phụ",
    base: "bua_phu",
    tang: "bua_phu_tang",
    giam: "bua_phu_giam",
  },
  {
    key: "khachVip",
    label: "Khách VIP",
    base: "khach_vip",
    tang: "khach_vip_tang",
    giam: "khach_vip_giam",
  },
  {
    key: "khachThuong",
    label: "Khách thường",
    base: "khach_thuong",
    tang: "khach_thuong_tang",
    giam: "khach_thuong_giam",
  },
];

const editSections = [
  {
    title: "Ca ngày LC1",
    fields: [
      { label: "Gốc", name: "ca_ngay_lc1" },
      { label: "Tăng", name: "ca_ngay_lc1_tang" },
      { label: "Giảm", name: "ca_ngay_lc1_giam" },
    ],
  },
  {
    title: "Ca ngày LC2",
    fields: [
      { label: "Gốc", name: "ca_ngay_lc2" },
      { label: "Tăng", name: "ca_ngay_lc2_tang" },
      { label: "Giảm", name: "ca_ngay_lc2_giam" },
    ],
  },
  {
    title: "Ca 2",
    fields: [
      { label: "Gốc", name: "ca2" },
      { label: "Tăng", name: "ca2_tang" },
      { label: "Giảm", name: "ca2_giam" },
    ],
  },
  {
    title: "Kíp đêm",
    fields: [
      { label: "Gốc", name: "kip_dem" },
      { label: "Tăng", name: "kip_dem_tang" },
      { label: "Giảm", name: "kip_dem_giam" },
    ],
  },
  {
    title: "Bữa phụ",
    fields: [
      { label: "Gốc", name: "bua_phu" },
      { label: "Tăng", name: "bua_phu_tang" },
      { label: "Giảm", name: "bua_phu_giam" },
    ],
  },
  {
    title: "Khách thường",
    fields: [
      { label: "Gốc", name: "khach_thuong" },
      { label: "Tăng", name: "khach_thuong_tang" },
      { label: "Giảm", name: "khach_thuong_giam" },
    ],
  },
  {
    title: "Khách VIP",
    fields: [
      { label: "Gốc", name: "khach_vip" },
      { label: "Tăng", name: "khach_vip_tang" },
      { label: "Giảm", name: "khach_vip_giam" },
    ],
  },
];

const quantityItems = detailGroups.flatMap((group) =>
  group.children?.length ? group.children : [group]
);

const numberFields = quantityItems.flatMap((item) => [
  item.base,
  item.tang,
  item.giam,
]);

const orderFields = [
  "name",
  "ngay_can_dat",
  "bo_phan",
  "ma_nv_nguoi_dat",
  "nguoi_dat",
  "bo_phan_nguoi_dat",
  ...numberFields,
  "hinh_thuc",
  "tong_suat_an",
  "modified",
];

const groupKeyByLabel = detailGroups.reduce((acc, group) => {
  acc[group.label] = group.key;
  return acc;
}, {});

const emptyColumnSummary = {
  caNgay: 0,
  ca2: 0,
  kipDem: 0,
  buaPhu: 0,
  khachVip: 0,
  khachThuong: 0,
  total: 0,
};

const getEmployeeFromStorage = () => {
  try {
    return JSON.parse(localStorage.getItem("employee")) || {};
  } catch {
    return {};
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
    if (boPhan === "khuôn" || boPhan === "khuon") return "KHUÔN";
    if (boPhan === "kỹ thuật" || boPhan === "ky thuat") return "KỸ THUẬT";
    return "SẢN XUẤT";
  }

  if (boPhan === "bod office & nmd") return "NEW MODEL";

  return phongBan || employee.bo_phan || "";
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

const toNumber = (value) => {
  const numberValue = Number(value || 0);
  return Number.isFinite(numberValue) ? numberValue : 0;
};

const calcGroup = (order, base, tang, giam) => {
  return toNumber(order[base]) + toNumber(order[tang]) - toNumber(order[giam]);
};

const calcTotal = (order) => {
  return quantityItems.reduce((total, item) => {
    return total + calcGroup(order, item.base, item.tang, item.giam);
  }, 0);
};

const formatDate = (dateValue) => {
  if (!dateValue) return "-";

  const parts = String(dateValue).split("-");
  if (parts.length !== 3) return dateValue;

  return `${parts[2]}/${parts[1]}/${parts[0]}`;
};

const getNguoiDatText = (order) => {
  if (!order?.nguoi_dat && !order?.ma_nv_nguoi_dat) return "-";

  return `${order.nguoi_dat || ""}${
    order.ma_nv_nguoi_dat ? ` / ${order.ma_nv_nguoi_dat}` : ""
  }`;
};

const normalizeEditOrder = (order) => {
  const next = { ...order };

  numberFields.forEach((field) => {
    next[field] = toNumber(next[field]);
  });

  next.hinh_thuc = next.hinh_thuc || "";

  return next;
};

const buildQuantityItem = (order, label, baseField, tangField, giamField) => {
  const base = toNumber(order[baseField]);
  const tang = toNumber(order[tangField]);
  const giam = toNumber(order[giamField]);

  return {
    label,
    base,
    tang,
    giam,
    final: base + tang - giam,
  };
};

const buildGroupValue = (order, group) => {
  if (group.children?.length) {
    const children = group.children.map((child) =>
      buildQuantityItem(order, child.label, child.base, child.tang, child.giam)
    );

    return {
      label: group.label,
      note: group.note || "",
      children,
      base: children.reduce((sum, item) => sum + item.base, 0),
      tang: children.reduce((sum, item) => sum + item.tang, 0),
      giam: children.reduce((sum, item) => sum + item.giam, 0),
      final: children.reduce((sum, item) => sum + item.final, 0),
    };
  }

  return buildQuantityItem(order, group.label, group.base, group.tang, group.giam);
};

const getOrderSummary = (order) => {
  const groups = detailGroups.map((group) => buildGroupValue(order, group));

  const base = groups.reduce((sum, group) => sum + group.base, 0);
  const tang = groups.reduce((sum, group) => sum + group.tang, 0);
  const giam = groups.reduce((sum, group) => sum + group.giam, 0);
  const final = base + tang - giam;

  return {
    groups,
    base,
    tang,
    giam,
    final: toNumber(order.tong_suat_an) || final,
  };
};

const summaryToRowMap = (summary) => {
  return summary.groups.reduce((acc, item) => {
    const key = groupKeyByLabel[item.label];
    if (key) acc[key] = item;
    return acc;
  }, {});
};

const getOrdersColumnSummary = (orders = []) => {
  return orders.reduce((total, order) => {
    const summary = getOrderSummary(order);
    const rowMap = summaryToRowMap(summary);

    return {
      caNgay: total.caNgay + toNumber(rowMap.caNgay?.final),
      ca2: total.ca2 + toNumber(rowMap.ca2?.final),
      kipDem: total.kipDem + toNumber(rowMap.kipDem?.final),
      buaPhu: total.buaPhu + toNumber(rowMap.buaPhu?.final),
      khachVip: total.khachVip + toNumber(rowMap.khachVip?.final),
      khachThuong: total.khachThuong + toNumber(rowMap.khachThuong?.final),
      total: total.total + toNumber(summary.final),
    };
  }, emptyColumnSummary);
};

const uniq = (items = []) =>
  Array.from(new Set(items.filter((item) => String(item || "").trim())));

const mergeOrdersByDepartmentDate = (orders = []) => {
  const map = new Map();

  orders.forEach((order) => {
    const key = `${order.ngay_can_dat || ""}__${order.bo_phan || ""}`;
    const person = getNguoiDatText(order);

    if (!map.has(key)) {
      const next = {
        ...order,
        merged_key: key,
        merged_count: 1,
        merged_names: [order.name].filter(Boolean),
        merged_people: person === "-" ? [] : [person],
      };

      numberFields.forEach((field) => {
        next[field] = toNumber(next[field]);
      });

      next.tong_suat_an = calcTotal(next);
      map.set(key, next);
      return;
    }

    const current = map.get(key);

    numberFields.forEach((field) => {
      current[field] = toNumber(current[field]) + toNumber(order[field]);
    });

    current.tong_suat_an = calcTotal(current);
    current.merged_count = toNumber(current.merged_count) + 1;
    current.merged_names = uniq([...(current.merged_names || []), order.name]);

    if (person !== "-") {
      current.merged_people = uniq([...(current.merged_people || []), person]);
    }

    if (String(order.modified || "") > String(current.modified || "")) {
      current.modified = order.modified;
    }
  });

  return Array.from(map.values()).sort((a, b) => {
    const dateCompare = String(b.ngay_can_dat || "").localeCompare(
      String(a.ngay_can_dat || "")
    );

    if (dateCompare !== 0) return dateCompare;

    return String(a.bo_phan || "").localeCompare(String(b.bo_phan || ""));
  });
};

const OrderList = ({ canManage = false }) => {
  const employee = useMemo(() => getEmployeeFromStorage(), []);
  const currentDepartment = useMemo(
    () => normalizeDepartment(employee),
    [employee]
  );

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingName, setDeletingName] = useState("");
  const [error, setError] = useState("");
  const [selectedDate, setSelectedDate] = useState("");

  const [detailOrder, setDetailOrder] = useState(null);

  const [editingOrder, setEditingOrder] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    const filters = [];

    if (selectedDate) {
      filters.push(["ngay_can_dat", "=", selectedDate]);
    }

    if (!canManage && currentDepartment) {
      filters.push(["bo_phan", "=", currentDepartment]);
    }

    const pageSize = 500;
    let start = 0;
    let allOrders = [];

    try {
      while (true) {
        const response = await frappe.get(
          `/resource/${encodeURIComponent(DAT_COM_DOCTYPE)}`,
          {
            params: {
              fields: JSON.stringify(orderFields),
              filters: JSON.stringify(filters),
              order_by: "ngay_can_dat desc, modified desc",
              limit_start: start,
              limit_page_length: pageSize,
            },
          }
        );

        const data = response.data?.data || [];
        allOrders = [...allOrders, ...data];

        if (data.length < pageSize) break;

        start += pageSize;
      }

      setOrders(allOrders);
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err) || "Không thể tải dữ liệu.");
    } finally {
      setLoading(false);
    }
  }, [canManage, currentDepartment, selectedDate]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleDelete = async (order) => {
    if (!canManage) {
      alert("Bạn không có quyền xóa đơn đặt cơm.");
      return;
    }

    const names = order?.merged_names?.length ? order.merged_names : [order?.name];
    const validNames = names.filter(Boolean);

    if (!validNames.length) return;

    const message =
      validNames.length > 1
        ? `Dòng này đang gộp ${validNames.length} đơn cùng ngày/bộ phận. Bạn có chắc muốn xóa tất cả không?`
        : `Bạn có chắc chắn muốn xóa đơn ${validNames[0]} không?`;

    if (!window.confirm(message)) return;

    const deleteKey = order.merged_key || order.name;
    setDeletingName(deleteKey);

    try {
      await Promise.all(
        validNames.map((name) =>
          frappe.delete(
            `/resource/${encodeURIComponent(DAT_COM_DOCTYPE)}/${encodeURIComponent(
              name
            )}`
          )
        )
      );

      setOrders((prev) => prev.filter((item) => !validNames.includes(item.name)));
      alert("Đã xóa thành công!");
    } catch (err) {
      console.error(err);
      alert(getErrorMessage(err) || "Không thể xóa đơn.");
    } finally {
      setDeletingName("");
    }
  };

  const openEditModal = (order) => {
    if (!canManage) {
      alert("Bạn không có quyền sửa đơn đặt cơm.");
      return;
    }

    if ((order.merged_names || []).length > 1) {
      alert(
        "Dòng này đang gộp nhiều đơn cùng ngày/bộ phận. Vui lòng xử lý dữ liệu trùng ở backend hoặc xóa bớt đơn trùng trước khi sửa."
      );
      return;
    }

    setEditingOrder(order);
    setEditForm(normalizeEditOrder(order));
  };

  const closeEditModal = () => {
    if (savingEdit) return;

    setEditingOrder(null);
    setEditForm({});
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveEdit = async () => {
    if (!canManage) {
      alert("Bạn không có quyền sửa đơn đặt cơm.");
      return;
    }

    if (!editForm?.name) {
      alert("Không tìm thấy đơn cần sửa.");
      return;
    }

    const currentEmployee = getEmployeeFromStorage();

    setSavingEdit(true);

    try {
      const payload = {
        ...editForm,
        tong_suat_an: calcTotal(editForm),

        ma_nv_nguoi_dat: editForm.ma_nv_nguoi_dat || "",
        nguoi_dat: editForm.nguoi_dat || "",
        bo_phan_nguoi_dat: editForm.bo_phan_nguoi_dat || "",

        ignore_time_permission: 1,
        ma_nv_nguoi_sua: currentEmployee.ma_nv || "",
      };

      const response = await frappe.post(SAVE_DAT_COM_METHOD, {
        doc: payload,
      });

      const savedDoc = response.data?.message?.doc;

      if (savedDoc) {
        setOrders((prev) =>
          prev.map((order) => (order.name === savedDoc.name ? savedDoc : order))
        );
      } else {
        await fetchOrders();
      }

      setEditingOrder(null);
      setEditForm({});
      alert("Cập nhật đơn thành công!");
    } catch (err) {
      console.error(err);
      alert(getErrorMessage(err) || "Không thể cập nhật đơn.");
    } finally {
      setSavingEdit(false);
    }
  };

  const groupedOrders = useMemo(() => mergeOrdersByDepartmentDate(orders), [orders]);
  const columnSummary = useMemo(
    () => getOrdersColumnSummary(groupedOrders),
    [groupedOrders]
  );

  const summaryLabel = selectedDate
    ? `Ngày ${formatDate(selectedDate)}`
    : canManage
    ? "Tất cả bộ phận"
    : "Bộ phận đang xem";

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-col gap-3 border-b border-gray-300 pb-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Danh sách đặt cơm
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            {canManage
              ? "HCNS đang xem tất cả đơn đặt cơm."
              : `Bạn đang xem đơn đặt cơm của bộ phận ${
                  currentDepartment || "-"
                }.`}
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            title="Lọc theo ngày"
          />

          {selectedDate && (
            <button
              type="button"
              onClick={() => setSelectedDate("")}
              disabled={loading}
              className="rounded bg-gray-100 px-3 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:text-gray-400"
            >
              Tất cả
            </button>
          )}

          <button
            type="button"
            onClick={fetchOrders}
            disabled={loading}
            className={`rounded px-4 py-2 font-semibold transition ${
              loading
                ? "cursor-not-allowed bg-gray-200 text-gray-400"
                : "bg-blue-100 text-blue-700 hover:bg-blue-200"
            }`}
          >
            {loading ? "Đang tải..." : "Làm mới"}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded border border-red-100 bg-red-50 p-3 font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="min-w-full border-collapse">
          <thead className="bg-orange-100">
            {!loading && groupedOrders.length > 0 && (
              <tr className="bg-blue-50">
                <th
                  colSpan="3"
                  className="whitespace-nowrap px-4 py-3 text-left text-sm font-black text-blue-800"
                >
                  Tổng sau điều chỉnh
                  <div className="mt-0.5 text-[11px] font-semibold text-blue-600">
                    {summaryLabel}
                  </div>
                </th>

                <TotalHeadCell value={columnSummary.caNgay} />
                <TotalHeadCell value={columnSummary.ca2} />
                <TotalHeadCell value={columnSummary.kipDem} />
                <TotalHeadCell value={columnSummary.buaPhu} />
                <TotalHeadCell value={columnSummary.khachVip} />
                <TotalHeadCell value={columnSummary.khachThuong} />

                <th className="px-4 py-3" />

                <th className="whitespace-nowrap px-4 py-3 text-center">
                  <div className="text-2xl font-black text-blue-700">
                    {columnSummary.total}
                  </div>
                  <div className="text-[11px] font-bold text-blue-600">
                    tổng suất
                  </div>
                </th>

                <th className="px-4 py-3" />
              </tr>
            )}

            <tr>
              <TableHead align="left">Ngày tháng</TableHead>
              <TableHead align="left">Người đặt</TableHead>
              <TableHead align="left">Bộ phận</TableHead>
              <TableHead>Ca ngày</TableHead>
              <TableHead>Ca 2</TableHead>
              <TableHead>Kíp đêm</TableHead>
              <TableHead>Bữa phụ</TableHead>
              <TableHead>Khách VIP</TableHead>
              <TableHead>Khách thường</TableHead>
              <TableHead align="left">Hình thức</TableHead>
              <TableHead>Tổng</TableHead>
              <TableHead>Thao tác</TableHead>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="12" className="px-6 py-6 text-center text-gray-500">
                  Đang tải dữ liệu...
                </td>
              </tr>
            ) : groupedOrders.length === 0 ? (
              <tr>
                <td colSpan="12" className="px-6 py-6 text-center text-gray-500">
                  Chưa có đơn đặt cơm nào.
                </td>
              </tr>
            ) : (
              groupedOrders.map((order) => {
                const summary = getOrderSummary(order);
                const rowMap = summaryToRowMap(summary);
                const deleteKey = order.merged_key || order.name;
                const isDeleting = deletingName === deleteKey;

                return (
                  <tr
                    key={deleteKey}
                    className="border-b border-gray-200 hover:bg-gray-50"
                  >
                    <TableCell align="left">
                      {formatDate(order.ngay_can_dat)}
                    </TableCell>

                    <TableCell align="left">
                      <div>{order.merged_people?.[0] || getNguoiDatText(order)}</div>

                      {order.merged_people?.length > 1 && (
                        <div className="mt-1 text-xs font-semibold text-orange-600">
                          +{order.merged_people.length - 1} người cùng bộ phận
                        </div>
                      )}

                      {(order.merged_count || 1) > 1 && (
                        <div className="mt-1 text-xs font-semibold text-blue-600">
                          Gộp {order.merged_count} đơn
                        </div>
                      )}
                    </TableCell>

                    <TableCell align="left" bold>
                      {order.bo_phan || "-"}
                    </TableCell>

                    <TableCell>
                      <SimpleQuantityCell value={rowMap.caNgay} />
                    </TableCell>
                    <TableCell>
                      <SimpleQuantityCell value={rowMap.ca2} />
                    </TableCell>
                    <TableCell>
                      <SimpleQuantityCell value={rowMap.kipDem} />
                    </TableCell>
                    <TableCell>
                      <SimpleQuantityCell value={rowMap.buaPhu} />
                    </TableCell>
                    <TableCell>
                      <SimpleQuantityCell value={rowMap.khachVip} />
                    </TableCell>
                    <TableCell>
                      <SimpleQuantityCell value={rowMap.khachThuong} />
                    </TableCell>

                    <TableCell align="left">{order.hinh_thuc || "-"}</TableCell>

                    <TableCell bold blue>
                      <div>{summary.final}</div>
                      {(summary.tang > 0 || summary.giam > 0) && (
                        <div className="mt-1 text-[11px] font-bold text-orange-600">
                          {summary.tang > 0 ? `+${summary.tang}` : ""}
                          {summary.tang > 0 && summary.giam > 0 ? " / " : ""}
                          {summary.giam > 0 ? `-${summary.giam}` : ""}
                        </div>
                      )}
                    </TableCell>

                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailOrder(order)}
                          className="rounded px-2 py-1 text-sm font-semibold text-blue-600 hover:bg-blue-50 hover:text-blue-800"
                          title="Xem chi tiết gốc/tăng/giảm"
                        >
                          Xem
                        </button>

                        {canManage && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditModal(order)}
                              className="rounded px-2 py-1 text-sm font-semibold text-indigo-600 hover:bg-indigo-50 hover:text-indigo-800"
                              title="Sửa đơn"
                            >
                              Sửa
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(order)}
                              disabled={isDeleting}
                              className={`rounded px-2 py-1 text-sm font-semibold ${
                                isDeleting
                                  ? "cursor-not-allowed text-gray-400"
                                  : "text-red-600 hover:bg-red-50 hover:text-red-800"
                              }`}
                              title="Xóa đơn"
                            >
                              {isDeleting ? "..." : "Xóa"}
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {detailOrder && (
        <DetailOrderModal
          order={detailOrder}
          summary={getOrderSummary(detailOrder)}
          onClose={() => setDetailOrder(null)}
        />
      )}

      {editingOrder && (
        <EditOrderModal
          order={editingOrder}
          form={editForm}
          saving={savingEdit}
          total={calcTotal(editForm)}
          onChange={handleEditChange}
          onClose={closeEditModal}
          onSave={handleSaveEdit}
        />
      )}
    </div>
  );
};

const SimpleQuantityCell = ({ value }) => {
  if (!value) return <span>-</span>;

  const hasAdjust = value.tang > 0 || value.giam > 0;

  return (
    <div className="text-center">
      <div className="text-base font-black text-gray-900">{value.final}</div>

      {hasAdjust ? (
        <div className="mt-1 inline-flex rounded-full bg-orange-100 px-2 py-0.5 text-[11px] font-bold text-orange-700">
          {value.tang > 0 ? `+${value.tang}` : ""}
          {value.tang > 0 && value.giam > 0 ? " / " : ""}
          {value.giam > 0 ? `-${value.giam}` : ""}
        </div>
      ) : (
        <div className="mt-1 text-[11px] font-semibold text-gray-400">
          Không đổi
        </div>
      )}
    </div>
  );
};

const DetailOrderModal = ({ order, summary, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-4xl overflow-hidden rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h3 className="text-xl font-black text-blue-700">
              Chi tiết đơn đặt cơm
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {formatDate(order.ngay_can_dat)} · {order.bo_phan || "-"} ·{" "}
              {getNguoiDatText(order)}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded px-3 py-1 text-2xl leading-none text-gray-500 hover:bg-gray-100 hover:text-gray-800"
            aria-label="Đóng"
          >
            ×
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          {order.merged_people?.length > 1 && (
            <div className="rounded-lg border border-orange-100 bg-orange-50 p-3 text-sm font-semibold text-orange-700">
              Dòng này đã gộp {order.merged_count} đơn cùng ngày/bộ phận:{" "}
              {order.merged_people.join(", ")}
            </div>
          )}

          <div className="text-base text-gray-900">
            Gốc đã lưu: <b>{summary.base} suất</b>
            <span className="px-2 text-gray-400">•</span>
            Tăng: <b>{summary.tang}</b>
            <span className="px-2 text-gray-400">•</span>
            Giảm: <b>{summary.giam}</b>
            <span className="px-2 text-gray-400">•</span>
            Tổng cuối: <b className="text-blue-700">{summary.final} suất</b>
          </div>

          <div className="text-base text-gray-900">
            {summary.base} gốc + {summary.tang} tăng - {summary.giam} giảm ={" "}
            <b className="text-blue-700">{summary.final} suất</b>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <table className="min-w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <DetailHead align="left">Loại suất</DetailHead>
                  <DetailHead>Gốc</DetailHead>
                  <DetailHead>Tăng</DetailHead>
                  <DetailHead>Giảm</DetailHead>
                  <DetailHead>Sau điều chỉnh</DetailHead>
                </tr>
              </thead>

              <tbody>
                {summary.groups.map((item) => (
                  <tr key={item.label} className="border-b border-gray-100">
                    <DetailCell align="left">{item.label}</DetailCell>
                    <DetailCell>{item.base}</DetailCell>
                    <DetailCell>{item.tang}</DetailCell>
                    <DetailCell>{item.giam}</DetailCell>
                    <DetailCell blue>{item.final}</DetailCell>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {order.merged_names?.length > 1 && (
            <div className="border-t border-gray-200 pt-3 text-xs text-gray-500">
              Mã đơn đã gộp: {order.merged_names.join(", ")}
            </div>
          )}

          <div className="border-t border-gray-200 pt-3 text-sm text-gray-500">
            Ghi chú: Ca ngày bao gồm LC1 và LC2. Bữa phụ đang đi theo khung giờ
            của kíp đêm.
          </div>
        </div>
      </div>
    </div>
  );
};

const TotalHeadCell = ({ value }) => {
  return (
    <th className="whitespace-nowrap px-4 py-3 text-center">
      <div className="text-xl font-black text-blue-700">{value}</div>
      <div className="text-[11px] font-bold text-blue-600">suất</div>
    </th>
  );
};

const TableHead = ({ children, align = "center" }) => {
  return (
    <th
      className={`whitespace-nowrap px-4 py-3 text-sm font-bold text-gray-900 ${
        align === "left" ? "text-left" : "text-center"
      }`}
    >
      {children}
    </th>
  );
};

const TableCell = ({
  children,
  align = "center",
  bold = false,
  blue = false,
}) => {
  return (
    <td
      className={`whitespace-nowrap px-4 py-4 text-sm ${
        align === "left" ? "text-left" : "text-center"
      } ${bold ? "font-semibold" : ""} ${
        blue ? "font-black text-blue-700" : "text-gray-900"
      }`}
    >
      {children}
    </td>
  );
};

const DetailHead = ({ children, align = "center" }) => {
  return (
    <th
      className={`whitespace-nowrap px-3 py-3 text-sm font-bold text-gray-900 ${
        align === "left" ? "text-left" : "text-center"
      }`}
    >
      {children}
    </th>
  );
};

const DetailCell = ({ children, align = "center", blue = false }) => {
  return (
    <td
      className={`whitespace-nowrap px-3 py-3 text-sm ${
        align === "left" ? "text-left" : "text-center"
      } ${blue ? "font-black text-blue-700" : "text-gray-900"}`}
    >
      {children}
    </td>
  );
};

const EditOrderModal = ({
  order,
  form,
  saving,
  total,
  onChange,
  onClose,
  onSave,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b p-4">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Sửa đơn đặt cơm</h3>
            <p className="text-sm text-gray-500">
              {order.name} · {formatDate(order.ngay_can_dat)} ·{" "}
              {order.bo_phan || "-"}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded bg-gray-100 px-3 py-1 text-gray-700 hover:bg-gray-200 disabled:opacity-50"
          >
            Đóng
          </button>
        </div>

        <div className="space-y-5 p-4">
          {editSections.map((section) => (
            <EditSection key={section.title} title={section.title}>
              {section.fields.map((field) => (
                <NumberInput
                  key={field.name}
                  label={field.label}
                  name={field.name}
                  value={form[field.name]}
                  onChange={onChange}
                />
              ))}
            </EditSection>
          ))}

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Hình thức phục vụ khách
            </label>

            <select
              name="hinh_thuc"
              value={form.hinh_thuc || ""}
              onChange={onChange}
              className="w-full rounded border border-gray-300 p-2"
            >
              <option value="">-- Chọn hình thức --</option>
              <option value="Ăn cùng BGD">Ăn cùng BGD</option>
              <option value="Ăn nhà hàng">Ăn nhà hàng</option>
              <option value="Ăn cơm Nhật">Ăn cơm Nhật</option>
              <option value="Ăn ở Canteen">Ăn ở Canteen</option>
              <option value="Khác">Khác</option>
            </select>
          </div>

          <div className="flex items-center justify-between rounded border bg-gray-50 p-4">
            <span className="font-bold text-gray-800">Tổng sau chỉnh sửa</span>
            <span className="text-2xl font-black text-blue-700">{total}</span>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t p-4">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded bg-gray-100 px-5 py-2 font-semibold text-gray-700 hover:bg-gray-200 disabled:opacity-50"
          >
            Hủy
          </button>

          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className={`rounded px-5 py-2 font-semibold text-white ${
              saving
                ? "cursor-not-allowed bg-gray-400"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {saving ? "Đang lưu..." : "Lưu thay đổi"}
          </button>
        </div>
      </div>
    </div>
  );
};

const EditSection = ({ title, children }) => {
  return (
    <div>
      <h4 className="mb-2 font-bold text-gray-800">{title}</h4>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">{children}</div>
    </div>
  );
};

const NumberInput = ({ label, name, value, onChange }) => {
  return (
    <div>
      <label className="mb-1 block text-sm text-gray-600">{label}</label>
      <input
        type="number"
        min="0"
        name={name}
        value={value ?? ""}
        onChange={onChange}
        className="w-full rounded border border-gray-300 p-2"
      />
    </div>
  );
};

export default OrderList;