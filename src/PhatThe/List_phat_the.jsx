import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChartSimple, faList, faPlus } from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";
import Phat_the from "./Phat_the"; // Import dialog
import { toast } from "react-toastify";
import Chi_tiet_phat_the from "./Chi_tiet";

const List_phat_the = () => {
  const [showDialog, setShowDialog] = useState(false); // State để hiển thị dialog
  const [dataList, setDataList] = useState([]); // State lưu trữ dữ liệu fetch từ API
  const [filters, setFilters] = useState({
    ngay: "",
    zone: "",
    bo_phan: "",
    pic_ho_ten: "",
  });
  
  const [showDetailDialog, setShowDetailDialog] = useState(false); // State để hiển thị dialog chi tiết
  const [selectedItem, setSelectedItem] = useState(null);

    const fetchData = async (queryFilters) => {
      try {
        const query = new URLSearchParams({
          filters: JSON.stringify(queryFilters),
          fields: JSON.stringify([
            "name", "pic_ma_nv", "pic_ho_ten", 
            "zone", "bo_phan", "the_do", 
            "the_vang", "creation", "ly_do_phat"
          ]),
        });

        const response = await fetch(
          `https://apps.htmp.vn:444/api/resource/Phat the PIC?${query.toString()}`,
          {
            method: "GET",
            headers: {
              Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
              "Content-Type": "application/json",
            },
          }
        );
        const result = await response.json();
        setDataList(result.data);
        if (result.data.length === 0) {
          toast.info("Không có dữ liệu phù hợp.");
        }
      } catch (error) {
        toast.error("Lỗi khi tải dữ liệu.");
      }
    };

    useEffect(() => {
      const queryFilters = [];
  
      if (filters.ngay) queryFilters.push(["creation", "like", `${filters.ngay}%`]);
      if (filters.zone) queryFilters.push(["zone", "like", `%${filters.zone}%`]);
      if (filters.bo_phan) queryFilters.push(["bo_phan", "like", `%${filters.bo_phan}%`]);
      if (filters.pic_ho_ten) queryFilters.push(["pic_ho_ten", "like", `%${filters.pic_ho_ten}%`]);
  
      fetchData(queryFilters);
    }, [filters]);

    const handleFilterChange = (e) => {
      const { name, value } = e.target;
      setFilters((prev) => ({
        ...prev,
        [name]: value,
      }));
    };

    const formatDate = (dateString) => {
      const date = new Date(dateString); // Tạo đối tượng Date từ chuỗi
      const day = String(date.getDate()).padStart(2, "0"); // Lấy ngày và thêm số 0 nếu cần
      const month = String(date.getMonth() + 1).padStart(2, "0"); // Tháng bắt đầu từ 0 nên cần +1
      const year = date.getFullYear(); // Lấy năm
    
      return `${day}/${month}/${year}`; // Trả về chuỗi theo định dạng dd/mm/yyyy
    };

  const openDetailDialog = (item) => {
    setSelectedItem(item); // Set the selected item
    setShowDetailDialog(true); // Show the detail dialog
  };

  return (
    <div className="flex flex-col h-screen">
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
        <span className="text-white text-4xl font-bold">PHẠT THẺ 5S</span>
        <Link to='/thong-ke-phat-the' className="bg-blue-500 font-bold text-white text-2xl py-1 px-2 rounded-md ">
          <FontAwesomeIcon icon={faChartSimple} />
        </Link>
        <button
          onClick={() => setShowDialog(true)} // Hiển thị dialog khi bấm Add
          className="bg-blue-500 font-bold text-white text-1xl py-1 px-2 rounded-md "
        >
          <FontAwesomeIcon icon={faPlus} /> Thêm mới
        </button>
      </div>

      <div className="bg-gray-100 p-4 mt-2 rounded-md">
        {/* filter */}
        <div className="grid grid-cols-2 lg:grid-cols-4 mx-2 text-center gap-3">
          <div>
            <span>Tháng: </span>
            <input
              type="month"
              name="ngay"
              value={filters.ngay}
              onChange={handleFilterChange}
              className="border text-center rounded"
            />
          </div>
          <div>
            <span>Bộ phận: </span>
            <input
              type="text"
              name="bo_phan"
              value={filters.bo_phan}
              onChange={handleFilterChange}
              placeholder="..."
              className="border text-center rounded w-1/2"
            />
          </div>
          <div>
            <span>Zone: </span>
            <input
              type="text"
              name="zone"
              value={filters.zone}
              onChange={handleFilterChange}
              placeholder="..."
              className="border text-center rounded w-1/2"
            />
          </div>
          <div>
            <span>Họ tên: </span>
            <input
              type="text"
              name="pic_ho_ten"
              value={filters.pic_ho_ten}
              onChange={handleFilterChange}
              placeholder="..."
              className="border text-center rounded w-1/2"
            />
          </div>
        </div>
      </div>

      {/* Bảng dữ liệu */}
      <div className="mx-3 p-1 flex-grow overflow-y-auto">
        <table className="w-full text-center table-auto border-collapse">
          <thead>
            <tr className="bg-green-400 sticky top-0">
              <th className="border px-4 py-2">STT</th>
              <th className="border px-4 py-2">Ngày</th>
              <th className="border px-4 py-2">Bộ phận</th>
              <th className="border px-4 py-2">Zone</th>
              <th className="border px-4 py-2">PIC - Mã NV</th>
              <th className="border px-4 py-2">PIC - Họ tên</th>
              <th className="border px-4 py-2">Thẻ vàng</th>
              <th className="border px-4 py-2">Thẻ đỏ</th>
              <th className="border px-4 py-2">Chi tiết</th>
            </tr>
          </thead>
          <tbody>
            {dataList.map((item, index) => (
              <tr key={item.name}>
                <td className="border px-4 py-2">{index + 1}</td>
                <td className="border px-4 py-2">
                  {formatDate(item.creation)}
                </td>
                <td className="border px-4 py-2">{item.bo_phan}</td>
                <td className="border px-4 py-2">{item.zone}</td>
                <td className="border px-4 py-2">{item.pic_ma_nv}</td>
                <td className="border px-4 py-2 text-left">{item.pic_ho_ten}</td>
                <td className="border px-4 py-2 text-center">
                  {item.the_vang ? (
                    <span className="inline-block w-8 h-4 bg-yellow-300"></span>
                  ) : (
                    ""
                  )}
                </td>
                {/* Hiển thị ký hiệu cho Thẻ Đỏ */}
                <td className="border px-4 py-2 text-center">
                  {item.the_do ? (
                    <span className="inline-block w-8 h-4 bg-red-500"></span>
                  ) : (
                    ""
                  )}
                </td>
                <td className="border px-4 py-2">
                  <button
                    onClick={() => openDetailDialog(item)} // Hiển thị dialog chi tiết khi bấm
                    className="bg-blue-500 text-white px-2 py-1 rounded-md"
                  >
                    <FontAwesomeIcon icon={faList}/>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Hiển thị dialog khi showDialog là true */}
      {showDialog && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-4 rounded-md w-full max-w-3xl">
            
            <Phat_the onClose={() => setShowDialog(false)} />
          </div>
        </div>
      )}
      {showDetailDialog && selectedItem && (
        <Chi_tiet_phat_the
          onClose={() => setShowDetailDialog(false)} // Đóng dialog khi bấm
          details={selectedItem} // Truyền dữ liệu item vào component chi tiết
        />
      )}
    </div>
  );
};

export default List_phat_the;
