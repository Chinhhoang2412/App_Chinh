import {
  faEye,
  faPen,
  faPlus,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import ViewIT from "./ViewIT";
import { toast } from "react-toastify";

const ListIT = () => {
  const [list, setList] = useState([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [tongPhut, setTongPhut] = useState(0);
  const [tbPhut, setTbPhut] = useState(0);

  const navigate = useNavigate();

  const handleEdit = (name) => {
    navigate(`/edit-it/${name}`); // Chuyển đến URL edit
  };

  // Hàm lấy ngày hôm qua và hôm nay
  const getDefaultDates = () => {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    return {
      today: today.toISOString().split("T")[0],
      yesterday: yesterday.toISOString().split("T")[0],
    };
  };

  useEffect(() => {
    if (list.length > 0) {
      const total = list.reduce((sum, item) => {
        if (!item.tg_xl) return sum;

        const val = item.tg_xl.toString().trim();
        let minutes = 0;

        // 🔹 Trường hợp dạng "0:45", "1:30", "2:05"
        if (val.includes(":")) {
          const [h, m] = val.split(":").map(Number);
          minutes = (h || 0) * 60 + (m || 0);
        }
        // 🔹 Trường hợp số đơn giản (ví dụ 1.5h, 2h, hoặc 90p)
        else if (!isNaN(parseFloat(val))) {
          const num = parseFloat(val);
          minutes = num < 12 ? num * 60 : num; // <12 => coi là giờ
        }
        // 🔹 Trường hợp ghi chữ “h” hoặc “p”
        else if (val.includes("h") || val.includes("p")) {
          const hMatch = val.match(/(\d+)\s*h/);
          const pMatch = val.match(/(\d+)\s*p/);
          minutes =
            (hMatch ? parseInt(hMatch[1]) * 60 : 0) +
            (pMatch ? parseInt(pMatch[1]) : 0);
        }

        return sum + minutes;
      }, 0);

      setTongPhut(total);
      setTbPhut(total / list.length);
    } else {
      setTongPhut(0);
      setTbPhut(0);
    }
  }, [list]);

  useEffect(() => {
    const { yesterday, today } = getDefaultDates();
    setFromDate(yesterday);
    setToDate(today);
    fetchList(yesterday, today);
  }, []);

  const fetchList = async (start, end) => {
    const apiUrl = `https://apps.htmp.vn:444/api/resource/Quan ly cong viec IT?limit=1000&fields=["name","ngay","ho_ten","bp_can_ho_tro","loai_loi","tg_xl","tg_bd","tg_kt","tinh_trang"]&filters=[["ngay",">=","${start}"],["ngay","<=","${end}"]]`;
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        "Content-Type": "application/json",
      },
    });
    const result = await response.json();
    if (response.ok) {
      setList(result.data);
    }
  };

  const formatDate = (dateString) => {
    const [year, month, day] = dateString.split("-");
    return `${day}-${month}-${year}`;
  };

  const handleFilter = (e) => {
    e.preventDefault();
    fetchList(fromDate, toDate);
  };

  const handleView = async (name) => {
    const apiUrl = `https://apps.htmp.vn:444/api/resource/Quan ly cong viec IT/${name}`;
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        "Content-Type": "application/json",
      },
    });
    const result = await response.json();
    if (response.ok) {
      setSelectedItem(result.data);
      setShowModal(true); // Hiển thị modal
    }
  };

  const handleDelete = async (name) => {
    const confirmDelete = window.confirm("Bạn có chắc chắn muốn xoá?");
    if (!confirmDelete) return;

    const apiUrl = `https://apps.htmp.vn:444/api/resource/Quan ly cong viec IT/${name}`;
    const response = await fetch(apiUrl, {
      method: "DELETE",
      headers: {
        Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        "Content-Type": "application/json",
      },
    });

    if (response.ok) {
      toast.success("Xoá thành công!");
      fetchList(fromDate, toDate);
    } else {
      toast.error("Xoá thất bại!");
    }
  };

  const formatMinutesToHourMinute = (minutes) => {
    const h = Math.floor(minutes / 60);
    const m = Math.round(minutes % 60);
    if (h === 0) return `${m} phút`;
    if (m === 0) return `${h} giờ`;
    return `${h} giờ ${m} phút`;
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="bg-purple-600 flex items-center justify-between p-2">
        <button className="text-white">
          <Link to="/">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </Link>
        </button>
        <span className="text-white text-4xl font-bold">
          BÁO CÁO CÔNG VIỆC HẰNG NGÀY
        </span>
        <Link
          to="/add-it"
          className="bg-blue-500 font-bold text-white text-1xl py-1 px-2 rounded-md "
        >
          <FontAwesomeIcon icon={faPlus} /> Thêm mới
        </Link>
      </div>

      {/* Bộ lọc */}
      <div className="p-4 flex justify-center gap-20 bg-gray-100">
        <div className="flex flex-row items-center gap-1">
          <label className="font-medium text-black mb-1">Start:</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="border border-gray-300 rounded-md p-2"
          />
        </div>
        <div className="flex flex-row items-center gap-1">
          <label className="font-medium text-black mb-1">End:</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="border border-gray-300 rounded-md p-2"
          />
        </div>
        <div className="flex items-center justify-center">
          <button
            onClick={handleFilter}
            className="bg-blue-500 text-white font-medium p-4 rounded-md hover:bg-blue-600"
          >
            Lọc
          </button>
        </div>

        <div className="bg-yellow-100 border border-yellow-400 rounded-md px-4 py-2 text-gray-800">
          <p className="font-semibold">
            ⏱ Tổng thời gian xử lý:{" "}
            <span className="text-blue-700">
              {formatMinutesToHourMinute(tongPhut)}
            </span>
          </p>
          <p className="font-semibold">
            ⚖️ Trung bình:{" "}
            <span className="text-green-700">
              {formatMinutesToHourMinute(tbPhut)} / lỗi
            </span>
          </p>
        </div>
      </div>

      {/* Danh sách kết quả */}
      <div className="p-4 flex-1 overflow-y-auto bg-white">
        {list.length > 0 ? (
          <table className="min-w-full border border-gray-300 text-left">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 border text-center">STT</th>
                <th className="px-4 py-2 border text-center">Ngày</th>
                <th className="px-4 py-2 border text-center">Người tạo</th>
                <th className="px-4 py-2 border text-center">BP cần hỗ trợ</th>
                <th className="px-4 py-2 border text-center">Loại lỗi</th>
                <th className="px-4 py-2 border text-center">Tg bắt đầu</th>
                <th className="px-4 py-2 border text-center">Tg kết thúc</th>
                <th className="px-4 py-2 border text-center">Tg xử lý</th>
                <th className="px-4 py-2 border text-center">Tình trạng</th>
                <th colSpan={3} className="px-4 py-2 border text-center">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody>
              {list.map((item, index) => (
                <tr
                  key={item.name}
                  className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                >
                  <td className="px-4 py-2 border">{index + 1}</td>
                  <td className="px-4 py-2 border">{formatDate(item.ngay)}</td>
                  <td className="px-4 py-2 border">{item.ho_ten}</td>
                  <td className="px-4 py-2 border">{item.bp_can_ho_tro}</td>
                  <td className="px-4 py-2 border text-center">
                    {item.loai_loi}
                  </td>
                  <td className="px-4 py-2 border text-center">{item.tg_bd}</td>
                  <td className="px-4 py-2 border text-center">{item.tg_kt}</td>
                  <td className="px-4 py-2 border text-center">{item.tg_xl}</td>
                  <td className="px-4 py-2 border text-center">
                    <span
                      className={`px-2 py-1 font-bold rounded text-white ${
                        item.tinh_trang === "OK" ? "bg-green-500" : "bg-red-500"
                      }`}
                    >
                      {item.tinh_trang}
                    </span>
                  </td>
                  <td className="border text-center">
                    <button
                      className="text-blue-500 px-4 py-2 hover:text-blue-700 transition-colors"
                      onClick={() => handleView(item.name)}
                    >
                      <FontAwesomeIcon icon={faEye} />
                    </button>
                  </td>
                  <td className=" border text-center">
                    <button
                      onClick={() => handleEdit(item.name)}
                      className="text-blue-500 px-4 py-2 hover:text-blue-700 "
                    >
                      <FontAwesomeIcon icon={faPen} />
                    </button>
                  </td>
                  <td className="border text-center">
                    <button
                      onClick={() => handleDelete(item.name)}
                      className="text-red-500 px-4 py-2 hover:text-red-700"
                    >
                      <FontAwesomeIcon icon={faTrash} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-center text-gray-500">Không có dữ liệu.</p>
        )}
      </div>
      {showModal && (
        <ViewIT item={selectedItem} onClose={() => setShowModal(false)} />
      )}
    </div>
  );
};

export default ListIT;
