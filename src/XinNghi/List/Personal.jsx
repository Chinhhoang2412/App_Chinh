import React, { useEffect, useState } from "react";
import Add from "../Crud/Add";
import UploadGiayTo from "../Crud/UploadGiayTo";
import ViewGT from "../Crud/ViewGT";

const Personal = () => {
  const [data, setData] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [openAdd, setOpenAdd] = useState(false); // ✅ trạng thái mở modal
  const [openUpload, setOpenUpload] = useState(null);
  const [openView, setOpenView] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("employee");
    if (stored) {
      const parsedUser = JSON.parse(stored);
      setUser(parsedUser);
    }
  }, []);

  // ✅ Khi có user → gọi API
  useEffect(() => {
    if (user?.ma_nv) {
      fetchData();
    }
  }, [user]);

  // ✅ Fetch data
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await fetch(
        `https://apps.htmp.vn:444/api/resource/Don xin nghi/?limit=1000&fields=["name","ho_ten","ma_nv","bo_phan","chuc_danh","che_do","tong_ngay_nghi","tg_bd","trang_thai"]&filters=[["ma_nv","=","${user.ma_nv}"]]`,
        {
          method: "GET",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        }
      );
      const result = await response.json();
      if (result?.data) {
        // parse list_nghi nếu cần
        const parsedData = result.data.map((item) => ({
          ...item,
          list_nghi: item.list_nghi ? JSON.parse(item.list_nghi) : [],
        }));
        setData(parsedData);
      } else {
        setError("Không có dữ liệu phù hợp.");
      }
    } catch (err) {
      console.error(err);
      setError("Lỗi khi tải dữ liệu!");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (item) => {
    const confirmDelete = window.confirm(
      `Bạn có chắc muốn xoá đơn ${item.name}?`
    );
    if (!confirmDelete) return;

    try {
      setLoading(true);
      const res = await fetch(
        `https://apps.htmp.vn:444/api/resource/Don xin nghi/${item.name}`,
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
            {data.length > 0 ? (
              data.map((item, index) => (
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
                  <td className="border px-2 py-1 text-center">{item.tg_bd}</td>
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
      {openView && <ViewGT don={openView} onClose={() => setOpenView(null)} />}
    </div>
  );
};

export default Personal;
