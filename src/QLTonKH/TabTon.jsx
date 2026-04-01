import React, { useEffect, useState } from "react";
import ListTonCuoi from "./ListTonCuoi";
import ListNhapXuat from "./ListNhapXuat";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { toast } from "react-toastify";
import DieuChinh from "./DieuChinh";
import HDSD from "./HDSD";
import TongXN from "./TongXN";

const TabTon = () => {
  const [activeTab, setActiveTab] = useState("nhapxuat");
  const [dataNhapXuat, setDataNhapXuat] = useState([]);
  const [dataTonCuoi, setDataTonCuoi] = useState([]);
  const [khachHang, setKhachHang] = useState(null);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const formatVNDate = (date) => {
    const tzOffset = 7 * 60 * 60 * 1000; // +7 giờ
    const localTime = new Date(date.getTime() + tzOffset);
    return localTime.toISOString().split("T")[0];
  };

  useEffect(() => {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    setFromDate(formatVNDate(firstDay));
    setToDate(formatVNDate(now));
  }, []);

  const handleSetNhapXuat = ({ data, khachHang }) => {
    setDataNhapXuat(data);
    setKhachHang(khachHang);
  };

  const exportExcel = async () => {
    try {
      if (!dataTonCuoi.length) {
        toast.error(
          "Chưa có dữ liệu tồn cuối. Vui lòng mở tab Tồn Cuối trước khi xuất!"
        );
        return;
      }

      if (!dataNhapXuat.length) {
        toast.error("Chưa có dữ liệu nhập xuất!");
        return;
      }

      if (!khachHang || khachHang.length === 0) {
        toast.error("Chưa chọn khách hàng!");
        return;
      }

      const workbook = new ExcelJS.Workbook();

      for (const kh of khachHang) {
        const khValue = kh.value?.toLowerCase().trim();
        const khName = kh.label || kh.value || "KhachHang";

        const tonKH = dataTonCuoi.filter(
          (x) => x.makhachhang?.toLowerCase().trim() === khValue
        );
        const nxKH = dataNhapXuat.filter(
          (x) => x.makhachhang?.toLowerCase().trim() === khValue
        );

        if (!tonKH.length && !nxKH.length) continue;

        // 🗓 Danh sách ngày duy nhất
        const uniqueDates = [...new Set(nxKH.map((x) => x.ngaythang))].sort();

        // ======= Gộp dữ liệu tồn + chi tiết nhập xuất =======
        const merged = tonKH.map((item) => {
          const mavt = item.mavattu || item.ma_vat_tu;

          const newRow = {
            "Mã VT": mavt,
            "Tên VT": item.tenvattu || item.ten_vat_tu,
            "Tồn đầu": item.ton_dau || 0,
            "Tổng nhập": item.tong_nhap || 0,
            "Tổng xuất": item.tong_xuat || 0,
            "Tồn cuối": item.ton_cuoi || 0,
          };

          // Gán nhập/xuất theo ngày
          uniqueDates.forEach((date) => {
            const recordsTrongNgay = nxKH.filter(
              (n) =>
                (n.mavattu === mavt || n.ma_vat_tu === mavt) &&
                n.ngaythang === date
            );

            const tongNhap = recordsTrongNgay.reduce(
              (sum, n) => sum + (n.soluongnhap || 0),
              0
            );
            const tongXuat = recordsTrongNgay.reduce(
              (sum, n) => sum + (n.soluongxuat || 0),
              0
            );

            newRow[`${date}_Xuất`] = tongXuat > 0 ? tongXuat : "";
            newRow[`${date}_Nhập`] = tongNhap > 0 ? tongNhap : "";
          });

          return newRow;
        });

        // === Tạo sheet ===
        const ws = workbook.addWorksheet(khName.slice(0, 30));

        // 🧾 Header dòng 1 và dòng 2
        const formatDateVN = (d) => {
          const [y, m, day] = d.split("-");
          return `${day}/${m}/${y}`;
        };

        const headerRow1 = [
          "Mã VT",
          "Tên VT",
          "Tồn đầu",
          "Tổng nhập",
          "Tổng xuất",
          "Tồn cuối",
          ...uniqueDates.flatMap((d) => [formatDateVN(d), null]),
        ];

        const headerRow2 = [
          "",
          "",
          "",
          "",
          "",
          "",
          ...uniqueDates.flatMap(() => ["Xuất", "Nhập"]),
        ];

        ws.addRow(headerRow1);
        ws.addRow(headerRow2);

        // Ghi dữ liệu bắt đầu từ dòng 3
        merged.forEach((r) => ws.addRow(Object.values(r)));

        // === Merge header ===
        for (let i = 1; i <= 6; i++) {
          ws.mergeCells(1, i, 2, i);
        }
        uniqueDates.forEach((_, idx) => {
          const startCol = 7 + idx * 2;
          ws.mergeCells(1, startCol, 1, startCol + 1);
        });

        // === Style Header ===
        ws.eachRow((row, rowNumber) => {
          row.eachCell((cell) => {
            cell.alignment = {
              horizontal: "center",
              vertical: "middle",
              wrapText: true,
            };
            cell.border = {
              top: { style: "thin" },
              left: { style: "thin" },
              bottom: { style: "thin" },
              right: { style: "thin" },
            };
            if (rowNumber <= 2) {
              cell.font = { bold: true };
              cell.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: "FFEFEFEF" },
              };
            }
          });
        });

        // === Auto width ===
        ws.columns.forEach((col) => {
          col.width = 14;
        });
      }

      if (workbook.worksheets.length === 0) {
        toast.error("Không có dữ liệu hợp lệ để xuất!");
        return;
      }

      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(
        new Blob([buffer]),
        `Bao_cao_ton_chi_tiet_${fromDate}_den_${toDate}.xlsx`
      );

      toast.success("Xuất Excel thành công!");
    } catch (err) {
      console.error("Lỗi exportExcel:", err);
      toast.error("Đã xảy ra lỗi khi xuất Excel!");
    }
  };

  return (
    <div className="p-4">
      <div className="flex gap-4 items-center mb-4">
        <div>
          <label className="mr-2">Từ ngày:</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="border rounded p-1"
          />
        </div>
        <div>
          <label className="mr-2">Đến ngày:</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="border rounded p-1"
          />
        </div>
        <button
          onClick={exportExcel}
          className="bg-green-500 text-white px-4 py-2 rounded"
        >
          Xuất Tồn - Nhập xuất
        </button>
      </div>

      <div className="flex border-b mb-4">
        <button
          onClick={() => setActiveTab("nhapxuat")}
          className={`px-4 py-2 font-semibold ${
            activeTab === "nhapxuat"
              ? "border-b-2 border-blue-500 text-blue-600"
              : "text-gray-500"
          }`}
        >
          Nhập Xuất
        </button>
        <button
          onClick={() => setActiveTab("toncuoi")}
          className={`px-4 py-2 font-semibold ${
            activeTab === "toncuoi"
              ? "border-b-2 border-blue-500 text-blue-600"
              : "text-gray-500"
          }`}
        >
          Tồn Cuối
        </button>
        <button
          onClick={() => setActiveTab("dieuchinh")}
          className={`px-4 py-2 font-semibold ${
            activeTab === "dieuchinh"
              ? "border-b-2 border-blue-500 text-blue-600"
              : "text-gray-500"
          }`}
        >
          Điều chỉnh
        </button>
        <button
          onClick={() => setActiveTab("tongxn")}
          className={`px-4 py-2 font-semibold ${
            activeTab === "tongxn"
              ? "border-b-2 border-blue-500 text-blue-600"
              : "text-gray-500"
          }`}
        >
          Tổng nhập xuất
        </button>
        <button
          onClick={() => setActiveTab("hdsd")}
          className={`px-4 py-2 font-semibold ${
            activeTab === "hdsd"
              ? "border-b-2 border-blue-500 text-blue-600"
              : "text-gray-500"
          }`}
        >
          HDSD
        </button>
      </div>

      <div>
        {activeTab === "nhapxuat" && (
          <ListNhapXuat
            setParentData={handleSetNhapXuat}
            fromDate={fromDate}
            toDate={toDate}
          />
        )}
        {activeTab === "toncuoi" && (
          <ListTonCuoi
            setParentData={setDataTonCuoi}
            fromDate={fromDate}
            toDate={toDate}
          />
        )}
        {activeTab === "dieuchinh" && (
          <DieuChinh fromDate={fromDate} toDate={toDate} />
        )}
        {activeTab === "tongxn" && (
          <TongXN fromDate={fromDate} toDate={toDate} />
        )}
        {activeTab === "hdsd" && <HDSD />}
      </div>
    </div>
  );
};

export default TabTon;
