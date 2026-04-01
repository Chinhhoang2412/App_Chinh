import moment from 'moment';
import React, { useEffect, useState } from 'react'

const PLDungMay = ({startDate, endDate, machineName, maHang, boPhan}) => {
    const [dataDM, setDataDM] = useState([]);
    const [filteredData, setFilteredData] = useState([]);

  const fetchDataDungMay = async () => {
    const filters = JSON.stringify([
      [
        "tg_dung_may",
        ">=",
        moment(startDate).startOf("day").add(8, "hours").local().format("YYYY-MM-DDTHH:mm:ss"),
      ],
      [
        "tg_dung_may",
        "<=",
        moment(endDate)
        .add(1, "day")
        .startOf("day")
        .add(8, "hours")
        .local()
        .format("YYYY-MM-DDTHH:mm:ss"),
      ],
    ]);

    try {
      const apiUrl = `https://apps.htmp.vn:444/api/resource/Data Dung May/?limit=1000&filters=${filters}&fields=["name","may_duc","ma_hang","ma_loi","ten_loi","loi_khac","bpql_loi","tg_dung_may","tg_bd_xu_ly","thoi_gian_xu_ly","tg_xac_nhan","tong_tg_dung_may"]`;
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

      const result = await response.json();
      if (result.data.length >= 1000) {
        toast.warning("Dữ liệu trả về đã đạt giới hạn 1.000 dòng!");
      }
      setDataDM(result.data || []);
    } catch (error) {
      console.error("Fetch error:", error);
    }
  };


  useEffect(() => {
    const filtered = dataDM.filter((item) => {
      const machineMatch = machineName
        ? item.may_duc.toString().includes(machineName)
        : true;
  
      const maHangMatch = maHang
        ? item.ma_hang.toString().includes(maHang.toString())
        : true;

      const boPhanMatch = boPhan
        ? item.bpql_loi.toString().includes(boPhan.toString())
        : true;
  
      return machineMatch && maHangMatch && boPhanMatch;
    });
    setFilteredData(filtered);
  }, [machineName,maHang,boPhan, dataDM]);

  useEffect(() => {
    fetchDataDungMay();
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
      <h2 className="text-2xl font-bold mb-4">Lịch sử dừng máy ({filteredData.length})</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200">
          <thead>
            <tr style={{ backgroundColor: '#C6E0B4' }} >
              <th className="px-4 py-2 border-b border border-black">Tên máy</th>
              <th className="px-4 py-2 border-b border border-black">Mã hàng</th>
              <th className="px-4 py-2 border-b border border-black">Mã lỗi</th>
              <th className="px-4 py-2 border-b border border-black">Tên lỗi</th>
              <th className="px-4 py-2 border-b border border-black">Bộ phận</th>
              <th className="px-4 py-2 border-b border border-black">Thời gian bắt đầu dừng máy</th>
              <th className="px-4 py-2 border-b border border-black">Thời gian kết thúc dừng máy</th>
              <th className="px-4 py-2 border-b border border-black">Thời gian chờ xử lý(phút)</th>
              <th className="px-4 py-2 border-b border border-black">Thời gian xử lý(phút)</th>
              <th className="px-4 py-2 border-b border border-black">Tổng thời gian dừng máy(phút)</th>
              
            </tr>
          </thead>
          <tbody>
            {filteredData.map((item) => (
              <tr key={item.name}>
                <td className="px-4 py-2 border-b border border-black">{item.may_duc}</td>
                  <td className="px-4 py-2 border-b border border-black">{item.ma_hang}</td>
                  <td className="px-4 py-2 border-b border border-black">{item.ma_loi}</td>
                  <td className="px-4 py-2 border-b border border-black">
                    {item.ten_loi.toLowerCase().startsWith('lỗi khác')
                      ? `${item.ten_loi} : ${item.loi_khac}`
                      : item.ten_loi}
                  </td>
                  <td className="px-4 py-2 border-b border border-black">{item.bpql_loi}</td>
                  <td className="px-4 py-2 border-b border border-black">{item.tg_dung_may}</td>
                  <td className="px-4 py-2 border-b border border-black">{item.tg_xac_nhan}</td>
                  <td className="px-4 py-2 border-b border border-black">{calculateTotalTime(item.tg_dung_may, item.tg_bd_xu_ly) || 'Chưa đến xử lý'}</td>
                  <td className="px-4 py-2 border-b border border-black">{item.thoi_gian_xu_ly || 'Chưa xử lý xong'}</td>
                  <td className="px-4 py-2 border-b border border-black">{item.tong_tg_dung_may || 'Chưa xác nhận'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default PLDungMay
