import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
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
    <div className="p-2 bg-gray-50 min-h-screen">
      <div className="bg-white p-4 rounded-2xl shadow mb-5 flex justify-between gap-5 items-center">
        <div className="flex gap-5 items-center">
          <div>
            <label className="text-sm text-gray-500">Từ ngày</label>
            <input
              type="date"
              className="border p-2 rounded-lg ml-2 focus:ring-2 focus:ring-blue-400"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm text-gray-500">Đến ngày</label>
            <input
              type="date"
              className="border p-2 rounded-lg ml-2 focus:ring-2 focus:ring-blue-400"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={exportExcel}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl shadow"
          >
            Xuất Excel
          </button>

          <button
            onClick={() => navigate("/add-tn")}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl shadow"
          >
            + Khai báo
          </button>

          <Link
            to="/dashboard-tn"
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl shadow"
          >
            Thống kê
          </Link>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl shadow overflow-hidden">
        {loading ? (
          <div className="p-5 text-center text-gray-500">
            Đang tải dữ liệu...
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-3 text-left">Ngày</th>
                <th className="p-3 text-left">Máy</th>
                <th className="p-3 text-left">Mã hàng</th>
                <th className="p-3 text-left">Mã nhựa</th>
                <th className="p-3 text-center">Số lượng</th>
                <th className="p-3 text-left">Loại</th>
                <th className="p-3 text-left">Họ tên</th>
                <th className="p-3 text-center">Hành động</th>
              </tr>
            </thead>

            <tbody>
              {data.map((row, index) => (
                <tr
                  key={row.name}
                  className={`border-t hover:bg-gray-50 transition ${
                    index % 2 === 0 ? "bg-white" : "bg-gray-50"
                  }`}
                >
                  <td className="p-3">{formatDate(row.ngay)}</td>
                  <td className="p-3 font-medium">{row.may}</td>
                  <td className="p-3">{row.ma_hang}</td>
                  <td className="p-3">{row.ma_nhua}</td>

                  {/* highlight số lượng */}
                  <td className="p-3 text-center font-semibold text-blue-600">
                    {row.so_luong}
                  </td>

                  {/* badge loại nhựa */}
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded-lg text-xs font-medium ${
                        row.loai_nhua === "Tẩy nòng phát sinh"
                          ? "bg-blue-100 text-blue-600"
                          : row.loai_nhua === "Tẩy nòng thử khuôn"
                          ? "bg-yellow-100 text-yellow-600"
                          : "bg-green-100 text-green-600"
                      }`}
                    >
                      {row.loai_nhua}
                    </span>
                  </td>

                  <td className="p-3">{row.ho_ten}</td>

                  {/* action */}
                  <td className="p-3 text-center">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => navigate(`/edit-tn/${row.name}`)}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-lg"
                      >
                        Sửa
                      </button>

                      <button
                        onClick={() => handleDelete(row.name)}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg"
                      >
                        Xoá
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ListTN;
