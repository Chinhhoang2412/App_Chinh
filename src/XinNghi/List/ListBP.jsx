import React, { useEffect, useState } from "react";
import Add from "../Crud/Add";
import UploadGiayTo from "../Crud/UploadGiayTo";
import View from "../Crud/ViewGT";
import Select from "react-select";

const ListBP = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [boPhanOptions, setBoPhanOptions] = useState([]);
  const [selectedBoPhan, setSelectedBoPhan] = useState(null);

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [openAdd, setOpenAdd] = useState(false); // ✅ trạng thái mở modal
  const [openUpload, setOpenUpload] = useState(null);
  const [openView, setOpenView] = useState(null);
  const [fromDate, setFromDate] = useState(""); // từ ngày
  const [toDate, setToDate] = useState(""); // đến ngày

  useEffect(() => {
    const stored = localStorage.getItem("employee");
    if (stored) {
      const parsedUser = JSON.parse(stored);
      setUser(parsedUser);
    }
  }, []);

  useEffect(() => {
    const now = new Date();
    const vnOffset = 7 * 60; // UTC+7 in minutes
    const localDate = new Date(now.getTime() + vnOffset * 60 * 1000 );

    const firstDay = new Date(localDate.getFullYear(), localDate.getMonth(), 1);
    const lastDay = new Date(
      localDate.getFullYear(),
      localDate.getMonth() + 1,
      0
    );

    const formatDate = (d) => d.toISOString().slice(0, 10);

    setFromDate(formatDate(firstDay));
    setToDate(formatDate(lastDay));
  }, []);

   useEffect(() => {
    if (!user?.phong_ban) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const filters = [
          ["phong_ban", "=", user.phong_ban],
          ["trang_thai", "!=", "Đã duyệt"],
        ];

        if (fromDate && toDate) {
          filters.push(["tg_bd", ">=", fromDate]);
          filters.push(["tg_bd", "<=", toDate]);
        }

        const url = `http://apps.htmp.vn:8000/api/resource/Don xin nghi/?limit=1000&fields=["name","ho_ten","ma_nv","bo_phan","chuc_danh","che_do","tong_ngay_nghi","tg_bd","trang_thai"]&filters=${encodeURIComponent(
          JSON.stringify(filters)
        )}`;

        const response = await fetch(url, {
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
        });

        const result = await response.json();
        if (result.data) {
          // Filter bộ phận nếu đã chọn
          const filtered = selectedBoPhan
            ? result.data.filter((i) => i.bo_phan === selectedBoPhan.value)
            : result.data;

          setData(result.data);
          setFilteredData(filtered);

          const uniqueBP = [
            ...new Set(result.data.map((i) => i.bo_phan).filter(Boolean)),
          ];
          setBoPhanOptions(uniqueBP.map((bp) => ({ value: bp, label: bp })));
        } else {
          setError("Không có dữ liệu phù hợp.");
          setData([]);
          setFilteredData([]);
        }
      } catch (err) {
        console.error(err);
        setError("Lỗi khi tải dữ liệu!");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, fromDate, toDate, selectedBoPhan]);

  const handleDelete = async (item) => {
    const confirmDelete = window.confirm(
      `Bạn có chắc muốn xoá đơn ${item.name}?`
    );
    if (!confirmDelete) return;

    try {
      setLoading(true);
      const res = await fetch(
        `http://apps.htmp.vn:8000/api/resource/Don xin nghi/${item.name}`,
        {
          method: "DELETE",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
        }
      );
      if (res.ok) {
        alert("Đã xoá thành công!");
        fetchData();
      } else {
        const text = await res.text();
        alert("Lỗi xoá đơn: " + text);
      }
    } catch (err) {
      console.error("Lỗi khi xoá:", err);
      alert("Không thể xoá đơn!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-xl font-semibold">Đơn xin nghỉ</h2>
        <div>
          <label className="block text-sm">Từ ngày</label>
          <input
            type="date"
            className="border px-2 py-1 rounded"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm">Đến ngày</label>
          <input
            type="date"
            className="border px-2 py-1 rounded"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
        </div>
        <button
          onClick={() => setOpenAdd(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          + Thêm mới
        </button>
      </div>

      {loading && <p>Đang tải dữ liệu...</p>}
      {error && <p className="text-red-500">{error}</p>}

      {/* ✅ Gọi modal Add */}
      {openAdd && (
        <Add
          onClose={() => setOpenAdd(false)}
          onSuccess={() => {
            setOpenAdd(false);
            fetchData(); // reload lại list
          }}
        />
      )}

      <div className="mb-3 w-64">
        <Select
          options={boPhanOptions}
          value={selectedBoPhan}
          onChange={setSelectedBoPhan}
          placeholder="Chọn bộ phận..."
          isClearable
        />
      </div>

      {/* Table */}
      {!loading && !error && (
        <table className="w-full border border-gray-300 text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-2 py-1">STT</th>
              <th className="border px-2 py-1">Họ tên</th>
              <th className="border px-2 py-1">Mã NV</th>
              <th className="border px-2 py-1">Bộ phận</th>
              <th className="border px-2 py-1">Chức danh</th>
              <th className="border px-2 py-1">Chế độ</th>
              <th className="border px-2 py-1">Tổng ngày nghỉ</th>
              <th className="border px-2 py-1">Từ ngày</th>
              <th className="border px-2 py-1">Trạng thái</th>
              <th className="border px-2 py-1" colSpan={3}>
                Giấy tờ
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredData.length > 0 ? (
              filteredData.map((item, index) => (
                <tr key={item.name} className="hover:bg-gray-50">
                  <td className="border px-2 py-1 text-center">{index + 1}</td>
                  <td className="border px-2 py-1">{item.ho_ten}</td>
                  <td className="border px-2 py-1 text-center">{item.ma_nv}</td>
                  <td className="border px-2 py-1">{item.bo_phan}</td>
                  <td className="border px-2 py-1">{item.chuc_danh}</td>
                  <td className="border px-2 py-1">{item.che_do}</td>
                  <td className="border px-2 py-1 text-center">
                    {item.tong_ngay_nghi}
                  </td>
                  <td className="border px-2 py-1">{item.tg_bd}</td>
                  <td
                    className={`border px-2 py-1 text-center font-medium ${
                      item.trang_thai === "Đã duyệt"
                        ? "bg-green-100 text-green-700"
                        : item.trang_thai === "Từ chối"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {item.trang_thai}
                  </td>
                  <td className="border px-2 py-1 text-center">
                    <button
                      onClick={() => setOpenUpload(item)} // truyền cả item (đơn nghỉ)
                      className="text-blue-600 hover:underline"
                    >
                      Tải giấy tờ
                    </button>
                  </td>
                  <td className="border px-2 py-1 text-center">
                    <button
                      onClick={() => setOpenView(item)}
                      className="text-green-600 hover:underline"
                    >
                      Xem giấy tờ
                    </button>
                  </td>
                  <td className="border px-2 py-1 text-center">
                    <button
                      onClick={() => handleDelete(item)}
                      className="text-red-600 hover:underline"
                    >
                      Xoá
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="12"
                  className="border text-center py-3 text-gray-500"
                >
                  Không có dữ liệu
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
      {openUpload && (
        <UploadGiayTo
          don={openUpload}
          onClose={() => setOpenUpload(null)}
          onSuccess={() => {
            setOpenUpload(null);
            fetchData(); // refresh lại list
          }}
        />
      )}
      {openView && <View don={openView} onClose={() => setOpenView(null)} />}
    </div>
  );
};

export default ListBP;
