import React, { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { toast } from "react-toastify";



const ListTonCuoi = ({ fromDate, toDate, setParentData }) => {
  const [data, setData] = useState([]);

  const [maKhFilter, setMaKhFilter] = useState("");
  const [tenKhFilter, setTenKhFilter] = useState("");
  const [maVTFilter, setMaVTFilter] = useState("");
  const [tenVTFilter, setTenVTFilter] = useState("");
  const [isUploadingTon, setIsUploadingTon] = useState(false);

  // ======== FETCH DỮ LIỆU NHẬP XUẤT ========
  useEffect(() => {
    const fetchData = async () => {
      if (!fromDate || !toDate) return;

      const response = await fetch(
        `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.get_ton_kh.get_ton_kh?startDate=${fromDate}&endDate=${toDate}`,
        {
          method: "GET",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        }
      );

      const result = await response.json();
      const message = result.message || [];
      setData(message);
      setParentData(message);
    };

    fetchData();
  }, [fromDate, toDate]);

  // ======== LỌC THEO INPUT ========
  const filteredData = data.filter((item) => {
    const matchVT = maVTFilter
      ? item.mavattu?.toLowerCase().includes(maVTFilter.toLowerCase())
      : true;

    const matchTenVT = tenVTFilter
      ? item.tenvattu?.toLowerCase().includes(tenVTFilter.toLowerCase())
      : true;

    const matchMaKH = maKhFilter
      ? item.makhachhang?.toLowerCase().includes(maKhFilter.toLowerCase())
      : true;

    const matchTenKH = tenKhFilter
      ? item.tenkhachhang?.toLowerCase().includes(tenKhFilter.toLowerCase())
      : true;

    return matchVT && matchTenVT && matchMaKH && matchTenKH;
  });

  const exportToExcel = () => {
    if (filteredData.length === 0) {
      alert("Không có dữ liệu để xuất Excel!");
      return;
    }

    // Tạo sheet từ dữ liệu bảng
    const worksheet = XLSX.utils.json_to_sheet(
      filteredData.map((item) => ({
        "Mã KH": item.makhachhang,
        "Tên KH": item.tenkhachhang,
        "Mã VT": item.mavattu,
        "Tên VT": item.tenvattu,
        "Tồn đầu": item.ton_dau,
        "Tổng nhập": item.tong_nhap,
        "Tổng xuất": item.tong_xuat,
        "Tồn cuối": item.ton_cuoi,
      }))
    );

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Tồn cuối");

    // Xuất file
    const fileName = `TonCuoi_${fromDate}_den_${toDate}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  const exportTon = async () => {
    if (filteredData.length === 0) {
      alert("Không có dữ liệu để xuất Excel!");
      return;
    }

    // ====== NHÓM KHÁCH HÀNG CẦN GỘP ======
    const groupKH = ["35106", "35130", "35131", "35132"];
    const groupKHName = "35106"; // mã đại diện sau khi gộp

    // ====== Unique KH sau khi gộp ======
    const uniqueKHMap = new Map();

    filteredData.forEach((i) => {
      const isGroup = groupKH.includes(i.makhachhang);
      const key = isGroup ? groupKHName : i.makhachhang;

      if (!uniqueKHMap.has(key)) {
        uniqueKHMap.set(key, {
          makh: key,
          tenkh: isGroup ? "Khách 35106 (gộp)" : i.tenkhachhang,
        });
      }
    });

    const uniqueKH = [...uniqueKHMap.values()].sort((a, b) =>
      a.makh.localeCompare(b.makh)
    );

    // ====== Unique Mã Vật Tư ======
    const uniqueVT = [
      ...new Map(
        filteredData.map((i) => [
          i.mavattu,
          { mavt: i.mavattu, tenvt: i.tenvattu },
        ])
      ).values(),
    ].sort((a, b) => a.mavt.localeCompare(b.mavt));

    // ====== Map tồn cuối (đã cộng dồn theo nhóm KH) ======
    const tonMap = {};

    filteredData.forEach((item) => {
      const khKey = groupKH.includes(item.makhachhang)
        ? groupKHName
        : item.makhachhang;

      const key = `${item.mavattu}_${khKey}`;

      tonMap[key] = (tonMap[key] ?? 0) + Number(item.ton_cuoi ?? 0);
    });

    // ====== Tạo workbook và worksheet ======
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Tổng tồn theo KH");

    // ====== Header ======
    const headerRow1 = [
      "Mã vật tư",
      "Tên vật tư",
      "Tổng tồn cuối",
      ...uniqueKH.map((kh) => kh.makh),
    ];
    const headerRow2 = ["", "", "", ...uniqueKH.map((kh) => kh.tenkh)];

    sheet.addRow(headerRow1);
    sheet.addRow(headerRow2);

    // Merge 2 dòng đầu cho 3 ô đầu (merge trước để dễ set style cho ô merged)
    sheet.mergeCells("A1:A2");
    sheet.mergeCells("B1:B2");
    sheet.mergeCells("C1:C2");

    // ====== Style header (màu xanh + border) ======
    // NOTE: argb phải có 8 ký tự (ARGB). 'FF' = không trong suốt.
    const headerBg = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF1E4E79" }, // <- thêm 'FF' ở đầu
    };
    const headerFont = { bold: true, color: { argb: "FFFFFFFF" } };
    const headerBorder = {
      top: { style: "thin" },
      left: { style: "thin" },
      bottom: { style: "thin" },
      right: { style: "thin" },
    };

    // áp dụng cho tất cả ô trong 2 dòng header,
    // dùng sheet.getCell để bao gồm cả ô đã merge (merge giữ style ở top-left cell)
    const headerRowCount = 2;
    const lastCol = 3 + uniqueKH.length; // A..C + các cột khách hàng
    for (let r = 1; r <= headerRowCount; r++) {
      for (let c = 1; c <= lastCol; c++) {
        const cell = sheet.getCell(r, c);
        // set fill, font, alignment, border
        cell.fill = headerBg;
        cell.font = headerFont;
        cell.alignment = {
          vertical: "middle",
          horizontal: "center",
          wrapText: true,
        };
        cell.border = headerBorder;
      }
    }

    // (tùy chọn) tăng chiều cao hàng header để nhìn đẹp hơn
    sheet.getRow(1).height = 22;
    sheet.getRow(2).height = 20;

    // ====== Dữ liệu ======
    uniqueVT.forEach((vt) => {
      let totalForVT = 0;
      const row = [vt.mavt, vt.tenvt];

      uniqueKH.forEach((kh) => {
        const key = `${vt.mavt}_${kh.makh}`;
        const val = tonMap[key] ?? 0;
        totalForVT += val;
      });

      row.push(totalForVT);

      uniqueKH.forEach((kh) => {
        const key = `${vt.mavt}_${kh.makh}`;
        row.push(tonMap[key] ?? 0);
      });

      sheet.addRow(row);
      const newRow = sheet.lastRow;
      newRow.eachCell((cell) => {
        cell.border = {
          top: { style: "thin" },
          left: { style: "thin" },
          bottom: { style: "thin" },
          right: { style: "thin" },
        };
      });
    });

    sheet.columns.forEach((col) => {
      let maxLength = 0;
      col.eachCell({ includeEmpty: true }, (cell) => {
        const len = cell.value ? cell.value.toString().length : 10;
        if (len > maxLength) maxLength = len;
      });
      col.width = maxLength + 2;
    });

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), `TongTonCuoi_${fromDate}_den_${toDate}.xlsx`);
  };

  const tongTonDau = filteredData.reduce(
    (sum, item) => sum + (item.ton_dau || 0),
    0
  );

  const tongNhap = filteredData.reduce(
    (sum, item) => sum + (item.tong_nhap || 0),
    0
  );

  const tongXuat = filteredData.reduce(
    (sum, item) => sum + (item.tong_xuat || 0),
    0
  );

  const tongTonCuoi = filteredData.reduce(
    (sum, item) => sum + (item.ton_cuoi || 0),
    0
  );

  const canUpTonByDate = () => {
  if (!toDate) return false;

  const selectedDate = new Date(toDate);
  const today = new Date();

  const selectedMonth = selectedDate.getMonth() + 1;
  const selectedYear = selectedDate.getFullYear();

  const currentMonth = today.getMonth() + 1;
  const currentYear = today.getFullYear();

  // Chỉ cho phép up nếu kỳ tồn là tháng hiện tại
  // hoặc tháng sau so với tháng hiện tại
  const selectedMonthIndex = selectedYear * 12 + selectedMonth;
  const currentMonthIndex = currentYear * 12 + currentMonth;

  return (
    selectedMonthIndex === currentMonthIndex ||
    selectedMonthIndex === currentMonthIndex + 1
  );
};

  const upTonThangSau = async () => {
    if (!fromDate || !toDate) {
      toast.warning("Vui lòng chọn khoảng thời gian!");
      return;
    }

    if (filteredData.length === 0) {
      toast.warning("Không có dữ liệu để up tồn!");
      return;
    }

    if (!canUpTonByDate()) {
      toast.warning(
        "Chỉ được up tồn của tháng hiện tại hoặc tháng sau. Không được up tồn các tháng trước để tránh mất dữ liệu!"
      );
      return;
    }

    try {
      setIsUploadingTon(true);

      const payload = {
        fromDate,
        toDate,
        items: filteredData.map((row) => ({
          makhachhang: row.makhachhang,
          mavattu: row.mavattu,
        })),
      };

      const response = await fetch(
        "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.get_ton_kh.up_ton_thang_sau",
        {
          method: "POST",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (!response.ok || result.exc) {
        throw new Error(result.exception || result.exc || "Lỗi up tồn");
      }

      toast.success(`Up tồn thành công!`);
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Có lỗi khi up tồn tháng sau");
    } finally {
      setIsUploadingTon(false);
    }
  };

  return (
    <div className="p-4">
      {/* Bộ lọc */}
      <div className="flex flex-wrap items-center gap-4 mb-4">
        <div>
          <label>Mã KH:</label>
          <input
            type="text"
            className="border px-2 py-1 rounded ml-2"
            placeholder="Nhập mã KH..."
            value={maKhFilter}
            onChange={(e) => setMaKhFilter(e.target.value)}
          />
        </div>
        <div>
          <label>Tên KH:</label>
          <input
            type="text"
            className="border px-2 py-1 rounded ml-2"
            placeholder="Nhập tên KH..."
            value={tenKhFilter}
            onChange={(e) => setTenKhFilter(e.target.value)}
          />
        </div>

        <div>
          <label>Mã VT:</label>
          <input
            type="text"
            className="border px-2 py-1 rounded ml-2"
            placeholder="Nhập mã vật tư..."
            value={maVTFilter}
            onChange={(e) => setMaVTFilter(e.target.value)}
          />
        </div>

        <div>
          <label>Tên VT:</label>
          <input
            type="text"
            className="border px-2 py-1 rounded ml-2"
            placeholder="Nhập tên vật tư..."
            value={tenVTFilter}
            onChange={(e) => setTenVTFilter(e.target.value)}
          />
        </div>
        <button
          onClick={exportToExcel}
          className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
        >
          Xuất Excel
        </button>
        <button
          onClick={exportTon}
          className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
        >
          Xuất KHSX
        </button>
        <button
          onClick={upTonThangSau}
          disabled={isUploadingTon}
          className={`p-1 rounded text-white ${
            isUploadingTon
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {isUploadingTon ? "Đang up..." : "Up tồn tháng sau"}
        </button>
      </div>

      {/* Bảng dữ liệu */}
      <table className="w-full border border-gray-300 text-sm">
        <thead className="bg-gray-100">
          <tr>
            <th className="border px-2 py-1">STT</th>
            <th className="border px-2 py-1">Mã KH</th>
            <th className="border px-2 py-1">Tên KH</th>
            <th className="border px-2 py-1">Mã VT</th>
            <th className="border px-2 py-1">Tên VT</th>
            <th className="border px-2 py-1 text-right">
              Tồn đầu ({tongTonDau})
            </th>
            <th className="border px-2 py-1 text-right">
              SL Nhập ({tongNhap})
            </th>
            <th className="border px-2 py-1 text-right">
              SL Xuất ({tongXuat})
            </th>
            <th className="border px-2 py-1 text-right">
              Tồn cuối ({tongTonCuoi})
            </th>
          </tr>
        </thead>
        <tbody>
          {filteredData.length > 0 ? (
            filteredData.map((item, i) => (
              <tr key={i} className="hover:bg-gray-50">
                <td className="border px-2 py-1">{i + 1}</td>
                <td className="border px-2 py-1">{item.makhachhang}</td>
                <td className="border px-2 py-1">{item.tenkhachhang}</td>
                <td className="border px-2 py-1">{item.mavattu}</td>
                <td className="border px-2 py-1">{item.tenvattu}</td>
                <td className="border px-2 py-1 text-right">{item.ton_dau}</td>
                <td className="border px-2 py-1 text-right">
                  {item.tong_nhap}
                </td>
                <td className="border px-2 py-1 text-right">
                  {item.tong_xuat}
                </td>
                <td className="border px-2 py-1 text-right font-semibold">
                  {item.ton_cuoi}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="8" className="text-center py-3 text-gray-500">
                Không có dữ liệu trong khoảng thời gian này
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ListTonCuoi;
