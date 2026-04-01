import React, { useEffect, useState } from "react";
import Select from "react-select";
import customerList from "../../BanTemVT/customerList";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";

const Follow = () => {
  const [listData, setListData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");

  const khOptions = customerList.map((item) => ({ label: item, value: item }));

  const fetchData = async () => {
    if (!selectedCustomer) {
      toast.warning("Vui lòng chọn khách hàng");
      return;
    }

    const apiUrl = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.getvattu.get_inventory_summary`;

    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          khach_hang: selectedCustomer.value,
          start_date: startDate,
          end_date: endDate,
        }),
      });

      const result = await response.json();
      setListData(result.message);
      setFilteredData(result.message);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Có lỗi xảy ra khi tải dữ liệu");
    }
  };

  useEffect(() => {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const today = now;

    const formatDate = (date) => date.toISOString().split("T")[0];

    setStartDate(formatDate(firstDay));
    setEndDate(formatDate(today));
  }, []);

  useEffect(() => {
    fetchData();
  }, [selectedCustomer, startDate, endDate]);

  useEffect(() => {
    let data = [...listData];
    if (code.trim()) {
      data = data.filter((item) =>
        item.ma_vat_tu.toLowerCase().includes(code.toLowerCase())
      );
    }
    if (name.trim()) {
      data = data.filter((item) =>
        item.ten.toLowerCase().includes(name.toLowerCase())
      );
    }
    setFilteredData(data);
  }, [code, name, listData]);

  const exportToExcel = () => {
    if (filteredData.length === 0) {
      toast.warning("Không có dữ liệu để xuất");
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(filteredData); // Chuyển dữ liệu sang sheet Excel
    const workbook = XLSX.utils.book_new(); // Tạo workbook mới
    XLSX.utils.book_append_sheet(workbook, worksheet, "Danh sách"); // Thêm sheet vào workbook

    XLSX.writeFile(workbook, "Danh_sach_vat_tu.xlsx"); // Lưu file
    toast.success("Xuất file Excel thành công!");
  };

  return (
    <div className="p-2">
      <h2 className="text-lg font-bold mb-4">Theo dõi khách hàng</h2>

      {/* Filter Section */}
      <div className="mb-5 flex items-center justify-between space-x-2">
        <div className="flex items-center space-x-2">
          <div className="w-48">
            <Select
              options={khOptions}
              onChange={(selectedOption) => setSelectedCustomer(selectedOption)}
              placeholder="Chọn khách hàng"
              isClearable
            />
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <span>Từ ngày:</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="border border-gray-300 rounded px-2 py-1"
          />
        </div>
        <div className="flex items-center space-x-2">
          <span>Đến ngày:</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="border border-gray-300 rounded px-2 py-1"
          />
        </div>
        <div className="flex items-center space-x-2">
          <span>Mã:</span>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Nhập mã vật tư"
            className="border w-40 border-gray-300 rounded p-2"
          />
        </div>
        <div className=" flex items-center space-x-2">
          <span>Tên:</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nhập tên vật tư"
            className="border w-40 border-gray-300 rounded p-2"
          />
        </div>
        <button
          onClick={exportToExcel}
          className="bg-blue-500 text-white p-2 rounded shadow hover:bg-blue-600 transition"
        >
          Export
        </button>
      </div>

      {/* Table Section */}
      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-300">
          <thead className="bg-green-400">
            <tr>
              <th className="border px-4 py-2">Ngày</th>
              <th className="border px-4 py-2">Mã vật tư</th>
              <th className="border px-4 py-2">Tên vật tư</th>
              <th className="border px-4 py-2">Nhập về</th>
              <th className="border px-4 py-2">Xuất đi</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.length > 0 ? (
              filteredData.map((item, index) => (
                <tr
                  key={`${item.creation}-${index}`}
                  className="odd:bg-white even:bg-green-100"
                >
                  <td className="border px-4 py-2 text-center">
                    {item.creation}
                  </td>
                  <td className="border px-4 py-2 text-center">
                    {item.ma_vat_tu}
                  </td>
                  <td className="border px-4 py-2 text-center">{item.ten}</td>
                  <td className="border px-4 py-2 text-center">
                    {item.sl_nhap}
                  </td>
                  <td className="border px-4 py-2 text-center">
                    {item.sl_xuat}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="border px-4 py-2 text-center">
                  Không có dữ liệu để hiển thị.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Follow;
