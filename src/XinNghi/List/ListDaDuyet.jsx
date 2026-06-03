import React, { useEffect, useState } from "react";
import Select from "react-select";
import { cheDoOptions } from "../CheDo";
import View from "../Crud/View";

const ListDaDuyet = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [boPhanOptions, setBoPhanOptions] = useState([]);
  const [selectedBoPhan, setSelectedBoPhan] = useState(null);
  const [maNV, setMaNV] = useState("");
  const [loading, setLoading] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [viewName, setViewName] = useState(null);

  const employee = JSON.parse(localStorage.getItem("employee") || "{}");
  const phongBan = (employee?.phong_ban || "")
    .replace(/^(phòng|pb)\s*/i, "")
    .trim()
    .toUpperCase();

  const formatDate = (date) =>
    date.toLocaleDateString("en-CA", {
      timeZone: "Asia/Ho_Chi_Minh",
    });

  useEffect(() => {
    const vnNow = new Date(
      new Date().toLocaleString("en-US", {
        timeZone: "Asia/Ho_Chi_Minh",
      })
    );

    const start = new Date(vnNow.getFullYear(), vnNow.getMonth(), 1);
    const end = new Date(vnNow.getFullYear(), vnNow.getMonth() + 1, 0);

    setFromDate(formatDate(start));
    setToDate(formatDate(end));
  }, []);

  const getPhongBanFetch = () => {
    const phongBanUser = employee?.phong_ban
      ?.replace(/^Phòng\s*/i, "")
      ?.toUpperCase()
      ?.trim();

    const boPhanUser = employee?.bo_phan?.toLowerCase().trim();

    if (phongBanUser === "SẢN XUẤT") {
      if (boPhanUser === "khuôn" || boPhanUser === "kỹ thuật") {
        return boPhanUser.toUpperCase();
      }

      return phongBanUser;
    }

    if (boPhanUser === "bod office & nmd") {
      return "NEW MODEL";
    }

    return phongBanUser;
  };

  const fetchData = async () => {
    const phongBanFetch = getPhongBanFetch();
    if (!phongBanFetch) return;
    setLoading(true);

    try {
      const filters = [
        ["trang_thai", "=", "Đã duyệt"],
        ["phong_ban", "=", phongBanFetch],
      ];

      if (fromDate) filters.push(["tg_bd", ">=", `${fromDate} 00:00:00`]);
      if (toDate) filters.push(["tg_bd", "<=", `${toDate} 23:59:59`]);

      const url = `https://apps.htmp.vn:444/api/resource/Don xin nghi/?limit=1000&fields=["name","ho_ten","ma_nv","bo_phan","chuc_danh","che_do","ly_do","ban_giao","tong_ngay_nghi","tg_bd","trang_thai"]&filters=${encodeURIComponent(
        JSON.stringify(filters)
      )}`;

      const res = await fetch(url, {
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        },
      });

      const result = await res.json();
      if (result.data) {
        setData(result.data);
        setFilteredData(result.data);

        const uniqueBoPhan = [
          ...new Set(result.data.map((i) => i.bo_phan).filter(Boolean)),
        ];
        setBoPhanOptions(uniqueBoPhan.map((bp) => ({ value: bp, label: bp })));
      }
    } catch (err) {
      console.error("Lỗi fetch danh sách:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [fromDate, toDate]);

  useEffect(() => {
    let filtered = [...data];
    if (selectedBoPhan)
      filtered = filtered.filter((i) => i.bo_phan === selectedBoPhan.value);
    if (maNV.trim() !== "")
      filtered = filtered.filter((i) =>
        i.ma_nv.toLowerCase().includes(maNV.toLowerCase())
      );
    setFilteredData(filtered);
  }, [selectedBoPhan, maNV, data]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-50 p-2">
      <div className="max-w-[1800px] mx-auto space-y-5">
        {/* HEADER */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-3">
          <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
            {/* LEFT */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-green-600 to-emerald-500 text-white flex items-center justify-center text-3xl shadow-lg">
                📋
              </div>

              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                  Danh sách đơn đã duyệt
                </h2>

                <p className="text-gray-500 mt-1">
                  Theo dõi các đơn nghỉ đã được phê duyệt
                </p>
              </div>
            </div>
          </div>

          {/* FILTER */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 mt-6">
            {/* BO PHAN */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Bộ phận
              </label>

              <Select
                options={boPhanOptions}
                value={selectedBoPhan}
                onChange={setSelectedBoPhan}
                placeholder="Chọn bộ phận..."
                isClearable
              />
            </div>

            {/* FROM */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Từ ngày
              </label>

              <input
                type="date"
                className="w-full border border-gray-300 px-3 py-2.5 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </div>

            {/* TO */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Đến ngày
              </label>

              <input
                type="date"
                className="w-full border border-gray-300 px-3 py-2.5 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>

            {/* MA NV */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Mã nhân viên
              </label>

              <input
                type="text"
                placeholder="Nhập mã NV..."
                className="w-full border border-gray-300 px-3 py-2.5 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={maNV}
                onChange={(e) => setMaNV(e.target.value)}
              />
            </div>

            {/* BUTTON */}
            <div className="flex items-end">
              <button
                onClick={fetchData}
                className="w-full bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-4 py-3 rounded-2xl shadow hover:shadow-lg hover:scale-[1.02] transition-all font-medium"
              >
                🔍 Lọc dữ liệu
              </button>
            </div>
          </div>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-2xl shadow-sm">
            ⏳ Đang tải dữ liệu...
          </div>
        ) : (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead className="bg-gradient-to-r from-slate-100 to-slate-50">
                  <tr className="text-gray-700">
                    <th className="px-3 py-4 text-left font-semibold">Mã NV</th>

                    <th className="px-3 py-4 text-left font-semibold">
                      Họ tên
                    </th>

                    <th className="px-3 py-4 text-left font-semibold">
                      Bộ phận
                    </th>

                    <th className="px-3 py-4 text-left font-semibold">
                      Chế độ
                    </th>

                    <th className="px-3 py-4 text-left font-semibold">Lý do</th>

                    <th className="px-3 py-4 text-center font-semibold">
                      Tổng nghỉ
                    </th>

                    <th className="px-3 py-4 text-center font-semibold">
                      Từ ngày
                    </th>

                    <th className="px-3 py-4 text-center font-semibold">
                      Trạng thái
                    </th>
                    <th className="px-3 py-4 text-center font-semibold">
                      Thao tác
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredData.length === 0 ? (
                    <tr>
                      <td
                        colSpan={10}
                        className="py-12 text-center text-gray-400"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <div className="text-5xl">📭</div>

                          <p className="text-base font-medium">
                            Không có đơn nào hiển thị
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredData.map((item) => (
                      <tr
                        key={item.name}
                        className="border-t hover:bg-green-50/40 transition-all"
                      >
                        {/* MA NV */}
                        <td className="px-3 py-3 text-gray-700">
                          {item.ma_nv}
                        </td>

                        {/* HO TEN */}
                        <td className="px-3 py-3 font-medium text-gray-800">
                          {item.ho_ten}
                        </td>

                        {/* BO PHAN */}
                        <td className="px-3 py-3">
                          <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-xs font-medium">
                            {item.bo_phan}
                          </span>
                        </td>

                        {/* CHE DO */}
                        <td className="px-3 py-3 text-gray-700">
                          {cheDoOptions.find((opt) => opt.value === item.che_do)
                            ?.label || item.che_do}
                        </td>

                        {/* LY DO */}
                        <td className="px-3 py-3 max-w-[250px]">
                          <div className="line-clamp-2 text-gray-700">
                            {item.ly_do}
                          </div>
                        </td>

                        {/* TONG NGHI */}
                        <td className="px-3 py-3 text-center font-semibold text-blue-700">
                          {item.tong_ngay_nghi}
                        </td>

                        {/* TG BD */}
                        <td className="px-3 py-3 text-center text-gray-700 whitespace-nowrap">
                          {item.tg_bd
                            ? new Date(item.tg_bd).toLocaleString("vi-VN")
                            : ""}
                        </td>

                        {/* STATUS */}
                        <td className="px-3 py-3 text-center">
                          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                            ✅ {item.trang_thai}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-center">
                          <button
                            onClick={() => setViewName(item.name)}
                            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-xl text-xs font-medium transition"
                          >
                            👁️ Xem
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {viewName && <View name={viewName} onClose={() => setViewName(null)} />}
      </div>
    </div>
  );
};

export default ListDaDuyet;
