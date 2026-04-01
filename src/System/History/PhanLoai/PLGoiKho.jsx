import moment from 'moment';
import React, { useEffect, useState } from 'react'

const PLGoiKho = ({startDate, endDate, machineName}) => {
    const [dataKho, setDataKho] = useState([]);
    const [filteredData, setFilteredData] = useState([]);

  const fetchDataKho = async () => {
    const startTime = moment(startDate).format("YYYY-MM-DD HH:mm:ss");
    const endTime = moment(endDate).format("YYYY-MM-DD HH:mm:ss");

    const filters = JSON.stringify([
      ["tg_tao",">=",startTime],
      ["tg_tao","<=",endTime],
    ]);
    try {
      const apiUrl = `https://apps.htmp.vn:444/api/resource/QL Goi Kho/?limit=1000&filters=${filters}&fields=["name","may_duc","tg_tao","tg_xu_ly","tong_tg_xu_ly","tg_xac_nhan","xoa","trang_thai","hang_day","gate_day","may_loi_cap_nhua","goi_thung","goi_nhua","ma_thung","ma_nhua"]`;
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
      setDataKho(data.data || []);
    } catch (error) {
      console.error("Fetch error:", error);
    }
  };

  useEffect(() => {
    const filtered = dataKho.filter((item) => {
      const itemTime = moment(item.tg_tao, "YYYY-MM-DD HH:mm:ss");
      const isWithinRange = itemTime.isBetween(
        moment(startDate),
        moment(endDate),
        undefined,
        "[]"
      );
  
      return (
        isWithinRange && 
        (!machineName || item.may_duc.toString().includes(machineName))
      );
    });
  
    setFilteredData(filtered);
  }, [machineName, dataKho, startDate, endDate]);

  useEffect(() => {
    fetchDataKho();
  }, [startDate, endDate]);

  const renderNoiDung = (item) => {
    const noiDung = [];
    if (item.hang_day === 1) noiDung.push('Hàng đầy');
    if (item.gate_day === 1) noiDung.push('Gate đầy');
    if (item.may_loi_cap_nhua === 1) noiDung.push('Máy lỗi cấp nhựa');

    if (item.goi_thung === 1) noiDung.push(`Gọi thùng - ${item.ma_thung} `);
    if (item.goi_nhua === 1) noiDung.push(`Gọi nhựa - ${item.ma_nhua} `);
    return noiDung.join(', ');
  };

  const calculateTotalTime = (startTime, endTime = new Date()) => {
    const start = moment(startTime); // Sử dụng moment để chuyển đổi thời gian
    const end = moment(endTime);

    if (!start.isValid() || !end.isValid()) {
      console.error("Thời gian không hợp lệ");
      return NaN;
    }

    const diffInSeconds = end.diff(start, "seconds"); // Tính sự khác biệt trong giây
    const diffInMinutes = Math.round(diffInSeconds / 60);
    return diffInMinutes;
  };

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Lịch sử gọi kho ({filteredData.length})</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200">
          <thead>
            <tr style={{ backgroundColor: '#C6E0B4' }}>
              <th className="px-4 py-2 border-b border border-black">Tên máy</th>
              <th className="px-4 py-2 border-b border border-black">Nội dung</th>
              
              <th className="px-4 py-2 border-b border border-black">Thời gian tạo</th>
              <th className="px-4 py-2 border-b border border-black">Thời gian chờ xử lý(phút)</th>
              <th className="px-4 py-2 border-b border border-black">Thời gian xử lý(phút)</th>
              <th className="px-4 py-2 border-b border border-black">Tổng thời gian gọi kho(phút)</th>
              <th className="px-4 py-2 border-b border border-black">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.map((item) => (
              <tr key={item.name}>
                <td className="px-4 py-2 border-b border border-black">{item.may_duc}</td>
                <td className="px-4 py-2 border-b border border-black">{renderNoiDung(item)}</td>

                <td className="px-4 py-2 border-b border border-black">{item.tg_tao}</td>
                <td className="px-4 py-2 border-b border border-black">{calculateTotalTime(item.tg_tao, item.tg_xu_ly) || 'Chưa đến xử lý'}</td>
                <td className="px-4 py-2 border-b border border-black">{item.tong_tg_xu_ly || 'Chưa xử lý xong'}</td>
                <td className="px-4 py-2 border-b border border-black">{calculateTotalTime(item.tg_tao, item.tg_xac_nhan) || 'Chưa xác nhận'}</td>

                <td 
                  className={`px-4 py-2 border-b border border-black 
                    ${item.xoa === 1 ? 'bg-red-500 text-white' 
                    : item.trang_thai === 0 ? 'bg-yellow-500 text-black' 
                    : 'bg-green-500 text-white'}`}
                >
                  {item.xoa === 1 
                    ? 'Đã xoá' 
                    : item.trang_thai === 0 
                      ? 'Đang xử lý' 
                      : 'Đã xử lý'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default PLGoiKho
