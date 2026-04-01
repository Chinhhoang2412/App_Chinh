import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const ListTN = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const today = new Date().toISOString().slice(0, 10);

  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);

  useEffect(() => {
    fetchData();
  }, [fromDate, toDate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      let url = `https://apps.htmp.vn:444/api/resource/Nhua tay nong?limit=1000&fields=["name","ngay","may","ma_hang","ma_nhua","so_luong","loai_nhua","ho_ten"]`;

      if (fromDate && toDate) {
        const from = `${fromDate} 00:00:00`;
        const to = `${toDate} 23:59:59`;

        url += `&filters=[["ngay","between",["${from}","${to}"]]]`;
      }
      const res = await fetch(url, {
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
      });

      const json = await res.json();
      const sorted = (json.data || []).sort(
        (a, b) => new Date(a.ngay) - new Date(b.ngay)
      );

      setData(sorted);
    } catch (err) {
      console.error(err);
      toast.error("Lỗi load dữ liệu");
    }
    setLoading(false);
  };

  const handleDelete = async (name) => {
    if (!window.confirm("Xoá dòng này?")) return;

    try {
      await fetch(
        `https://apps.htmp.vn:444/api/resource/Nhua tay nong/${name}`,
        {
          method: "DELETE",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        }
      );

      toast.success("Đã xoá");
      fetchData();
    } catch (err) {
      toast.error("Lỗi xoá");
    }
  };

  const exportExcel = () => {
    if (!data.length) {
      toast.warning("Không có dữ liệu để xuất");
      return;
    }

    const exportData = data.map((row) => ({
      Ngày: formatDate(row.ngay),
      Máy: row.may,
      "Mã hàng": row.ma_hang,
      "Mã nhựa": row.ma_nhua,
      "Tẩy nòng phát sinh":
        row.loai_nhua === "Tẩy nòng phát sinh" ? row.so_luong : "",
      "Tẩy nòng thử khuôn":
        row.loai_nhua === "Tẩy nòng thử khuôn" ? row.so_luong : "",
      "Tẩy nòng thay khuôn":
        row.loai_nhua === "Tẩy nòng thay khuôn" ? row.so_luong : "",
      "Họ tên": row.ho_ten,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Bao_cao");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
    });

    saveAs(blob, `Bao_cao_tay_nong_${fromDate}_den_${toDate}.xlsx`);
  };

  const formatDate = (d) => new Date(d).toLocaleString("vi-VN");

  return (
    <div className="p-5">
      <div className="flex justify-between items-center mb-4">
        <button
          onClick={() => navigate("/")}
          className="bg-gray-500 text-white px-3 py-1 rounded"
        >
          ← Back
        </button>
        <h2 className="text-xl font-bold">Danh sách khai báo</h2>
        <button
          onClick={exportExcel}
          className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded ml-2"
        >
          Xuất Excel
        </button>
        <button
          onClick={() => navigate("/add-tn")}
          className="bg-green-600 hover:bg-green-700 text-white p-2 rounded"
        >
          Khai báo
        </button>
      </div>

      <div className="flex gap-3 mb-4">
        <div>
          <label>Từ ngày</label>
          <input
            type="date"
            className="border p-2 ml-2"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
        </div>

        <div>
          <label>Đến ngày</label>
          <input
            type="date"
            className="border p-2 ml-2"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
        </div>
      </div>

      {/* TABLE */}
      {loading ? (
        <div>Đang tải...</div>
      ) : (
        <table className="w-full border border-gray-300">
          <thead className="bg-gray-200">
            <tr>
              <th className="border p-2">Ngày</th>
              <th className="border p-2">Máy</th>
              <th className="border p-2">Mã hàng</th>
              <th className="border p-2">Mã nhựa</th>
              <th className="border p-2">Số lượng</th>
              <th className="border p-2">Loại nhựa</th>
              <th className="border p-2">Họ tên</th>
              <th colSpan={2} className="border p-2">
                Hành động
              </th>
            </tr>
          </thead>

          <tbody>
            {data.map((row) => (
              <tr key={row.name}>
                <td className="border p-2">{formatDate(row.ngay)}</td>
                <td className="border p-2">{row.may}</td>
                <td className="border p-2">{row.ma_hang}</td>
                <td className="border p-2">{row.ma_nhua}</td>
                <td className="border p-2">{row.so_luong}</td>
                <td className="border p-2">{row.loai_nhua}</td>
                <td className="border p-2">{row.ho_ten}</td>
                <td className="border p-2">
                  <button
                    onClick={() => navigate(`/edit-tn/${row.name}`)}
                    className="bg-blue-500 text-white px-3 py-1 rounded"
                  >
                    Sửa
                  </button>
                </td>
                <td className="border p-2">
                  <button
                    onClick={() => handleDelete(row.name)}
                    className="bg-red-600 text-white px-3 py-1 rounded"
                  >
                    Xoá
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ListTN;
