import {
  faChartSimple,
  faEye,
  faPen,
  faPlus,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import View from "./View";
import { toast } from "react-toastify";
import { Loi } from "./Data";
import Select from "react-select";

const List = () => {
  const [list, setList] = useState([]);
  const [filteredList, setFilteredList] = useState([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [maTb, setMaTb] = useState("");
  const [maPT, setMaPT] = useState("");
  const [maLoi, setMaLoi] = useState("");
  const [plLoi, setPlLoi] = useState("");
  const [total,setTotal]= useState(0)
  const [dungMay, setDungMay] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const navigate = useNavigate();

  const plOptions = Loi.map((item) => ({
    label: item.pl_loi,
    value: item.pl_loi,
  }));

  const applyFilters = () => {
    const filtered = list.filter((item) => {
      // Điều kiện lọc
      const matchesMaTb = maTb ? item.ma_tb.includes(maTb) : true; // Lọc theo mã thiết bị
      const matchesMaPT = maPT ? item.ma_phu_tro.includes(maPT) : true; // Lọc theo mã thiết bị

      const matchesMaLoi = maLoi ? item.ma_loi.includes(maLoi) : true; // Lọc theo mã lỗi
      const matchesDungMay =
        dungMay !== null ? item.dung_may === dungMay : true; // Lọc theo dừng máy

      return matchesMaTb && matchesMaPT && matchesMaLoi && matchesDungMay;
    });

    setFilteredList(filtered); // Cập nhật danh sách lọc
  };

  useEffect(() => {
    applyFilters(); // Chạy applyFilters mỗi khi các giá trị liên quan thay đổi
  }, [list, maTb, maPT, maLoi, dungMay]);

  const handleEdit = (name, ngay) => {
    const today = new Date();
    const targetDate = new Date(ngay);
    const differenceInDays = (today - targetDate) / (1000 * 60 * 60 * 24);

    if (differenceInDays <= 3 && differenceInDays >= 0) {
      navigate(`/edit/${name}`); // Chuyển đến URL chỉnh sửa
    } else {
      toast.warning("Bạn chỉ có thể chỉnh sửa trong vòng 3 ngày!");
    }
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
    const { yesterday, today } = getDefaultDates();
    setFromDate(yesterday);
    setToDate(today);
  }, []);

  useEffect(() => {
    fetchList();
  }, [fromDate, toDate]);

  const fetchList = async () => {
    const { yesterday, today } = getDefaultDates();
    const effectiveFromDate = fromDate || yesterday;
    const effectiveToDate = toDate || today;

    const filters = [];
    if (effectiveFromDate) filters.push(`["ngay",">=","${effectiveFromDate}"]`);
    if (effectiveToDate) filters.push(`["ngay","<=","${effectiveToDate}"]`);

    const apiUrl = `https://apps.htmp.vn:444/api/resource/Sua chua may thiet bi?limit=1000&fields=["name","ngay","ma_tb","ma_phu_tro","pl_loi","hien_trang","ma_loi","tg_xl","tg_bd","tg_kt","dung_may","tinh_trang"]&filters=[${filters.join(
      ","
    )}]`;
    try {
      const response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const result = await response.json();
        setList(result.data);
        setFilteredList(result.data);
      } else {
        toast.error("Lỗi khi lấy dữ liệu!");
      }
    } catch (error) {
      toast.error("Lỗi kết nối đến API!");
    }
  };

  const formatDate = (dateString) => {
    const [year, month, day] = dateString.split("-");
    return `${day}-${month}-${year}`;
  };

  const handleView = async (name) => {
    const apiUrl = `https://apps.htmp.vn:444/api/resource/Sua chua may thiet bi/${name}`;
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

  const convertTime = (timeString) => {
    if (!timeString) return ""; // Trả về chuỗi rỗng nếu không có giá trị
    const [hours, minutes] = timeString.split(":").map(Number); // Tách giờ và phút
    return hours * 60 + minutes; // Chuyển thành phút và thêm đơn vị
  };

  useEffect(() => {
  const totalTime = filteredList.reduce((acc, item) => {
    if (item.tg_xl){
      const [h,m]=item.tg_xl.split(":").map(Number);
      const totalMinutes = h*60 + m;
      return acc + totalMinutes;
    }
    return acc;
  }, 0);

  setTotal(totalTime); // Cập nhật giá trị trong state
}, [filteredList]);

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
        <span></span>
        <span className="text-white text-4xl font-bold">
          SỬA CHỮA MÁY, THIẾT BỊ
        </span>
        <button title="Thống kê" className="h-10 w-10 rounded-lg bg-white">
          <Link to="/tk-cd">
            <FontAwesomeIcon
              className="h-8 w-8 text-orange-500"
              icon={faChartSimple}
            />
          </Link>
        </button>
        <Link
          to="/them-loi"
          className="bg-blue-500 font-bold text-white text-1xl py-1 px-2 rounded-md "
        >
          <FontAwesomeIcon icon={faPlus} /> Thêm mới
        </Link>
      </div>

      <div className="p-2 flex flex-wrap justify-between gap-4 bg-gray-100">
        {/* Ngày bắt đầu */}
        <div className="w-full sm:w-auto flex flex-row items-center gap-1">
          <label className="font-medium text-black mb-1">Start:</label>
          <input
            type="date"
            value={fromDate || ""}
            onChange={(e) => setFromDate(e.target.value)}
            className="border border-gray-300 rounded-md p-2 w-full sm:w-auto"
          />
        </div>

        {/* Ngày kết thúc */}
        <div className="w-full sm:w-auto flex flex-row items-center gap-1">
          <label className="font-medium text-black mb-1">End:</label>
          <input
            type="date"
            value={toDate || ""}
            onChange={(e) => setToDate(e.target.value)}
            className="border border-gray-300 rounded-md p-2 w-full sm:w-auto"
          />
        </div>

        <div className="flex flex-row items-center gap-1">
          <label className="font-medium text-black mb-1">Mã TB:</label>
          <div className="">
          <input
            type="text"
            value={maTb}
            onChange={(e) => setMaTb(e.target.value)}
            placeholder="Mã thiết bị"
            className="w-28 border border-gray-300 p-2 rounded-md"
          />
          </div>
        </div>

        <div className="flex flex-row items-center gap-1">
          <label className="font-medium text-black mb-1">Mã PT:</label>
          <div className="">
          <input
            type="text"
            value={maPT}
            onChange={(e) => setMaPT(e.target.value)}
            placeholder="Mã phụ trợ"
            className="w-28 border border-gray-300 p-2 rounded-md"
          />
          </div>
        </div>

        {/* Mã lỗi */}
        <div className="flex flex-row items-center gap-1">
          <label className="font-medium text-black mb-1">Mã lỗi:</label>
          <input
            type="text"
            value={maLoi}
            onChange={(e) => setMaLoi(e.target.value)}
            placeholder="Mã lỗi"
            className="w-28 border border-gray-300 p-2 rounded-md"
          />
        </div>

        <div className="w-full sm:w-auto flex flex-row items-center gap-1">
          <label className="font-medium text-black mb-1">Dừng máy:</label>
          <select
            value={dungMay !== null ? dungMay : ""}
            onChange={(e) =>
              setDungMay(e.target.value === "" ? null : Number(e.target.value))
            }
            className="border border-gray-300 rounded-md p-2 w-full sm:w-auto"
          >
            <option value="">Tất cả</option>
            <option value="1">Có</option>
            <option value="0">Không</option>
          </select>
        </div>

        <div className="w-full sm:w-auto flex flex-row items-center gap-1">
          <label className="font-medium text-black mb-1">OEE: {(total/112/24/60*100).toFixed(2)}%</label>
          
        </div>
        {/* Nút lọc */}
        
      </div>

      {/* Danh sách kết quả */}
      <div className="p-2 flex-1 overflow-y-auto bg-white">
        {filteredList.length > 0 ? (
          <table className="min-w-full border border-gray-300 text-left">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-2 py-2 border text-center">STT</th>
                <th className="px-2 py-2 border text-center">Ngày</th>
                <th className="px-2 py-2 border text-center">Mã TB</th>
                <th className="px-2 py-2 border text-center">Phụ trợ</th>
                <th className="px-2 py-2 border text-center">Loại lỗi</th>
                <th className="px-2 py-2 border text-center">Mã lỗi</th>
                <th className="px-2 py-2 border text-center">Tg bắt đầu</th>
                <th className="px-2 py-2 border text-center">Tg kết thúc</th>
                <th className="px-2 py-2 border text-center">Tg xử lý ({total})</th>
                <th className="px-2 py-2 border text-center">Tình trạng</th>
                <th className="px-2 py-2 border text-center">Dừng máy</th>
                <th colSpan={2} className="px-2 py-2 border text-center">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredList.map((item, index) => (
                <tr
                  key={item.name}
                  className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                >
                  <td className="px-2 py-2 border">{index + 1}</td>
                  <td className="px-2 py-2 border">{formatDate(item.ngay)}</td>
                  <td className="px-2 py-2 border">{item.ma_tb}</td>
                  <td className="px-2 py-2 border text-center">
                    {item.ma_phu_tro}
                  </td>
                  <td className="px-2 py-2 border text-center">
                    {item.pl_loi}
                  </td>
                  <td className="px-2 py-2 border text-center">
                    {item.ma_loi}
                  </td>
                  <td className="px-2 py-2 border text-center">{item.tg_bd}</td>
                  <td className="px-2 py-2 border text-center">{item.tg_kt}</td>
                  <td className="px-2 py-2 border text-center">{convertTime(item.tg_xl)}</td>
                  <td className="px-2 py-2 border text-center">
                  <span
                      className={`px-2 py-1 font-bold rounded text-white ${
                        item.tinh_trang === "OK" ? "bg-green-500" : "bg-red-500"
                      }`}
                    >
                      {item.tinh_trang}
                    </span>
                  </td>
                  <td className="px-2 py-2 border text-center">
                    {item.dung_may === 1 && (
                      <span className="text-red-500 font-bold">✓</span>
                    )}
                  </td>
                  <td className="border text-center">
                    <button
                      className="text-blue-500 px-2 py-2 hover:text-blue-700 transition-colors"
                      onClick={() => handleView(item.name)}
                    >
                      <FontAwesomeIcon icon={faEye} />
                    </button>
                  </td>
                  <td className="border text-center">
                    <button
                      onClick={() => handleEdit(item.name, item.ngay)}
                      className={`px-2 py-2 transition-colors ${
                        (new Date() - new Date(item.ngay)) /
                          (1000 * 60 * 60 * 24) <=
                        3
                          ? "text-blue-500 hover:text-blue-700"
                          : "text-gray-400 cursor-not-allowed"
                      }`}
                      disabled={
                        (new Date() - new Date(item.ngay)) /
                          (1000 * 60 * 60 * 24) >
                        3
                      }
                    >
                      <FontAwesomeIcon icon={faPen} />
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
        <View item={selectedItem} onClose={() => setShowModal(false)} />
      )}
    </div>
  );
};

export default List;
