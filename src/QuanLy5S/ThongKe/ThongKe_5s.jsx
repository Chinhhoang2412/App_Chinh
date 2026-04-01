import React, { useState, useEffect } from "react";
import Rank_gan_nhat from "./PhanLoai/Rank_gan_nhat";
import { Link } from "react-router-dom";
import Phat_hien from "./PhanLoai/Phat_hien";
import { sortDataByPredefinedOrder } from "./sort";
import So_sanh from "./PhanLoai/So_sanh";
import Rank_tb from "./PhanLoai/Rank_tb";

const ThongKe_5s = () => {
  const getCurrentMonth = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Tháng bắt đầu từ 0 nên +1 và đảm bảo có 2 chữ số
    return `${year}-${month}`;
  };

  const [month, setMonth] = useState(getCurrentMonth);
  const [filteredData, setFilteredData] = useState([]);
  const [allData, setAllData] = useState([]);
  const [allDataTB, setAllDataTB] = useState([]);
  const [filteredDataTB, setFilteredDataTB] = useState([]);



  const fetchData = async () => {
    try {
      const response = await fetch(
        `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.getlisterror.getAllData5s`, // Truyền tháng vào API
        {
          method: "GET",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        }
      );
      const data = await response.json();
      setAllData(data.message); // Cập nhật dữ liệu đã lọc
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const fetchDataTB = async () => {
    try {
      const response = await fetch(
        `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.getlisterror.get_all_scores`, // Truyền tháng vào API
        {
          method: "GET",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        }
      );
      const data = await response.json();
      setAllDataTB(data.message); // Cập nhật dữ liệu đã lọc
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const filterDataByMonth = (selectedMonth, data) => {
    const filtered = data.filter((item) => {
      const itemMonth = item.ngay_thang.slice(0, 7); // Lấy giá trị tháng từ ngày của item
      return itemMonth === selectedMonth; // So sánh với tháng đã chọn
    });
    const sorted = sortDataByPredefinedOrder(filtered);
    setFilteredData(filtered);
  };

  const filterDataByMonthTB = (selectedMonth, data) => {
    const filtered = data.filter((item) => {
      const itemMonth = item.ngay_thang.slice(0, 7); // Lấy giá trị tháng từ ngày của item
      return itemMonth === selectedMonth; // So sánh với tháng đã chọn
    });
    const sorted = sortDataByPredefinedOrder(filtered);
    setFilteredDataTB(filtered);
  };

  useEffect(() => {
    fetchData(); // Lấy toàn bộ dữ liệu từ API khi component load lần đầu
    fetchDataTB();
  }, []);

  // Gọi API khi tháng thay đổi
  useEffect(() => {
    if (allData.length > 0) {
      filterDataByMonth(month, allData); // Gọi API với tháng đã chọn
    }
    if (allDataTB.length > 0) {
      filterDataByMonthTB(month, allDataTB); // Gọi API với tháng đã chọn
    }
  }, [month, allData,allDataTB]);

  // Hàm xử lý thay đổi tháng
  const handleMonthChange = (e) => {
    setMonth(e.target.value); // Lưu tháng đã chọn
  };

  return (
    <div>
      <div className="flex flex-col ">
        <div className="bg-purple-600 flex items-center justify-between p-2">
          <button className="text-white">
            <Link to="/ql-5s">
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
            THỐNG KÊ ĐIỂM 5S
          </span>
          <span>
            <div className="font-bold  rounded-md ">
              <label className="text-white" htmlFor="month">
                Chọn tháng:{" "}
              </label>
              <input
                type="month"
                id="month"
                value={month}
                onChange={handleMonthChange}
                className="border rounded text-center"
              />
            </div>
          </span>
        </div>
      </div>
      <div className="mx-2">
        {/* Render dữ liệu đã lọc */}
        {filteredData.length > 0 ? (
          <div className="grid grid-cols-2 gap-2 mt-2">
            <Rank_gan_nhat data={filteredDataTB} />
            <Rank_tb data={filteredDataTB} />
            <Phat_hien data={filteredData} />
            <So_sanh data={allData}/>
          </div>
        ) : (
          <p>Không có dữ liệu cho tháng đã chọn.</p>
        )}
      </div>
    </div>
  );
};

export default ThongKe_5s;
