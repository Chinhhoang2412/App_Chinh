import React, { useState, useEffect } from 'react';

const Hangmuc5s = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const empString = localStorage.getItem('employee');
  const empData = empString ? JSON.parse(empString) : null;
  const bo_phan = empData ? empData.bo_phan : ""; 

  useEffect(() => {
    const fetchHangMuc = async () => {
      if (!bo_phan) {
        setError("Không tìm thấy thông tin bộ phận! Vui lòng đăng nhập lại.");
        setLoading(false);
        return;
      }

      try {
        const apiUrl = `/api/method/ql_cong_viec_htmp.api.5s1.get_nv_va_chi_tiet_hang_muc?bo_phan=${encodeURIComponent(bo_phan)}`;
        const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";
        
        const response = await fetch(apiUrl, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': TOKEN 
          }
        });

        const result = await response.json();

        if (result.message && result.message.status === "success") {
          setData(result.message.data);
        } else {
          setError(result.message?.message || "Lỗi tải dữ liệu từ server.");
        }
      } catch (err) {
        setError("Lỗi kết nối: " + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchHangMuc();
  }, [bo_phan]);

  if (loading) return <div className="p-10 text-center text-blue-600 animate-pulse">Đang tải bảng dữ liệu...</div>;
  if (error) return <div className="p-5 bg-red-50 text-red-600 rounded-lg border border-red-200">{error}</div>;

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4">
      {/* HEADER */}
      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex justify-between items-center border-l-8 border-l-blue-600">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Báo Cáo Hạng Mục 5S</h2>
          <p className="text-sm text-slate-500">Bộ phận: <span className="text-blue-600 font-bold uppercase">{bo_phan}</span></p>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white border border-slate-200 shadow-lg rounded-xl overflow-hidden">
        <table className="w-full text-left border-collapse table-fixed">
          <thead className="bg-blue-600 text-white text-xs uppercase">
            <tr>
              <th className="px-3 py-4 text-center w-12 border-r border-blue-500">STT</th>
              <th className="px-3 py-4 w-28 border-r border-blue-500">Mã NV</th>
              <th className="px-4 py-4 w-44 border-r border-blue-500">Tên Nhân Viên</th>
              <th className="px-4 py-4 w-1/4 border-r border-blue-500">Hạng Mục</th>
              <th className="px-4 py-4 border-r border-blue-500">Cách Thức</th>
              <th className="px-3 py-4 text-center w-24">T.Gian</th>
            </tr>
          </thead>
          
          <tbody className="text-sm">
            {data.map((nv, index) => {
              const items = nv.danh_sach_hang_muc;
              const rowCount = items.length;
              const tongThoiGian = items.reduce((sum, hm) => sum + (parseInt(hm.thoi_gian) || 0), 0);

              if (rowCount === 0) return null;

              return (
                <React.Fragment key={nv.ma_nv}>
                  {items.map((hm, idx) => (
                    <tr key={`${nv.ma_nv}-${idx}`} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      {/* Gộp ô cho các thông tin nhân viên (Gộp cả hàng tổng nên rowSpan = rowCount + 1) */}
                      {idx === 0 && (
                        <>
                          <td rowSpan={rowCount + 1} className="p-3 text-center align-top border-r border-slate-200 bg-white font-medium text-slate-400">
                            {index + 1}
                          </td>
                          <td rowSpan={rowCount + 1} className="p-3 align-top border-r border-slate-200 bg-white font-mono text-slate-600">
                            {nv.ma_nv}
                          </td>
                          <td rowSpan={rowCount + 1} className="p-4 align-top border-r border-slate-200 bg-white font-bold text-slate-800">
                            {nv.ten_nv}
                          </td>
                        </>
                      )}
                      
                      <td className="p-4 border-r border-slate-100 text-slate-700 font-medium">{hm.hang_muc}</td>
                      <td className="p-4 border-r border-slate-100 text-slate-500 leading-relaxed">{hm.cach_thuc}</td>
                      <td className="p-3 text-center text-slate-700">{hm.thoi_gian}p</td>
                    </tr>
                  ))}

                  {/* HÀNG TỔNG CỘNG CHO TỪNG NHÂN VIÊN */}
                  <tr className="bg-yellow-50/70 border-b-2 border-slate-200">
                    <td colSpan="2" className="p-3 text-right font-bold text-slate-500 uppercase text-[10px] tracking-wider border-r border-slate-100">
                      Tổng thời gian thực hiện ({nv.ten_nv}):
                    </td>
                    <td className="p-3 text-center font-black text-blue-700 bg-yellow-100/50">
                      {tongThoiGian} phút
                    </td>
                  </tr>
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Hangmuc5s;