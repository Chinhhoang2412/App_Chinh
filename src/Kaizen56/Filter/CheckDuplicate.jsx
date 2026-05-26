import React, { useEffect, useState } from "react";
import ChitietKz from "../Crud/ChitietKz";
import { toast } from "react-toastify";

const CheckDuplicate = () => {
  const [data, setData] = useState([]);
  const [maHang, setMaHang] = useState("");
  const [chuDe, setChuDe] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedName, setSelectedName] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);

    try {
      const filters = [];

      if (maHang.trim()) {
        filters.push(["ma_sp", "like", `%${maHang.trim()}%`]);
      }

      if (chuDe.trim()) {
        filters.push(["chu_de", "like", `%${chuDe.trim()}%`]);
      }

      const fields = JSON.stringify([
        "name",
        "ngay",
        "ma_sp",
        "chu_de",
        "ma_nv",
        "ho_ten",
        "bo_phan",
        "phong_ban",
        "kz_duyet",
      ]);

      const response = await fetch(
        `https://apps.htmp.vn:444/api/resource/Kaizen?limit=500&fields=${fields}&filters=${JSON.stringify(
          filters
        )}`,
        {
          method: "GET",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        }
      );

      const result = await response.json();

      if (response.ok) {
        setData(Array.isArray(result.data) ? result.data : []);
      } else {
        toast.error("Không tải được dữ liệu");
      }
    } catch (error) {
      console.error(error);
      toast.error("Có lỗi xảy ra khi tải dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setMaHang("");
    setChuDe("");

    setTimeout(() => {
      fetchData();
    }, 0);
  };

  const mapTrangThai = (status) => {
    if (status === "Chờ duyệt") return "Chờ kiểm tra";
    if (status === "Duyệt") return "Đã kiểm tra";
    return status || "";
  };

  return (
    <div className="p-2">
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <input
          type="text"
          placeholder="Mã hàng"
          value={maHang}
          onChange={(e) => setMaHang(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") fetchData();
          }}
          className="rounded border border-black px-2 py-1"
        />

        <input
          type="text"
          placeholder="Chủ đề"
          value={chuDe}
          onChange={(e) => setChuDe(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") fetchData();
          }}
          className="rounded border border-black px-2 py-1"
        />

        <button
          onClick={fetchData}
          disabled={loading}
          className="rounded bg-green-500 px-4 py-2 text-white disabled:opacity-60"
        >
          {loading ? "Đang tìm..." : "Tìm kiếm"}
        </button>

        <button
          onClick={handleReset}
          className="rounded bg-gray-500 px-4 py-2 text-white"
        >
          Làm mới
        </button>

        <div className="font-semibold">Tổng: {data.length}</div>
      </div>

      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-gray-200">
            <th className="border border-black p-2">STT</th>
            <th className="border border-black p-2">Ngày</th>
            <th className="border border-black p-2">Mã hàng</th>
            <th className="border border-black p-2">Chủ đề</th>
            <th className="border border-black p-2">Mã NV</th>
            <th className="border border-black p-2">Họ tên</th>
            <th className="border border-black p-2">Bộ phận</th>
            <th className="border border-black p-2">Phòng ban</th>
            <th className="border border-black p-2">Trạng thái</th>
            <th className="border border-black p-2">Hành động</th>
          </tr>
        </thead>

        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={10}
                className="border border-black p-4 text-center text-gray-500"
              >
                Không có dữ liệu
              </td>
            </tr>
          ) : (
            data.map((item, index) => (
              <tr key={item.name}>
                <td className="border border-black p-2 text-center">
                  {index + 1}
                </td>
                <td className="border border-black p-2">{item.ngay}</td>
                <td className="border border-black p-2">{item.ma_sp}</td>
                <td className="border border-black p-2">{item.chu_de}</td>
                <td className="border border-black p-2">{item.ma_nv}</td>
                <td className="border border-black p-2">{item.ho_ten}</td>
                <td className="border border-black p-2">{item.bo_phan}</td>
                <td className="border border-black p-2">{item.phong_ban}</td>

                <td
                  className={`border border-black p-2 font-semibold
                    ${item.kz_duyet === "Trả lại" ? "text-red-600" : ""}
                    ${item.kz_duyet === "Duyệt" ? "text-green-600" : ""}
                    ${item.kz_duyet === "Chờ duyệt" ? "text-yellow-600" : ""}
                  `}
                >
                  {mapTrangThai(item.kz_duyet)}
                </td>

                <td className="border border-black p-2 text-center">
                  <button
                    onClick={() => setSelectedName(item.name)}
                    className="rounded bg-blue-500 px-2 py-1 text-white"
                  >
                    Xem
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {selectedName && (
        <ChitietKz name={selectedName} onClose={() => setSelectedName(null)} />
      )}
    </div>
  );
};

export default CheckDuplicate;