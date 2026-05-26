import React, { useEffect } from "react";
import { useState } from "react";
import { Link } from "react-router-dom";
import ChitietKz from "./ChitietKz";
import EditKz from "./EditKz";
import { toast } from "react-toastify";

const getVNDate = (y, m, d) => {
  const utc = Date.UTC(y, m, d);
  return new Date(utc + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
};

const now = new Date();

const firstDayOfMonth = getVNDate(now.getFullYear(), now.getMonth(), 1);

const lastDayOfMonth = getVNDate(now.getFullYear(), now.getMonth() + 1, 0);

const MyKaizen = () => {
  const [data, setData] = useState([]);
  const [user, setUser] = useState([]);
  const [selectedName, setSelectedName] = useState(null);
  const [mode, setMode] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [fromDate, setFromDate] = useState(firstDayOfMonth);
  const [toDate, setToDate] = useState(lastDayOfMonth);
  // Thêm state để tìm kiếm nhanh
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("employee");
    if (stored) {
      const parsedUser = JSON.parse(stored);
      setUser(parsedUser);
    }
  }, []);

  const handleCloseEdit = () => {
    setSelectedName(null); // Đóng modal
    fetchData(); // Tải lại data sau khi chỉnh sửa thành công
  };

  useEffect(() => {
    if (user?.ma_nv) {
      fetchData();
    }
  }, [user, fromDate, toDate]);

  const sortedData = React.useMemo(() => {
    // Logic cũ: giữ nguyên filter/sort
    let sortable = [...data];

    // Thêm logic lọc nhanh theo chủ đề dựa trên kết quả trả về từ API
    if (searchTerm) {
      sortable = sortable.filter((item) =>
        item.chu_de?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (sortConfig.key) {
      sortable.sort((a, b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];

        if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }
    return sortable;
  }, [data, sortConfig, searchTerm]);

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === "asc" ? "desc" : "asc" };
      } else {
        return { key, direction: "asc" };
      }
    });
  };

  const fetchData = async () => {
    let filters = [["ma_nv", "=", user.ma_nv]];

    if (fromDate && toDate) {
      filters.push(["ngay", "between", [fromDate, toDate]]);
    }
    const apiUrl = `https://apps.htmp.vn:444/api/resource/Kaizen?limit=1000&fields=["name","ngay","ma_nv","chu_de","total","hieu_qua","rank","tp_duyet","reason"]&filters=${encodeURIComponent(
      JSON.stringify(filters)
    )}`;
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        "Content-Type": "application/json",
      },
    });
    const result = await response.json();
    setData(result.data);
  };

  const handleDelete = async (name, tp_duyet) => {
    if (tp_duyet === "Duyệt") {
      toast.error("Bài đã duyệt, không thể xoá.");
      return;
    }

    const confirmDelete = window.confirm("Bạn có chắc muốn xoá Kaizen này?");
    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `https://apps.htmp.vn:444/api/resource/Kaizen/${name}`,
        {
          method: "DELETE",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        }
      );

      if (response.ok) {
        toast.success("Đã xoá thành công!");
        fetchData();
      } else {
        const err = await response.json();
        toast.error("Xoá thất bại: " + err.message);
      }
    } catch (error) {
      toast.error("Lỗi kết nối: " + error.message);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <Link
          to="/add-kaizen"
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md transition"
        >
          + Tạo Kaizen
        </Link>
        <div className="flex gap-4 items-end mb-4">
          {/* Ô TÌM KIẾM NHANH NẰM BÊN TRÁI TỪ NGÀY */}
          <div>
            <div className="text-sm font-medium">Tìm kiếm chủ đề:</div>
            <input
              type="text"
              placeholder="Nhập tên chủ đề..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="p-2 border rounded w-48"
            />
          </div>

          <div>
            <div className="text-sm font-medium">Từ ngày:</div>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="p-2 border rounded"
            />
          </div>

          <div>
            <div className="text-sm font-medium">Đến ngày:</div>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="p-2 border rounded"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full ">
          <thead className="bg-gray-200 ">
            <tr>
              <th className="border border-black p-2">STT</th>
              {[
                { label: "Ngày", key: "ngay" },
                { label: "Chủ đề", key: "chu_de" },
                { label: "Tổng điểm", key: "total" },
                { label: "Rank", key: "rank" },
                { label: "Phân loại", key: "hieu_qua" },
              ].map(({ label, key }) => (
                <th
                  key={key}
                  onClick={() => handleSort(key)}
                  className={`border border-black p-2 cursor-pointer select-none transition-all ${
                    sortConfig.key === key
                      ? "bg-yellow-300 text-black font-semibold"
                      : "bg-gray-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>{label}</span>
                    {sortConfig.key === key ? (
                      <span>{sortConfig.direction === "asc" ? "▲" : "▼"}</span>
                    ) : (
                      <span className="text-gray-400">⇅</span>
                    )}
                  </div>
                </th>
              ))}
              <th className="border border-black p-2">Lý do trả lại</th>
              <th className="border border-black p-2">Trạng thái</th>
              <th className="border border-black p-2" colSpan={3}>
                Hành động
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedData?.map((e, index) => (
              <tr
                key={e.name}
                className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
              >
                <td className="border border-black p-2">{index + 1}</td>
                <td className="border border-black p-2">{e.ngay}</td>
                <td className="border border-black p-2">{e.chu_de}</td>
                <td className="border border-black p-2">{e.total}</td>
                <td className="border border-black p-2">{e.rank}</td>
                <td className="border border-black p-2">{e.hieu_qua}</td>
                <td className="border border-black p-2">{e.reason}</td>
                <td
                  className={`border font-bold border-black p-2 text-center ${
                    e.tp_duyet === "Trả lại"
                      ? "text-red-600 font-semibold"
                      : e.tp_duyet === "Chờ duyệt"
                      ? "text-yellow-400 font-semibold"
                      : "text-green-400 font-semibold"
                  }`}
                >
                  {e.tp_duyet}
                </td>
                <td className="border border-black p-2">
                  <button
                    onClick={() => {
                      setSelectedName(e.name);
                      setMode("view");
                    }}
                    className="text-blue-600  hover:underline font-medium"
                  >
                    Xem
                  </button>
                </td>
                <td className="border border-black p-2">
                  <button
                    onClick={() => {
                      setSelectedName(e.name);
                      setMode("edit");
                    }}
                    className="text-green-600 hover:underline font-medium"
                  >
                    Sửa
                  </button>
                </td>
                {/* <td className="border border-black p-2">
                  <button
                    onClick={() => handleDelete(e.name, e.tp_duyet)}
                    className="text-red-600 hover:underline font-medium"
                  >
                    Xoá
                  </button>
                </td> */}
              </tr>
            ))}
            {sortedData.length === 0 && (
              <tr>
                <td colSpan="11" className="text-center text-gray-500 py-4">
                  Không có dữ liệu
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedName && mode === "view" && (
        <ChitietKz name={selectedName} onClose={() => setSelectedName(null)} />
      )}

      {selectedName && mode === "edit" && (
        <EditKz
          name={selectedName}
          onClose={() => {
            setSelectedName(null);
            fetchData();
          }}
        />
      )}
    </div>
  );
};

export default MyKaizen;
