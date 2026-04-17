import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import The_do from "./PhanLoai/The_do";
import The_vang from "./PhanLoai/The_vang";

const Thong_ke = () => {
  const getCurrentMonth = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    return `${year}-${month}`;
  };

  const [month, setMonth] = useState(getCurrentMonth);
  const [filteredData, setFilteredData] = useState([]);

  const fetchData = async (selectedMonth) => {
    try {
      const response = await fetch(
        `https://apps.htmp.vn:444/api/resource/Phat%20the%20PIC?filters=[["creation", "like", "${selectedMonth}%"]]&fields=["name","pic_ma_nv","pic_ho_ten","zone","bo_phan","the_do","the_vang"]`,
        {
          method: "GET",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        }
      );
      const result = await response.json();
      setFilteredData(result.data);
    } catch (error) {
      toast.error("Lỗi khi tải dữ liệu.");
    }
  };

  useEffect(() => {
    fetchData(month); // Fetch data when month changes
  }, [month]);

  const handleMonthChange = (e) => {
    setMonth(e.target.value); // Lưu tháng đã chọn
  };

  return (
    <div className="flex flex-col h-screen p-4">
      <div className="font-bold  rounded-md mb-3">
        <label htmlFor="month">Chọn tháng: </label>
        <input
          type="month"
          id="month"
          value={month}
          onChange={handleMonthChange}
          className="border rounded text-center"
        />
      </div>
      <div className="mx-2">
        {/* Render dữ liệu đã lọc */}
        {filteredData.length > 0 ? (
          <div className="grid grid-cols-2 gap-2 mt-2">
            <The_do data={filteredData} />
            <The_vang data={filteredData} />
          </div>
        ) : (
          <p>Không có dữ liệu cho tháng đã chọn.</p>
        )}
      </div>
    </div>
  );
};

export default Thong_ke;
