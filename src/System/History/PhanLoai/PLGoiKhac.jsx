import moment from 'moment';
import React, { useEffect, useState } from 'react'

const PLGoiKhac = ({startDate, endDate, machineName}) => {
  const [dataKhac, setDataKhac] = useState([]);
  const [filteredData, setFilteredData] = useState([]);

  const fetchDataKhac = async () => {
    const filters = JSON.stringify([
      [
        "tg_tao",
        ">=",
        moment(startDate).startOf("day").local().format("YYYY-MM-DDTHH:mm:ss"),
      ],
      [
        "tg_tao",
        "<=",
        moment(endDate).endOf("day").local().format("YYYY-MM-DDTHH:mm:ss"),
      ],
    ]);

    try {
      const apiUrl = `https://apps.htmp.vn:444/api/resource/Cac yeu cau van de may duc/?limit=1000&filters=${filters}&fields=["name","may_duc","tg_tao","tg_xu_ly","tong_tg_xu_ly","tg_xac_nhan","tg_ket_thuc","trang_thai","bpql_loi","noi_dung_yeu_cau","ho_ten_nguoi_tao","ho_ten_nguoi_xu_ly"]`;
      const response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      const data = await response.json();
      setDataKhac(data.data || []);
    } catch (error) {
      console.error("Fetch error:", error);
    }
  };

  useEffect(() => {
    if (machineName) {
      const filtered = dataKhac.filter((item) =>
        item.may_duc.toString().includes(machineName)
      );
      setFilteredData(filtered);
    } else {
      setFilteredData(dataKhac); // Nếu không nhập gì, hiển thị toàn bộ
    }
  }, [machineName, dataKhac]);

  useEffect(() => {
    fetchDataKhac();
  }, [startDate, endDate]);

  const calculateTotalTime = (startTime, endTime = new Date()) => {
    const start = moment(startTime); // Sử dụng moment để chuyển đổi thời gian
    const end = moment(endTime);

    if (!start.isValid() || !end.isValid()) {
      console.error("Thời gian không hợp lệ");
      return NaN;
    }

    const diffInMinutes = end.diff(start, "minutes"); // Tính sự khác biệt trong phút
    return diffInMinutes;
  };

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Lịch sử gọi khác ({filteredData.length})</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200">
          <thead>
            <tr style={{ backgroundColor: '#C6E0B4' }}>
              <th className="px-4 py-2 border-b border border-black">Tên máy</th>
              <th className="px-4 py-2 border-b border border-black">Nội dung yêu cầu</th>
              <th className="px-4 py-2 border-b border border-black">Bộ phận nhận yêu cầu</th>
              <th className="px-4 py-2 border-b border border-black">Thời gian tạo</th>
              <th className="px-4 py-2 border-b border border-black">Thời gian chờ xử lý(phút)</th>
              <th className="px-4 py-2 border-b border border-black">Thời gian xử lý(phút)</th>
              <th className="px-4 py-2 border-b border border-black">Tổng thời gian gọi khác(phút)</th>

              <th className="px-4 py-2 border-b border border-black">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.map((item) => (
              <tr key={item.name}>
                <td className="px-4 py-2 border-b border border-black">{item.may_duc}</td>
                <td className="px-4 py-2 border-b border border-black">{item.noi_dung_yeu_cau}</td>
                <td className="px-4 py-2 border-b border border-black">{item.bpql_loi}</td>
                <td className="px-4 py-2 border-b border border-black">{item.tg_tao}</td>
                <td className="px-4 py-2 border-b border border-black">
                  {calculateTotalTime(item.tg_tao, item.tg_xu_ly) || 'Chưa đến xử lý'}
                </td>
                <td className="px-4 py-2 border-b border border-black">
                  {item.tong_tg_xu_ly || 'Chưa xử lý xong'}
                </td>
                <td className="px-4 py-2 border-b border border-black">{calculateTotalTime(item.tg_tao, item.tg_xac_nhan) || 'Chưa xác nhận'}</td>

                <td className="px-4 py-2 border-b border border-black">
                  {item.trang_thai === 0 ? 'Đang xử lý' : 'Đã xử lý'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default PLGoiKhac
