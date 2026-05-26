import React, { forwardRef, useImperativeHandle, useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';

const TongHop = forwardRef((props, ref) => {
  // 1. CẤU HÌNH KẾT NỐI
  const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";
  const API_URL = "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.ketoan.tong_hop_nhap_xuat_ton";
  // API Chốt sổ (Đảm bảo đường dẫn map đúng với file python của bạn)
  const API_CHOT_SO = "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.ketoan.tao_chot_so_thang";

  // 2. THIẾT LẬP NGÀY & STATE
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
  const today = now.toISOString().split('T')[0];

  const [fromDate, setFromDate] = useState(firstDay);
  const [toDate, setToDate] = useState(today);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // State Tìm kiếm & Phân trang
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 100;

  // 3. HÀM LẤY DỮ LIỆU TỪ API
  const fetchData = useCallback(async () => {
    setLoading(true);
    setCurrentPage(1); // Reset về trang 1 mỗi khi load mới
    try {
      const response = await axios.get(API_URL, {
        params: { from_date: fromDate, to_date: toDate },
        headers: { 'Authorization': TOKEN }
      });

      let finalData = [];
      if (response.data.message && response.data.message.data) {
        finalData = response.data.message.data;
      } else if (response.data.message && Array.isArray(response.data.message)) {
        finalData = response.data.message;
      }
      setData(finalData);
    } catch (error) {
      console.error("Lỗi gọi API:", error);
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Kết nối với nút bấm bên ngoài (Main.js)
  useImperativeHandle(ref, () => ({
    triggerFileInput: () => alert("Chức năng nhập Excel đang cập nhật"),
    triggerAddNew: () => fetchData()
  }));

  // --- HÀM MỚI: XỬ LÝ CHỐT SỔ KỲ ---
  const handleChotSo = async () => {
    // Lấy mặc định là tháng hiện tại để gợi ý
    const defaultMonth = new Date().getMonth() + 1; 
    const defaultYear = new Date().getFullYear();

    const thangInput = window.prompt("Nhập THÁNG cần chốt sổ:", defaultMonth);
    if (!thangInput) return; // Hủy nếu người dùng bấm Cancel

    const namInput = window.prompt("Nhập NĂM cần chốt sổ:", defaultYear);
    if (!namInput) return;

    const thang = parseInt(thangInput, 10);
    const nam = parseInt(namInput, 10);

    if (isNaN(thang) || isNaN(nam) || thang < 1 || thang > 12) {
      alert("⚠️ Tháng hoặc năm không hợp lệ!");
      return;
    }

    const confirmMsg = `Bạn có chắc chắn muốn CHỐT SỔ kỳ ${thang}/${nam}?\nHành động này sẽ tính toán lại và lưu cứng số dư cuối kỳ vào hệ thống.`;
    if (!window.confirm(confirmMsg)) return;

    setLoading(true);
    try {
      const response = await axios.get(API_CHOT_SO, {
        params: { thang, nam },
        headers: { 'Authorization': TOKEN }
      });

      if (response.data.message && response.data.message.status === "success") {
        alert("✅ " + response.data.message.message);
      } else {
        alert("❌ Lỗi: " + (response.data.message?.message || "Không xác định"));
      }
    } catch (error) {
      console.error("Lỗi khi chốt sổ:", error);
      alert("❌ Có lỗi xảy ra khi gọi API chốt sổ! Vui lòng kiểm tra lại server.");
    } finally {
      setLoading(false);
    }
  };

  // 4. LOGIC LỌC DỮ LIỆU (TÌM KIẾM)
  const filteredData = useMemo(() => {
    if (!searchTerm) return data;
    const s = searchTerm.toLowerCase();
    return data.filter(item => 
      (item.ma_kt || "").toLowerCase().includes(s) ||
      (item.ten_hang || "").toLowerCase().includes(s) ||
      (item.ma_hai_quan || "").toLowerCase().includes(s)
    );
  }, [data, searchTerm]);

  // 5. LOGIC SẮP XẾP: ƯU TIÊN SXXK LÊN ĐẦU
  const sortedData = useMemo(() => {
    return [...filteredData].sort((a, b) => {
      const typeA = (a.ten_lh || "").toUpperCase();
      const typeB = (b.ten_lh || "").toUpperCase();

      const isA_SXXK = typeA.includes("SXXK");
      const isB_SXXK = typeB.includes("SXXK");

      if (isA_SXXK && !isB_SXXK) return -1; // SXXK lên trước
      if (!isA_SXXK && isB_SXXK) return 1;  // KD xuống sau
      return 0;
    });
  }, [filteredData]);

  // 6. LOGIC PHÂN TRANG (Slice 100 dòng)
  const totalPages = Math.ceil(sortedData.length / pageSize);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, currentPage]);

  const formatNum = (num) => {
    if (!num || num === 0 || num === "-") return "-";
    return new Intl.NumberFormat('en-US').format(num);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden flex flex-col h-[85vh]">
      {/* HEADER & THANH ĐIỀU KHIỂN */}
      <div className="bg-slate-50 p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight">Báo Cáo Tổng Hợp Nhập - Xuất - Tồn</h2>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-bold rounded-full uppercase">HTMP Server</span>
            <p className="text-[10px] text-slate-500 font-bold uppercase italic">Tổng số: {sortedData.length} mã vật tư</p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Ô TÌM KIẾM TẤT CẢ */}
          <div className="relative">
            <input 
              type="text"
              placeholder="Tìm mã KT, tên hàng, mã HQ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 text-xs border rounded-xl w-72 focus:ring-2 focus:ring-blue-500 outline-none shadow-sm transition-all"
            />
            <svg className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {/* BỘ LỌC NGÀY & CÁC NÚT TÍNH NĂNG */}
          <div className="flex items-center gap-2 bg-white p-1.5 rounded-xl border shadow-sm text-[11px] font-bold">
            <div className="px-2 text-slate-400 italic">Từ</div>
            <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="border-none p-0 w-24 focus:ring-0 text-slate-700" />
            <span className="text-slate-300">➜</span>
            <div className="px-1 text-slate-400 italic">Đến</div>
            <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="border-none p-0 w-24 focus:ring-0 text-slate-700" />
            
            <button onClick={fetchData} disabled={loading} className="ml-2 bg-slate-800 text-white px-3 py-1.5 rounded-lg hover:bg-black active:scale-95 transition-all shadow-md disabled:opacity-50">
              LÀM MỚI
            </button>
            
            {/* NÚT CHỐT SỔ */}
            <button 
              onClick={handleChotSo} 
              disabled={loading} 
              className="bg-red-600 text-white px-3 py-1.5 rounded-lg hover:bg-red-700 active:scale-95 transition-all shadow-md disabled:opacity-50 flex items-center gap-1"
            >
              🔒 CHỐT SỔ
            </button>
          </div>
        </div>
      </div>

      {/* BẢNG DỮ LIỆU CHÍNH */}
      <div className="overflow-x-auto flex-1 scrollbar-thin scrollbar-thumb-slate-300">
        <table className="w-full text-left border-collapse table-fixed min-w-[1500px]">
          <thead className="bg-slate-800 text-[10px] uppercase text-slate-200 font-bold sticky top-0 z-20 shadow-md">
            <tr>
              <th className="p-3 border-r border-slate-700 w-28">Mã KT</th>
              <th className="p-3 border-r border-slate-700 w-80">Tên Hàng</th>
              <th className="p-3 border-r border-slate-700 w-24 text-center bg-slate-700 italic">Mã HQ</th>
              <th className="p-3 border-r border-slate-700 w-20 text-center">ĐVT</th>
              <th className="p-3 border-r border-slate-700 w-24 text-center bg-slate-700 italic">Loại Hình</th>
              
              <th className="p-3 border-r border-slate-700 w-24 text-right text-indigo-400">Tồn Đầu</th>
              <th className="p-3 border-r border-slate-700 w-24 text-right text-indigo-400">Tồn NVL</th>
              
              <th className="p-3 border-r border-slate-700 w-24 text-right text-emerald-400">Nhập KD</th>
              <th className="p-3 border-r border-slate-700 w-24 text-right text-emerald-400">Nhập XK</th>
              <th className="p-3 border-r border-slate-700 w-24 text-right text-orange-400">Xuất KD</th>
              <th className="p-3 border-r border-slate-700 w-24 text-right text-orange-400">Xuất XK</th>
              <th className="p-3 text-right bg-blue-700 w-32 text-white">Tồn Cuối</th>
            </tr>
          </thead>
          <tbody className="text-[12px]">
            {loading ? (
              <tr><td colSpan="12" className="text-center p-32">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  <span className="font-black text-slate-400 uppercase tracking-widest">Đang tính toán dữ liệu...</span>
                </div>
              </td></tr>
            ) : paginatedData.length > 0 ? (
              paginatedData.map((item, idx) => (
                <tr key={idx} className={`hover:bg-blue-50 border-b border-slate-100 transition-colors group ${item.ten_lh?.includes('SXXK') ? 'bg-purple-50/30' : ''}`}>
                  <td className="p-2 border-r font-mono text-blue-600 font-bold group-hover:scale-105 transition-transform origin-left">{item.ma_kt}</td>
                  <td className="p-2 border-r uppercase font-semibold text-slate-600 text-[11px] truncate" title={item.ten_hang}>{item.ten_hang}</td>
                  <td className="p-2 border-r text-center font-black text-amber-600 bg-amber-50/20">{item.ma_hai_quan || "-"}</td>
                  <td className="p-2 border-r text-center text-slate-400 font-bold italic">{item.dvt || "-"}</td>
                  <td className="p-2 border-r text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${item.ten_lh?.includes('SXXK') ? 'bg-purple-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                       {item.ten_lh || "KD"}
                    </span>
                  </td>
                  
                  <td className="p-2 border-r text-right text-indigo-700 font-medium">{formatNum(item.ton_dau)}</td>
                  <td className="p-2 border-r text-right text-indigo-700 font-medium">{formatNum(item.ton_nvl)}</td>
                  
                  <td className="p-2 border-r text-right text-emerald-700 font-medium">{formatNum(item.nhap_kinh_doanh)}</td>
                  <td className="p-2 border-r text-right text-emerald-700 font-medium">{formatNum(item.nhap_xuat_khau)}</td>
                  <td className="p-2 border-r text-right text-orange-700 font-medium">{formatNum(item.xuat_kinh_doanh)}</td>
                  <td className="p-2 border-r text-right text-orange-700 font-medium">{formatNum(item.xuat_xuat_khau)}</td>
                  <td className="p-2 text-right font-black text-blue-900 bg-blue-100/50">{formatNum(item.ton_cuoi)}</td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="12" className="text-center p-32 text-slate-300 font-bold uppercase tracking-[0.3em]">Không tìm thấy kết quả</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* FOOTER - ĐIỀU HƯỚNG PHÂN TRANG */}
      <div className="bg-slate-100 p-3 border-t border-slate-200 flex items-center justify-between shadow-inner">
        <div className="text-[11px] text-slate-500 font-black uppercase">
          Trang <span className="text-blue-600">{currentPage}</span> / {totalPages || 1} 
          <span className="ml-4 text-slate-400">|</span> 
          <span className="ml-4">Đang hiển thị {paginatedData.length} dòng</span>
        </div>
        <div className="flex gap-1">
          <button 
            disabled={currentPage === 1 || loading}
            onClick={() => setCurrentPage(prev => prev - 1)}
            className="px-4 py-1.5 bg-white border border-slate-300 rounded-lg text-[10px] font-black uppercase hover:bg-blue-600 hover:text-white disabled:opacity-30 disabled:hover:bg-white disabled:hover:text-slate-400 transition-all shadow-sm"
          >
            Trước
          </button>
          <button 
            disabled={currentPage === totalPages || totalPages === 0 || loading}
            onClick={() => setCurrentPage(prev => prev + 1)}
            className="px-4 py-1.5 bg-white border border-slate-300 rounded-lg text-[10px] font-black uppercase hover:bg-blue-600 hover:text-white disabled:opacity-30 disabled:hover:bg-white disabled:hover:text-slate-400 transition-all shadow-sm"
          >
            Sau
          </button>
        </div>
      </div>
    </div>
  );
});

export default TongHop;