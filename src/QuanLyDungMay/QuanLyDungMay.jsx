import React, { useState, useEffect } from 'react';
import ModelQuanLy from './ModelQuanLy';
import ModalXacThucSua from './ModalXacThucSua';
import ModalExportExcel from './ModalExportExcel'; // Đảm bảo file này đã tồn tại

// --- BỘ ICON ---
const IconLoader = () => (
  <svg className="animate-spin h-8 w-8 text-emerald-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
);
const IconPlus = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
);
const IconFilter = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" /></svg>
);
const IconExcel = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3 3.75h18m-18 9h18m-18 9h18" /></svg>
);

const QuanLyDungMay = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  // Trạng thái Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  
  const [selectedRow, setSelectedRow] = useState(null);
  const [editModeData, setEditModeData] = useState(null);

  // Lọc & Phân trang
  const [showFilters, setShowFilters] = useState(false); 
  const [filters, setFilters] = useState({ ngay: '', may_duc: '', mahang: '', ma_loi: '', ma_nv: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8; 

  // --- HÀM FORMAT DỮ LIỆU ---
  const formatDateVN = (dateStr) => {
    if (!dateStr) return '';
    const d = dateStr.split(' ')[0].split('-');
    return d.length === 3 ? `${d[2]}/${d[1]}/${d[0]}` : dateStr;
  };

  const formatTimeOnly = (dtStr) => {
    if (!dtStr) return '-';
    const parts = dtStr.split(' ');
    const time = parts.length > 1 ? parts[1] : (dtStr.includes('T') ? dtStr.split('T')[1] : dtStr);
    return time.substring(0, 5); // Kết quả: HH:mm
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetch('https://apps.htmp.vn:444/api/resource/QL Dung may?fields=["*"]&limit_page_length=5000', {
        headers: { 'Authorization': "token 422e900aa1fee43:d0cc88ed0f4c948" }
      });
      const result = await response.json();
      if (result.data) {
        const sorted = result.data.sort((a, b) => new Date(b.creation || b.ngay) - new Date(a.creation || a.ngay));
        setData(sorted);
      }
    } catch (error) { console.error(error); } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  // --- LOGIC LỌC DỮ LIỆU ---
  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setCurrentPage(1); 
  };

  const activeFiltersCount = Object.values(filters).filter(v => v !== '').length;

  const filteredData = data.filter(item => (
    (filters.ngay === '' || (item.ngay && item.ngay.includes(filters.ngay))) &&
    (filters.may_duc === '' || (item.may_duc && item.may_duc.toLowerCase().includes(filters.may_duc.toLowerCase()))) &&
    (filters.mahang === '' || (item.mahang && item.mahang.toLowerCase().includes(filters.mahang.toLowerCase()))) &&
    (filters.ma_loi === '' || (item.ma_loi && item.ma_loi.toLowerCase().includes(filters.ma_loi.toLowerCase()))) &&
    (filters.ma_nv === '' || (item.ma_nv && item.ma_nv.toLowerCase().includes(filters.ma_nv.toLowerCase())))
  ));

  const totalPages = Math.ceil(filteredData.length / itemsPerPage) || 1;
  const currentItems = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleAddNew = () => { setEditModeData(null); setIsModalOpen(true); };
  const handleRowClick = (item) => { setSelectedRow(item); setIsAuthModalOpen(true); };
const handleAuthSuccess = (rowData) => {
    setIsAuthModalOpen(false); // Đóng ngay popup quét thẻ

    if (rowData === null) {
      // 1. Trường hợp vừa XÓA thành công
      fetchData(); // Bắt bảng load lại dữ liệu mới nhất
    } else {
      // 2. Trường hợp bấm nút SỬA DÒNG
      setEditModeData(rowData); // Nhét dữ liệu cũ vào Form
      setIsModalOpen(true);     // Mở Form nhập liệu lên
    }
  };
  const inputFilterClass = "w-full py-1.5 px-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white transition-all";

  return (
    <div className="p-2 md:p-4 bg-slate-50 min-h-screen font-sans text-slate-900">
      <div className="max-w-full mx-auto bg-white rounded-2xl shadow-lg border border-slate-200 p-3 md:p-5">
        
        {/* HEADER SECTION */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2.5 rounded-xl shadow-lg">
               <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
            </div>
            <h1 className="text-xl font-black uppercase tracking-tight text-slate-800">Quản lý dừng máy</h1>
          </div>
          
          <div className="flex w-full md:w-auto gap-2">
            {/* Nút Xuất Excel */}
            <button onClick={() => setIsExportModalOpen(true)} className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-bold text-sm transition-all active:scale-95 shadow-md">
              <IconExcel /> <span>Xuất Excel</span>
            </button>
            {/* Nút Lọc (Chỉ hiện trên Mobile) */}
            <button onClick={() => setShowFilters(!showFilters)} className="md:hidden flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm border border-slate-300 bg-white transition-all">
              <IconFilter /> <span>Lọc {activeFiltersCount > 0 && `(${activeFiltersCount})`}</span>
            </button>
            {/* Nút Thêm Mới */}
            <button onClick={handleAddNew} className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl font-bold text-sm transition-all active:scale-95 shadow-md">
              <IconPlus /> <span>Khai báo</span>
            </button>
          </div>
        </div>

        {/* BỘ LỌC TÌM KIẾM: Luôn hiện trên PC (md:grid), Ẩn/Hiện trên Mobile (showFilters) */}
        <div className={`${showFilters ? 'grid' : 'hidden'} md:grid grid-cols-2 md:grid-cols-5 gap-2 mb-5 p-3 bg-slate-50 rounded-xl border border-slate-200 animate-in fade-in duration-300`}>
          <input type="date" name="ngay" value={filters.ngay} onChange={handleFilterChange} className={inputFilterClass} title="Lọc theo ngày" />
          <input type="text" name="may_duc" placeholder="MÁY ĐÚC..." value={filters.may_duc} onChange={handleFilterChange} className={inputFilterClass} />
          <input type="text" name="mahang" placeholder="MÃ HÀNG..." value={filters.mahang} onChange={handleFilterChange} className={inputFilterClass} />
          <input type="text" name="ma_loi" placeholder="MÃ LỖI..." value={filters.ma_loi} onChange={handleFilterChange} className={inputFilterClass} />
          <input type="text" name="ma_nv" placeholder="MÃ NV..." value={filters.ma_nv} onChange={handleFilterChange} className={inputFilterClass} />
        </div>

        {/* DATA CONTAINER */}
        <div className="relative border border-slate-200 rounded-2xl bg-slate-50/30 overflow-hidden min-h-[400px]">
          {loading && <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-10 flex items-center justify-center"><IconLoader /></div>}
          
          {/* DESKTOP TABLE VIEW */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-[10px] text-slate-500 uppercase bg-slate-100 border-b border-slate-200 font-black">
                  <th className="p-3 text-center w-10">No.</th>
                  <th className="p-3 text-center w-24">Ngày</th>
                  <th className="p-3 w-16 text-center">Máy</th>
                  <th className="p-3">Mã hàng</th>
                  <th className="p-3 text-center w-20">Giờ dừng</th>
                  <th className="p-3 text-center w-20">Giờ chạy</th>
                  <th className="p-3 text-center w-20">Phút</th>
                  <th className="p-3 w-16 text-center">Lỗi</th>
                  <th className="p-3 min-w-[300px]">Tên lỗi (Chi tiết)</th>
                  <th className="p-3">Nhân viên</th>
                  <th className="p-3 text-center w-14">DCM</th>
                  <th className="p-3 text-center w-14">Shot</th>
                  <th className="p-3 text-center w-14">Nhựa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {currentItems.length > 0 ? currentItems.map((item, i) => (
                  <tr key={item.name || i} onClick={() => handleRowClick(item)} className="hover:bg-blue-50/50 cursor-pointer transition-colors group">
                    <td className="p-3 text-center text-xs text-slate-400 font-medium border-r border-slate-50 bg-slate-50/30">{ (currentPage-1)*itemsPerPage + i + 1 }</td>
                    <td className="p-3 text-center text-xs font-bold text-slate-600 whitespace-nowrap">{formatDateVN(item.ngay)}</td>
                    <td className="p-3 text-center font-black text-blue-700">{item.may_duc}</td>
                    <td className="p-3 text-xs font-semibold text-slate-800 leading-tight">{item.mahang}</td>
                    <td className="p-3 text-center font-bold text-slate-500 text-[11px]">{formatTimeOnly(item.giodung)}</td>
                    <td className="p-3 text-center font-bold text-slate-500 text-[11px]">{formatTimeOnly(item.giochay)}</td>
                    <td className="p-3 text-center"><span className="bg-red-50 text-red-600 px-2 py-1 rounded-md text-[10px] font-black">{item.thoi_gian}'</span></td>
                    <td className="p-3 text-center font-bold text-red-600 text-xs">{item.ma_loi}</td>
                    <td className="p-3 text-[11px] text-slate-600 leading-relaxed font-medium">{item.ten_loi}</td>
                    <td className="p-3"><div className="text-[11px] font-bold">{item.ma_nv}</div><div className="text-[9px] text-slate-400 truncate max-w-[100px] uppercase">{item.ten_nhan_vien}</div></td>
                    <td className="p-3 text-center text-xs font-bold">{item.so_thung}</td>
                    <td className="p-3 text-center text-xs font-bold">{item.sl_bo_shot}</td>
                    <td className="p-3 text-center text-xs font-black text-orange-600">{item.nhua_thai}</td>
                  </tr>
                )) : !loading && <tr><td colSpan="13" className="text-center py-10 text-slate-400 italic">Không tìm thấy dữ liệu phù hợp</td></tr>}
              </tbody>
            </table>
          </div>

          {/* MOBILE CARD VIEW */}
          <div className="grid grid-cols-1 gap-3 p-3 lg:hidden">
            {currentItems.map((item, i) => (
              <div key={item.name || i} onClick={() => handleRowClick(item)} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm active:scale-[0.97] transition-all">
                <div className="flex justify-between items-start mb-3 border-b border-slate-50 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="bg-blue-600 text-white text-[10px] font-black px-2 py-1 rounded-lg uppercase">M {item.may_duc}</span>
                    <span className="text-[11px] font-bold text-slate-500">{formatDateVN(item.ngay)}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-red-600 font-black text-xs">{item.thoi_gian} PHÚT</div>
                    <div className="text-[9px] font-bold text-slate-400">{formatTimeOnly(item.giodung)} - {formatTimeOnly(item.giochay)}</div>
                  </div>
                </div>
                <div className="text-xs font-black text-slate-800 mb-2">{item.mahang}</div>
                <div className="bg-slate-50 p-2 rounded-xl border border-slate-100 flex gap-2 mb-3">
                  <span className="font-black text-red-600 shrink-0">{item.ma_loi}</span>
                  <span className="text-[11px] text-slate-500 font-medium leading-tight">{item.ten_loi}</span>
                </div>
                <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                  <div className="flex gap-3">
                    <span>Thùng: <b className="text-slate-700">{item.so_thung}</b></span>
                    <span>Shot: <b className="text-slate-700">{item.sl_bo_shot}</b></span>
                  </div>
                  <div className="text-blue-600 font-black uppercase">{item.ma_nv}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* PAGINATION SECTION */}
        <div className="flex flex-col md:flex-row justify-between items-center mt-6 gap-4 border-t border-slate-100 pt-4">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
            Trang {currentPage} / {totalPages} — Tổng {filteredData.length} kết quả
          </div>
          <div className="flex gap-2">
            <button 
              disabled={currentPage === 1} onClick={() => setCurrentPage(prev => prev - 1)}
              className="px-5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold hover:bg-slate-50 disabled:opacity-30 transition-all shadow-sm"
            >
              Quay lại
            </button>
            <button 
              disabled={currentPage === totalPages} onClick={() => setCurrentPage(prev => prev + 1)}
              className="px-5 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 disabled:opacity-30 transition-all shadow-lg"
            >
              Trang sau
            </button>
          </div>
        </div>
      </div>

      {/* RENDER CÁC MODAL HỖ TRỢ */}
      {isAuthModalOpen && <ModalXacThucSua rowData={selectedRow} onClose={() => setIsAuthModalOpen(false)} onSuccess={handleAuthSuccess} />}
      {isModalOpen && <ModelQuanLy editData={editModeData} onClose={() => setIsModalOpen(false)} onRefresh={fetchData} />}
      {isExportModalOpen && <ModalExportExcel data={data} onClose={() => setIsExportModalOpen(false)} />}
    </div>
  );
};

export default QuanLyDungMay;