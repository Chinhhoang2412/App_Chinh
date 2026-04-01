import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify';

const ListTransfer = () => {
    const [list,setList] = useState('')

    const fetchData = async () => {
        try {
          const apiUrl = `https://apps.htmp.vn:444/api/resource/Transfer item/?limit=1000&fields=["name","location","old","new","qty","creation"]`;
          const response = await fetch(apiUrl, {
            method: "GET",
            headers: {
              Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
              "Content-Type": "application/json",
            },
          });
          if (!response.ok) throw new Error("Không thể lấy dữ liệu");
          const result = await response.json();
          setList(result.data);
        } catch (error) {
          toast.error("Lỗi khi tải dữ liệu");
          console.error("Error fetching data:", error);
        }
      };
    
      useEffect(() => {
        fetchData();
      }, []);

    return (
        <div>
          <h2 className="text-2xl font-bold text-center my-4">Danh sách thay đổi mã</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-300 text-left">
              <thead className="bg-blue-400">
                <tr>
                  <th className="border px-4 py-2 text-center">STT</th>
                  <th className="border px-4 py-2">Mã cũ</th>
                  <th className="border px-4 py-2">Mã mới</th>
                  <th className="border px-4 py-2">Số lượng</th>
                  <th className="border px-4 py-2">Vị trí</th>
                  <th className="border px-4 py-2">Ngày tạo</th>
                </tr>
              </thead>
              <tbody>
                {list.length > 0 ? (
                  list.map((item, index) => (
                    <tr key={item.name} className={index % 2 === 0 ? "bg-white" : "bg-blue-100"}>
                      <td className="border px-4 py-2 text-center">{index + 1}</td>
                      <td className="border px-4 py-2">{item.old}</td>
                      <td className="border px-4 py-2">{item.new}</td>
                      <td className="border px-4 py-2 text-center">{item.qty}</td>
                      <td className="border px-4 py-2">{item.location}</td>
                      <td className="border px-4 py-2">{new Date(item.creation).toLocaleString()}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center py-4">Không có dữ liệu</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      );
}

export default ListTransfer