import { faChartSimple, faEdit, faPlus, faTrash, faUser } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

const List_5s = () => {
  const [dataList, setDataList] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [filters, setFilters] = useState({
    ngay: "",
    zone: "",
    bo_phan: "",
  });

  const [showLinks, setShowLinks] = useState(false);
  const toggle = () => {
    setShowLinks(!showLinks);
  };

  const fetchData = async () => {
    const response = await fetch(
      "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.getlisterror.getAllData5s",
      {
        method: "GET",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
      }
    );
    const data = await response.json();
    setDataList(data.message);
    setFilteredData(data.message);
  };
  useEffect(() => {
    fetchData();
  }, []);

  const formatDate = (dateString) => {
    const dateParts = dateString.split("-");
    return `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}`;
  };

  const handleDelete = async (name) => {
    const confirmDelete = window.confirm(
      "Bạn có chắc chắn muốn xoá bản ghi này không?"
    );
    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `https://apps.htmp.vn:444/api/resource/QL Diem 5s/${name}`,
        {
          method: "DELETE",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        }
      );

      if (response.ok) {
        toast.success("Xóa thành công!");
        await fetchData(); // Update UI after deletion
      } else {
        toast.error("Xóa thất bại!");
      }
    } catch (error) {
      console.error("Error deleting item:", error);
      toast.error("Có lỗi xảy ra khi xóa!");
    }
  };

  useEffect(() => {
    const filtered = dataList.filter((item) => {

      const itemDate = new Date(item.ngay_thang); // Chuyển ngày trong item thành đối tượng Date
      const filterDate = new Date(filters.ngay);
  
      const dateMatch = filters.ngay
        ? itemDate.getMonth() === filterDate.getMonth() &&
          itemDate.getFullYear() === filterDate.getFullYear()
        : true;

      const zoneMatch = filters.zone
        ? item.zone.toLowerCase().includes(filters.zone.toLowerCase())
        : true;
      const boPhanMatch = filters.bo_phan
        ? item.bo_phan.toLowerCase().includes(filters.bo_phan.toLowerCase())
        : true;

      return dateMatch && zoneMatch && boPhanMatch;
    });

    setFilteredData(filtered);
  }, [filters, dataList]);

  // Update filter inputs
  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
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
        <button onClick={toggle} className="text-white bg-blue-500 py-1 px-2 text-2xl rounded-md">
          <FontAwesomeIcon icon={faUser} />
        </button>
        <span className="text-white text-4xl font-bold">
          DANH SÁCH CHẤM ĐIỂM 5S
        </span>

        <Link
          to="/thong-ke-5s"
          className="bg-blue-500 font-bold text-white text-2xl py-1 p-2 rounded-md "
        >
          <FontAwesomeIcon icon={faChartSimple} />
        </Link>

        <Link
          to="/add-5s"
          className="bg-blue-500 font-bold text-white text-1xl py-1 px-2 rounded-md "
        >
          <FontAwesomeIcon icon={faPlus} /> Thêm mới
        </Link>
      </div>
      {showLinks && (
      <div className="flex justify-center gap-20 mt-2">
        <a className="rounded-md p-2 bg-blue-500 text-white font-bold" href="https://apps.htmp.vn:444/app/ql-pic" target="_blank" rel="noopener noreferrer" >Quản lý PIC</a>
        <a className="rounded-md p-2 bg-blue-500 text-white font-bold" href="https://apps.htmp.vn:444/app/ql-target" target="_blank" rel="noopener noreferrer">Quản lý Target</a>
        {/* <Link to='/phat-the' className="rounded-md p-2 bg-blue-500 text-white font-bold">Phạt thẻ</Link> */}
      </div>
      )}
      <div className="bg-gray-100 p-4 mt-2 rounded-md">
        {/* filter */}
        <div className="grid grid-cols-3 mx-2 text-center gap-3">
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
        </div>
      </div>
      <div className="flex-grow overflow-y-auto mt-1 flex justify-center w-full">
        <table className="table-auto ">
          <thead>
            <tr className="bg-green-500 sticky top-0">
              <th className="border border-black px-4 py-2 text-center">STT</th>
              <th className="border border-black px-4 py-2 text-center">
                Ngày
              </th>
              <th className="border border-black px-4 py-2 text-center">
                Bộ phận
              </th>
              <th className="border border-black px-4 py-2 text-center">
                Zone
              </th>
              <th className="border border-black px-4 py-2 text-center">
                Target
              </th>
              <th className="border border-black px-4 py-2 text-center">
                PIC chính - Họ tên
              </th>
              <th className="border border-black px-4 py-2 text-center">
                Tổng điểm
              </th>
              <th className="border border-black px-4 py-2 text-center">
                Phát hiện
              </th>
              <th className="border border-black px-4 py-2 text-center">
                Xử lý
              </th>
              <th className="border border-black px-4 py-2 text-center">
                Tồn
              </th>
              <th
                className="border border-black px-4 py-2 text-center"
                colSpan={2}
              >
                Hành động
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredData.map((item, index) => (
              <tr key={item.name} className="hover:bg-gray-100">
                <td className="border border-black px-4 py-2">{index + 1}</td>
                <td className="border border-black px-4 py-2">
                  {formatDate(item.ngay_thang)}
                </td>
                <td className="border border-black px-4 py-2">
                  {item.bo_phan}
                </td>
                <td className="border border-black px-4 py-2">{item.zone}</td>
                <td className="border border-black px-4 py-2">{item.target}</td>

                <td className="border border-black px-4 py-2">
                  {item.pic_chinh_ho_ten}
                </td>
                <td className="border border-black px-4 py-2">
                {parseFloat(item.tong_diem).toFixed(2)}
                </td>
                <td className="border border-black px-4 py-2">
                  {item.tong_ph}
                </td>
                <td className="border border-black px-4 py-2">
                  {item.tong_xl}
                </td>
                <td className="border border-black px-4 py-2">
                  {item.tong_ton}
                </td>
                <td className="border border-black text-center">
                  <Link className="text-white bg-blue-500 px-2 py-1 rounded-xl" to={`/update/${item.name}`}>
                  <FontAwesomeIcon icon={faEdit} />
                  </Link>
                </td>
                <td className="border border-black text-center ">
                  <button
                    className="text-white bg-red-500  px-2 py-1 rounded-xl"
                    onClick={() => handleDelete(item.name)}
                  >
                  <FontAwesomeIcon icon={faTrash} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>
  );
};

export default List_5s;
