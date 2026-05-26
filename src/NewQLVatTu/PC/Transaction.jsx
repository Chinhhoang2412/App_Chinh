import React, { useState } from "react";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import { formatDateTime } from "../../Utils/FormatDate";

const getTodayVN = () => {
  const now = new Date();

  // convert sang giờ VN (UTC+7)
  const vnTime = new Date(now.getTime() + 7 * 60 * 60 * 1000);

  return vnTime.toISOString().split("T")[0];
};

const typeLabel = {
  in: "Nhập",
  out: "Xuất",
  transfer: "Điều chuyển",
};

const Transaction = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [maVT, setMaVT] = useState("");
  const [tenVT, setTenVT] = useState("");
  const [khachHang, setKhachHang] = useState("");
  const [fromDate, setFromDate] = useState(getTodayVN());
  const [toDate, setToDate] = useState(getTodayVN());
  const [type, setType] = useState("");
  const [chuyen, setChuyen] = useState("");
  const [shift, setShift] = useState("");

  const addDays = (dateStr, days) => {
    const date = new Date(`${dateStr}T00:00:00+07:00`);
    date.setDate(date.getDate() + days);

    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");

    return `${yyyy}-${mm}-${dd}`;
  };

  const getShiftRange = (shiftValue, fromDateValue, toDateValue) => {
    if (!shiftValue) return null;

    const startDate = fromDateValue || getTodayVN();
    const endDate = toDateValue || startDate;

    if (shiftValue === "day") {
      return {
        from: `${startDate} 08:00:00`,
        to: `${endDate} 20:00:00`,
      };
    }

    if (shiftValue === "night") {
      return {
        from: `${startDate} 20:00:00`,
        to: `${addDays(endDate, 1)} 08:00:00`,
      };
    }

    return null;
  };

  const fetchData = async () => {
    if (
      !maVT.trim() &&
      !tenVT.trim() &&
      !khachHang.trim() &&
      !fromDate &&
      !toDate &&
      !chuyen.trim()
    ) {
      toast.warning("Nhập ít nhất 1 điều kiện tìm kiếm");
      return;
    }

    setLoading(true);

    try {
      const filters = [];

      if (maVT.trim()) {
        filters.push(["ma_vt", "like", `%${maVT.trim()}%`]);
      }

      if (tenVT.trim()) {
        filters.push(["ten_vt", "like", `%${tenVT.trim()}%`]);
      }

      if (khachHang.trim()) {
        filters.push(["khach_hang", "like", `%${khachHang.trim()}%`]);
      }

      if (chuyen.trim()) {
        filters.push(["chuyen", "like", `%${chuyen.trim()}%`]);
      }

      if (type) {
        filters.push(["type", "=", type]);
      }

      const shiftRange = getShiftRange(shift, fromDate, toDate);

      if (shiftRange) {
        filters.push(["creation", ">=", shiftRange.from]);
        filters.push(["creation", "<=", shiftRange.to]);
      } else {
        if (fromDate) {
          filters.push(["creation", ">=", `${fromDate} 00:00:00`]);
        }

        if (toDate) {
          filters.push(["creation", "<=", `${toDate} 23:59:59`]);
        }
      }

      const response = await fetch(
        "https://apps.htmp.vn:444/api/method/frappe.client.get_list",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
          body: JSON.stringify({
            doctype: "Bien dong kho",
            fields: [
              "type",
              "ma_vt",
              "ten_vt",
              "so_luong_chuyen",
              "from_vt",
              "to_vt",
              "khach_hang",
              "chuyen",
              "so_phieu",
              "ma_nv",
              "ghi_chu",
              "creation",
            ],
            filters,
            limit_page_length: 1000,
            order_by: "creation desc",
          }),
        }
      );

      const result = await response.json();

      if (response.ok) {
        setData(result.message || []);
      } else {
        toast.error("Không tải được dữ liệu");
      }
    } catch (error) {
      toast.error("Có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setMaVT("");
    setKhachHang("");
    setFromDate("");
    setToDate("");
    setType("");
    setChuyen("");
    setData([]);
  };

  const handleExportExcel = () => {
    if (!data || data.length === 0) {
      toast.warning("Không có dữ liệu để xuất");
      return;
    }

    const exportData = data.map((item, index) => ({
      STT: index + 1,
      "Ngày tạo": formatDateTime(item.creation),
      "Mã NV": item.ma_nv,
      "Khách hàng": item.khach_hang,
      "Số phiếu": item.so_phieu,
      Chuyến: item.chuyen,
      "Mã VT": item.ma_vt,
      "Tên VT": item.ten_vt,
      "Số lượng": item.so_luong_chuyen,
      "Ghi chú": item.ghi_chu,
      Type: typeLabel[item.type] || item.type,
      From: item.from_vt,
      To: item.to_vt,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "BienDongKho");
    XLSX.writeFile(workbook, "bien_dong_kho.xlsx");
  };

  const totalSoLuong = data.reduce(
    (sum, item) => sum + Number(item.so_luong_chuyen || 0),
    0
  );

  return (
    <div className="min-h-screen bg-gray-100 p-2 text-sm">
      {/* Header */}
      <div className="border border-black bg-green-400 p-2 text-center font-bold">
        BIẾN ĐỘNG KHO
      </div>

      {/* Filter */}
      <div className="mt-2 border border-black bg-white p-3">
        <div className="grid grid-cols-1 gap-2 md:grid-cols-11">
          <div>
            <label className="font-semibold">Mã VT</label>
            <input
              value={maVT}
              onChange={(e) => setMaVT(e.target.value)}
              className="w-full rounded-md border border-black p-2"
            />
          </div>

          <div>
            <label className="font-semibold">Tên VT</label>
            <input
              value={tenVT}
              onChange={(e) => setTenVT(e.target.value)}
              className="w-full rounded-md border border-black p-2"
            />
          </div>
          
          <div>
            <label className="font-semibold">Khách hàng</label>
            <input
              value={khachHang}
              onChange={(e) => setKhachHang(e.target.value)}
              className="w-full rounded-md border border-black p-2"
            />
          </div>

          <div>
            <label className="font-semibold">Chuyến</label>
            <input
              value={chuyen}
              onChange={(e) => setChuyen(e.target.value)}
              className="w-full rounded-md border border-black p-2"
            />
          </div>

          <div>
            <label className="font-semibold">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full rounded-md border border-black p-2"
            >
              <option value="">Tất cả</option>
              <option value="in">Nhập</option>
              <option value="out">Xuất</option>
              <option value="transfer">Điều chuyển</option>
            </select>
          </div>

          <div>
            <label className="font-semibold">Ca</label>
            <select
              value={shift}
              onChange={(e) => setShift(e.target.value)}
              className="w-full rounded-md border border-black p-2"
            >
              <option value="">Tất cả</option>
              <option value="day">Ca ngày</option>
              <option value="night">Ca đêm</option>
            </select>
          </div>

          <div>
            <label className="font-semibold">Từ ngày</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full rounded-md border border-black p-2"
            />
          </div>

          <div>
            <label className="font-semibold">Đến ngày</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full rounded-md border border-black p-2"
            />
          </div>
          <button
            onClick={fetchData}
            className="mt-5 border border-black bg-green-400 p-2 rounded-md font-bold"
          >
            Tìm kiếm
          </button>
          <button
            onClick={handleReset}
            className="mt-5 border border-black bg-gray-200 p-2 rounded-md font-bold"
          >
            Làm mới
          </button>
          <button
            onClick={handleExportExcel}
            className="mt-5 border border-black bg-blue-300 p-2 rounded-md font-bold"
          >
            Xuất Excel
          </button>
        </div>
      </div>
      {/* Table */}
      <div className="mt-2 border border-black bg-white overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-green-400 ">
              <th className="border border-black p-2">STT</th>
              <th className="border border-black p-2">Ngày tạo</th>
              <th className="border border-black p-2">Mã NV</th>
              <th className="border border-black p-2">Khách hàng</th>
              <th className="border border-black p-2">Số phiếu</th>
              <th className="border border-black p-2">Chuyến</th>
              <th className="border border-black p-2">Mã VT</th>
              <th className="border border-black p-2">Tên VT</th>
              <th className="border border-black p-2">
                Số lượng ({totalSoLuong})
              </th>
              <th className="border border-black p-2">Ghi chú</th>
              <th className="border border-black p-2">Type</th>
              <th className="border border-black p-2">From</th>
              <th className="border border-black p-2">To</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={11}
                  className="border border-black p-4 text-center"
                >
                  Đang tải...
                </td>
              </tr>
            ) : data.length > 0 ? (
              data.map((item, index) => (
                <tr key={index}>
                  <td className="border border-black p-2">{index + 1}</td>
                  <td className="border border-black p-2">
                    {formatDateTime(item.creation)}
                  </td>
                  <td className="border border-black p-2">{item.ma_nv}</td>
                  <td className="border border-black p-2">{item.khach_hang}</td>
                  <td className="border border-black p-2">{item.so_phieu}</td>
                  <td className="border border-black p-2">{item.chuyen}</td>
                  <td className="border border-black p-2">{item.ma_vt}</td>
                  <td className="border border-black p-2">{item.ten_vt}</td>
                  <td className="border border-black p-2">
                    {item.so_luong_chuyen}
                  </td>
                  <td className="border border-black p-2">{item.ghi_chu}</td>
                  <td className="border border-black p-2">
                    {typeLabel[item.type] || item.type}
                  </td>
                  <td className="border border-black p-2">{item.from_vt}</td>
                  <td className="border border-black p-2">{item.to_vt}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={13}
                  className="border border-black p-4 text-center"
                >
                  Không có dữ liệu
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Transaction;
