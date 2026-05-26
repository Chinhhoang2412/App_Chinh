import React, { useState, useEffect, useMemo, useRef } from 'react';

// --- CẤU HÌNH QUYỀN ADMIN ---
const ADMIN_ID = "HP3804";
const ADMIN_DEPARTMENTS = [
  "Bảo Vệ", "Bếp Ăn", "Ca A", "Ca B", "Ca C", "Cải tiến", "Cơ Điện", "HCNS", 
  "In + Hot", "Iso", "IT", "Kế Toán - XNK", "Kho", "Kho - NVL", "Kho - Vật tư", 
  "Khuôn", "Kinh Doanh", "Kỹ thuật", "Mua Hàng", "Nguyên Vật Liệu Sản Xuất", 
  "PC", "QA", "QC", "Văn phòng sản xuất", "Sorting + Lắp Ráp", "Tạp Vụ", 
  "Tổ Xe", "Tự Động Hóa", "Văn Phòng Kho", "Kỹ thuật line", "Kỹ thuật sản xuất", 
  "Đào tạo", "Quản lý sản xuất", "Văn phòng QC", "BOD Office & NMD"
];

const Hangmuc5s = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- STATE LƯU QUYỀN VÀ BỘ PHẬN ---
  const [currentUserMaNv, setCurrentUserMaNv] = useState("");
  const [boPhanView, setBoPhanView] = useState("");

  // TỐI ƯU: Bộ nhớ đệm lưu dữ liệu các bộ phận đã tải
  const cachedData = useRef({});

  // 1. Khởi tạo quyền và lấy bộ phận
  useEffect(() => {
    const empString = localStorage.getItem('employee');
    if (empString) {
      try {
        const empData = JSON.parse(empString);
        const maNv = empData.ma_nv || empData.manv || "";
        setCurrentUserMaNv(maNv);

        if (maNv === ADMIN_ID) {
          setBoPhanView("Cải tiến"); // Admin mặc định Cải tiến
        } else {
          setBoPhanView(empData.bo_phan || empData.phong_ban || "");
        }
      } catch (e) {
        console.error("Lỗi parse JSON:", e);
      }
    } else {
      setError("Không tìm thấy thông tin bộ phận! Vui lòng đăng nhập lại.");
      setLoading(false);
    }
  }, []);

  // 2. Fetch API mỗi khi bộ phận thay đổi
  useEffect(() => {
    const fetchHangMuc = async () => {
      if (!boPhanView) return; 

      // LẤY TỪ CACHE NẾU ĐÃ TẢI RỒI
      if (cachedData.current[boPhanView]) {
        setData(cachedData.current[boPhanView]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Cập nhật URL đầy đủ domain và port 444
        const apiUrl = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.5s1.get_nv_va_chi_tiet_hang_muc?bo_phan=${encodeURIComponent(boPhanView)}`;
        const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";
        
        const response = await fetch(apiUrl, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': TOKEN 
          }
        });

        // BẮT LỖI TỪ SERVER TRƯỚC KHI PARSE JSON
        if (!response.ok) {
          const errorText = await response.text(); // Đọc nội dung lỗi HTML/Text
          throw new Error(`Lỗi Server (${response.status}): Vui lòng kiểm tra lại kết nối hoặc phân quyền.`);
        }

        const result = await response.json();

        if (result.message && result.message.status === "success") {
          setData(result.message.data);
          cachedData.current[boPhanView] = result.message.data; // Lưu kết quả vào Cache
        } else {
          setError(result.message?.message || "Lỗi tải dữ liệu từ server.");
        }
      } catch (err) {
        console.error("Fetch Error:", err);
        setError("Lỗi kết nối: " + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchHangMuc();
  }, [boPhanView]);

  // Dùng useMemo để tính toán tổng thời gian
  const tongThoiGianTatCa = useMemo(() => {
    return data.reduce((total, nv) => {
      const tongNhanVien = nv.danh_sach_hang_muc.reduce((sum, hm) => sum + (parseInt(hm.thoi_gian) || 0), 0);
      return total + tongNhanVien;
    }, 0);
  }, [data]);

  if (loading && !data.length) return <div className="p-10 text-center text-blue-600 animate-pulse font-bold">Đang tải bảng dữ liệu...</div>;
  if (error) return <div className="p-5 bg-red-50 text-red-600 rounded-lg border border-red-200 font-bold">{error}</div>;

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 font-sans">
      {/* HEADER */}
      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex justify-between items-center border-l-8 border-l-blue-600">
        <div>
          <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Báo Cáo Hạng Mục 5S</h2>
          
          {/* DROPDOWN nếu là Admin */}
          {currentUserMaNv === ADMIN_ID ? (
            <div className="flex items-center gap-2 mt-2">
              <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest">Admin Xem BP:</span>
              <select 
                value={boPhanView} 
                onChange={(e) => setBoPhanView(e.target.value)}
                className="border border-orange-300 bg-orange-50 text-orange-700 rounded px-2 py-1 text-xs font-black uppercase outline-none cursor-pointer focus:ring-2 focus:ring-orange-400 transition-shadow"
              >
                {ADMIN_DEPARTMENTS.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
          ) : (
            <p className="text-sm text-slate-500 mt-1">Bộ phận: <span className="text-blue-600 font-black uppercase">{boPhanView}</span></p>
          )}
        </div>
        
        {/* TỔNG THỜI GIAN GÓC PHẢI */}
        <div className="text-right bg-blue-50 px-5 py-2.5 rounded-xl border border-blue-200 shadow-inner">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Tổng thời gian toàn bộ</p>
          <p className="text-3xl font-black text-blue-700">
            {tongThoiGianTatCa} <span className="text-sm font-bold text-blue-500">giây</span>
          </p>
        </div>
      </div>

      {loading && data.length > 0 && (
          <div className="text-center text-[10px] text-orange-500 uppercase tracking-widest font-bold animate-pulse">Đang chuyển bộ phận...</div>
      )}

      {/* TABLE */}
      <div className="bg-white border border-slate-200 shadow-lg rounded-xl overflow-hidden">
        {data.length === 0 && !loading ? (
           <div className="p-12 text-center text-slate-400 font-bold">Chưa có dữ liệu hạng mục cho bộ phận này.</div>
        ) : (
          <table className="w-full text-left border-collapse table-fixed">
            <thead className="bg-blue-600 text-white text-xs uppercase font-black">
              <tr>
                <th className="px-3 py-4 text-center w-12 border-r border-blue-500">STT</th>
                <th className="px-3 py-4 w-28 border-r border-blue-500">Mã NV</th>
                <th className="px-4 py-4 w-44 border-r border-blue-500">Tên Nhân Viên</th>
                <th className="px-4 py-4 w-1/4 border-r border-blue-500">Hạng Mục</th>
                <th className="px-4 py-4 border-r border-blue-500">Cách Thức</th>
                <th className="px-3 py-4 text-center w-24">T.Gian</th>
              </tr>
            </thead>
            
            <tbody className="text-sm divide-y divide-slate-100">
              {data.map((nv, index) => {
                const items = nv.danh_sach_hang_muc || [];
                const rowCount = items.length;
                const tongThoiGian = items.reduce((sum, hm) => sum + (parseInt(hm.thoi_gian) || 0), 0);

                if (rowCount === 0) return null;

                return (
                  <React.Fragment key={nv.ma_nv}>
                    {items.map((hm, idx) => (
                      <tr key={`${nv.ma_nv}-${idx}`} className="hover:bg-blue-50/30 transition-colors">
                        {/* Gộp ô cho các thông tin nhân viên */}
                        {idx === 0 && (
                          <>
                            <td rowSpan={rowCount + 1} className="p-3 text-center align-top border-r border-slate-200 bg-white font-bold text-slate-400">
                              {index + 1}
                            </td>
                            <td rowSpan={rowCount + 1} className="p-3 align-top border-r border-slate-200 bg-white font-mono text-slate-600">
                              {nv.ma_nv}
                            </td>
                            <td rowSpan={rowCount + 1} className="p-4 align-top border-r border-slate-200 bg-white font-black text-slate-800">
                              {nv.ten_nv}
                            </td>
                          </>
                        )}
                        
                        <td className="p-4 border-r border-slate-100 text-slate-700 font-semibold">{hm.hang_muc}</td>
                        <td className="p-4 border-r border-slate-100 text-slate-500 leading-relaxed text-xs">{hm.cach_thuc}</td>
                        <td className="p-3 text-center font-black text-slate-600 bg-slate-50/50">{hm.thoi_gian} giây</td>
                      </tr>
                    ))}

                    {/* HÀNG TỔNG CỘNG CHO TỪNG NHÂN VIÊN */}
                    <tr className="bg-yellow-50 border-b-2 border-slate-200">
                      <td colSpan="2" className="p-3 text-right font-black text-slate-500 uppercase text-[10px] tracking-wider border-r border-slate-100">
                        Tổng T.Gian ({nv.ten_nv}):
                      </td>
                      <td className="p-3 text-center font-black text-blue-700 bg-yellow-100/60 shadow-inner">
                        {tongThoiGian} giây
                      </td>
                    </tr>
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Hangmuc5s;