import React, { useState, useEffect, useRef } from 'react';

// --- CẤU HÌNH API ---
const API_URL = "https://apps.htmp.vn:444/api/resource/QL Danh gia 5S hang ngay";
const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

// --- COMPONENT HIỂN THỊ ẢNH BẢO MẬT ---
const SecureImage = ({ path, apiToken }) => {
  const [imgSrc, setImgSrc] = useState(null);
  const [isError, setIsError] = useState(false);
  
  useEffect(() => {
    if (!path) return;
    const fetchImg = async () => {
      try {
        const fileBaseUrl = "https://apps.htmp.vn:445"; 
        let fullUrl = path.startsWith('http') ? path : `${fileBaseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
        const res = await fetch(fullUrl, { headers: { 'Authorization': `token ${apiToken}` } });
        if (res.ok) {
          const blob = await res.blob();
          setImgSrc(URL.createObjectURL(blob));
        } else { setIsError(true); }
      } catch (e) { setIsError(true); }
    };
    fetchImg();
    return () => { if (imgSrc) URL.revokeObjectURL(imgSrc); };
  }, [path, apiToken]);

  if (isError) return <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-red-600 p-2 bg-red-50 rounded-lg border border-red-200">Lỗi tải ảnh</div>;
  if (!imgSrc) return <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-gray-500 animate-pulse p-2 bg-gray-100 rounded-lg">Đang tải ảnh...</div>;
  return <img src={imgSrc} alt="Ảnh đính kèm" className="w-full h-full object-contain rounded-lg shadow-sm bg-white" />;
};


// ==============================================================
// COMPONENT LỊCH SỬ CHÍNH
// ==============================================================
const LichSuDanhGiaNangLuc = ({ filterYear }) => {
  const topRef = useRef(null);
  const historyCache = useRef({});

  // Quản lý tab nội bộ: Danh sách (LIST) hay Xem chi tiết (DETAIL)
  const [activeView, setActiveView] = useState('LIST'); 

  const [historyList, setHistoryList] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  // Modal xem chi tiết có bổ sung index để dễ update mảng
  const [detailModal, setDetailModal] = useState({ isOpen: false, data: null, index: null });
  
  // State quản lý form đánh giá của quản lý
  const [editForm, setEditForm] = useState({ danh_gia_skp: '', ld_ng: '', han_xl_moi: '' });

  // 1. TẢI DANH SÁCH PHIẾU THEO NĂM
  const fetchHistoryList = async () => {
    const cacheKey = `DGNL_${filterYear}`;
    if (historyCache.current[cacheKey]) { 
      setHistoryList(historyCache.current[cacheKey]); 
      return; 
    }

    setIsLoadingHistory(true);
    try {
      // Lấy các trường thông tin chung của phiếu
      let url = `${API_URL}?fields=["name","ngay","ten_ld","ten_nv","bp_nv","diem","trang_thai"]&order_by=ngay desc&limit_page_length=50`;
      let filters = [];
      
      if (filterYear) {
        filters.push(["ngay", "between", [`${filterYear}-01-01`, `${filterYear}-12-31`]]);
      }

      if (filters.length > 0) {
        url += `&filters=${encodeURIComponent(JSON.stringify(filters))}`;
      }

      const res = await fetch(url, { headers: { 'Authorization': TOKEN }});
      const result = await res.json();
      setHistoryList(result.data || []);
      historyCache.current[cacheKey] = result.data || [];
    } catch(e) { 
      console.error(e); 
    } finally { 
      setIsLoadingHistory(false); 
    }
  };

  useEffect(() => { 
    if (activeView === 'LIST') fetchHistoryList(); 
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeView, filterYear]);

  // 2. TẢI CHI TIẾT 1 PHIẾU
  const viewHistoryDetail = async (name) => {
    setIsLoadingHistory(true);
    try {
      const res = await fetch(`${API_URL}/${name}`, { headers: { 'Authorization': TOKEN }});
      const result = await res.json();
      setSelectedRecord(result.data);
      setActiveView('DETAIL');
      if (topRef.current) topRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch(e) { 
      alert("Lỗi tải chi tiết phiếu!"); 
    } finally { 
      setIsLoadingHistory(false); 
    }
  };

  // Mở modal & reset form đánh giá
  const openDetailModal = (row, index) => {
    setEditForm({ danh_gia_skp: row.danh_gia_skp || '', ld_ng: row.ld_ng || '', han_xl_moi: '' });
    setDetailModal({ isOpen: true, data: row, index: index });
  };

  // 3. LOGIC LƯU ĐÁNH GIÁ CỦA QUẢN LÝ VÀ SINH HÀNG MỚI
  const handleSaveManagerEval = async () => {
    if (!editForm.danh_gia_skp) return alert("Vui lòng chọn kết quả đánh giá (OK/NG)!");
    if (editForm.danh_gia_skp === 'NG') {
      if (!editForm.ld_ng.trim()) return alert("Vui lòng nhập lý do NG!");
      if (!editForm.han_xl_moi) return alert("Vui lòng chọn hạn định xử lý mới!");
    }

    setIsLoadingHistory(true);
    try {
      // Clone lại mảng child table (table_bgcn) hiện tại
      let updatedTable = [...selectedRecord.table_bgcn];
      let rowToUpdate = { ...updatedTable[detailModal.index] };

      // Cập nhật giá trị cho hàng hiện tại
      rowToUpdate.danh_gia_skp = editForm.danh_gia_skp;
      if (editForm.danh_gia_skp === 'NG') {
        rowToUpdate.ld_ng = editForm.ld_ng;
      } else {
        rowToUpdate.ld_ng = ""; // Xóa lý do nếu đổi lại thành OK
      }
      updatedTable[detailModal.index] = rowToUpdate;

      let newStatus = selectedRecord.trang_thai;

      // Nếu đánh giá là NG -> Sinh ra 1 hàng mới kế thừa & chuyển trạng thái cha về Chờ NV xử lý
      if (editForm.danh_gia_skp === 'NG') {
        newStatus = "Chờ nhân viên xử lý";
        let newRow = {
          ...rowToUpdate,
          name: undefined, // Bỏ ID cũ để ERP tự sinh ID mới cho hàng
          anh_vde: rowToUpdate.anh_kp, // Ảnh vấn đề mới lấy từ ảnh khắc phục cũ
          han_xl: editForm.han_xl_moi, // Hạn XL lấy từ hạn định mới
          ly_do: editForm.ld_ng,       // Lý do lấy từ Lý do NG
          // Xóa các trường kết quả khắc phục vì hàng này là hàng mới chờ làm
          ngay_tt: null,
          anh_kp: null,
          danh_gia_skp: null,
          ld_ng: null
        };
        updatedTable.push(newRow);
      }

      // Đóng gói Payload gửi API cập nhật (Dùng PUT method)
      const payload = {
        trang_thai: newStatus,
        table_bgcn: updatedTable // Cập nhật lại child table
      };

      const res = await fetch(`${API_URL}/${selectedRecord.name}`, {
        method: 'PUT',
        headers: { 'Authorization': TOKEN, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        alert("Lưu đánh giá thành công!");
        setDetailModal({ isOpen: false, data: null, index: null });
        // Refresh lại chi tiết phiếu để thấy data mới
        viewHistoryDetail(selectedRecord.name); 
      } else {
        const err = await res.json();
        alert("Lỗi ERP: " + (err._server_messages || "Không thể lưu dữ liệu"));
      }
    } catch (e) {
      console.error(e);
      alert("Lỗi kết nối khi lưu đánh giá!");
    } finally {
      setIsLoadingHistory(false);
    }
  };


  // Hàm render giao diện Modal thông tin chi tiết
  const renderDetailModal = () => {
    if (!detailModal.isOpen || !detailModal.data) return null;
    const row = detailModal.data;
    const isNG = row.diem <= 3;
    const isEditable = selectedRecord?.trang_thai === 'Chờ quản lý đánh giá';

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 md:p-6 backdrop-blur-sm">
        <div className="bg-slate-50 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[95vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
          
          {/* HEADER MODAL */}
          <div className={`p-4 md:p-5 flex justify-between items-start border-b ${isNG ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'}`}>
             <div className="pr-3">
               <div className="flex items-center gap-2 mb-2">
                 <span className={`text-xs px-2.5 py-1 rounded-md font-black uppercase tracking-widest text-white shadow-sm ${isNG ? 'bg-red-600' : 'bg-emerald-600'}`}>
                   {row.diem} Điểm
                 </span>
                 <span className={`text-xs font-bold px-2 py-1 rounded border ${isNG ? 'bg-red-100 text-red-700 border-red-200' : 'bg-emerald-100 text-emerald-700 border-emerald-200'}`}>
                   {isNG ? 'CÓ VẤN ĐỀ (NG)' : 'ĐẠT (OK)'}
                 </span>
               </div>
               <h3 className="font-black text-base md:text-lg text-slate-800 leading-snug">{row.hang_muc} <span className="text-slate-400 font-normal">|</span> {row.khoan_muc}</h3>
             </div>
             <button onClick={() => setDetailModal({ isOpen: false, data: null, index: null })} className="text-slate-400 hover:text-slate-700 text-3xl leading-none -mt-1 shrink-0 bg-white rounded-full w-8 h-8 flex items-center justify-center shadow-sm">&times;</button>
          </div>

          {/* BODY MODAL */}
          <div className="p-4 md:p-6 overflow-y-auto flex-1 custom-scrollbar">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              
              {/* KHỐI 1: THÔNG TIN ĐÁNH GIÁ GỐC (Bên trái) */}
              <div className="space-y-4">
                <h4 className="font-black text-xs uppercase tracking-widest text-indigo-600 flex items-center gap-2 border-b border-indigo-100 pb-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span> Thông tin đánh giá
                </h4>
                
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Vai trò / Vị trí</p>
                    <p className="text-sm font-semibold text-slate-800">{row.vi_tri_kiem_tra || "---"}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Đánh giá chung</p>
                    <p className="text-sm font-medium text-slate-700 whitespace-pre-wrap bg-slate-50 p-2 rounded border border-slate-100 mt-1">{row.danh_gia || "---"}</p>
                  </div>
                  {(row.ly_do || isNG) && (
                    <div>
                      <p className="text-[10px] font-bold text-red-500 uppercase">Lý do vấn đề</p>
                      <p className="text-sm font-bold text-red-700">{row.ly_do || "---"}</p>
                    </div>
                  )}
                </div>

                {/* ẢNH VẤN ĐỀ */}
                {row.anh_vde && (
                  <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
                     <p className="text-[10px] font-bold text-slate-400 uppercase mb-2 px-2 pt-1">Ảnh vấn đề</p>
                     <div className="h-48 relative bg-slate-100 rounded-lg border border-slate-200 overflow-hidden">
                        <SecureImage path={row.anh_vde} apiToken={TOKEN} />
                     </div>
                  </div>
                )}
              </div>

              {/* KHỐI 2: XỬ LÝ & KHẮC PHỤC (Bên phải) */}
              <div className="space-y-4">
                <h4 className="font-black text-xs uppercase tracking-widest text-teal-600 flex items-center gap-2 border-b border-teal-100 pb-2">
                  <span className="w-2 h-2 rounded-full bg-teal-500"></span> Theo dõi khắc phục
                </h4>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Hạn xử lý</p>
                      <p className="text-sm font-semibold text-orange-600">{row.han_xl || "---"}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Ngày thực tế</p>
                      <p className="text-sm font-semibold text-teal-600">{row.ngay_tt || "---"}</p>
                    </div>
                  </div>

                  {/* KHU VỰC ĐÁNH GIÁ: Nếu cho phép sửa thì hiện form, ngược lại hiện text view */}
                  {isEditable && row.anh_kp ? (
                    <div className="pt-3 mt-3 border-t border-slate-200 space-y-3">
                      <div>
                         <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Đánh giá sau khắc phục</label>
                         <select 
                            value={editForm.danh_gia_skp} 
                            onChange={(e) => setEditForm({...editForm, danh_gia_skp: e.target.value})}
                            className="w-full border border-slate-300 rounded p-2 text-sm font-bold bg-slate-50 focus:ring-2 focus:ring-teal-500 outline-none"
                         >
                            <option value="">-- Chọn đánh giá --</option>
                            <option value="OK">OK - Đã khắc phục</option>
                            <option value="NG">NG - Khắc phục chưa đạt</option>
                         </select>
                      </div>

                      {/* NẾU CHỌN NG -> HIỆN NHẬP LÝ DO VÀ HẠN ĐỊNH MỚI */}
                      {editForm.danh_gia_skp === 'NG' && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-lg space-y-3 animate-fade-in">
                           <div>
                             <label className="block text-[10px] font-bold text-red-700 uppercase mb-1">Lý do NG (Bắt buộc)</label>
                             <textarea 
                               value={editForm.ld_ng} 
                               onChange={(e) => setEditForm({...editForm, ld_ng: e.target.value})}
                               placeholder="Ghi rõ lý do tại sao chưa đạt..."
                               rows={2}
                               className="w-full border border-red-300 rounded p-2 text-sm focus:ring-2 focus:ring-red-400 outline-none"
                             />
                           </div>
                           <div>
                             <label className="block text-[10px] font-bold text-red-700 uppercase mb-1">Hạn định sửa lại (Date)</label>
                             <input 
                               type="date"
                               value={editForm.han_xl_moi} 
                               onChange={(e) => setEditForm({...editForm, han_xl_moi: e.target.value})}
                               className="w-full border border-red-300 rounded p-2 text-sm focus:ring-2 focus:ring-red-400 outline-none"
                             />
                           </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="pt-2">
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Đánh giá sau khắc phục</p>
                      <p className="text-sm font-medium text-slate-700 whitespace-pre-wrap bg-slate-50 p-2 rounded border border-slate-100 mt-1">{row.danh_gia_skp || "Chưa có đánh giá"}</p>
                      
                      {row.ld_ng && (
                        <div className="mt-2">
                          <p className="text-[10px] font-bold text-red-500 uppercase">Lý do NG (Chi tiết)</p>
                          <p className="text-sm font-medium text-red-800 italic">{row.ld_ng}</p>
                        </div>
                      )}
                    </div>
                  )}

                </div>

                {/* ẢNH KHẮC PHỤC */}
                {row.anh_kp && (
                  <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
                     <p className="text-[10px] font-bold text-slate-400 uppercase mb-2 px-2 pt-1">Ảnh khắc phục</p>
                     <div className="h-48 relative bg-slate-100 rounded-lg border border-slate-200 overflow-hidden">
                        <SecureImage path={row.anh_kp} apiToken={TOKEN} />
                     </div>
                  </div>
                )}
                {!row.anh_kp && isNG && (
                  <div className="bg-slate-100 border border-dashed border-slate-300 rounded-xl p-4 flex items-center justify-center text-xs font-bold text-slate-400">
                    Chưa có ảnh khắc phục
                  </div>
                )}
              </div>

            </div>
          </div>

          {/* FOOTER MODAL */}
          <div className="p-4 border-t border-slate-200 bg-white flex justify-end shrink-0 gap-3">
            <button onClick={() => setDetailModal({ isOpen: false, data: null, index: null })} className="py-2 px-6 bg-slate-200 text-slate-700 rounded-lg text-xs font-black uppercase tracking-widest hover:bg-slate-300 transition-colors">Đóng lại</button>
            
            {/* Nếu đang ở chế độ chờ đánh giá và có ảnh KP -> Hiện nút lưu */}
            {isEditable && row.anh_kp && (
              <button 
                disabled={isLoadingHistory}
                onClick={handleSaveManagerEval} 
                className="py-2 px-6 bg-teal-600 text-white rounded-lg text-xs font-black uppercase tracking-widest hover:bg-teal-700 transition-colors shadow-md disabled:opacity-50"
              >
                {isLoadingHistory ? 'Đang lưu...' : 'Lưu Đánh Giá'}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div ref={topRef} className="w-full">
      
      {/* ========================================================== */}
      {/* MÀN HÌNH 1: DANH SÁCH PHIẾU (DẠNG BẢNG) */}
      {/* ========================================================== */}
      {activeView === 'LIST' && (
        <div className="animate-fade-in mt-2">

          {isLoadingHistory ? (
            <div className="p-10 text-center text-gray-600 font-black text-lg animate-pulse bg-white rounded-xl border border-gray-300 shadow-sm mt-4">Đang tải danh sách...</div>
          ) : historyList.length === 0 ? (
            <div className="p-10 text-center border-2 border-dashed border-gray-400 rounded-xl text-gray-600 font-black text-lg bg-white mt-4">Chưa có dữ liệu đánh giá nào trong năm {filterYear}.</div>
          ) : (
            <div className="bg-white border border-gray-300 rounded-xl overflow-x-auto shadow-sm mt-4">
               <table className="w-full text-left min-w-[900px]">
                  <thead className="bg-blue-100 text-blue-900 uppercase text-xs font-black border-b border-gray-300">
                      <tr>
                         <th className="px-4 py-4 border-r border-gray-200 text-center w-16">STT</th>
                         <th className="px-4 py-4 border-r border-gray-200">Ngày</th>
                         <th className="px-4 py-4 border-r border-gray-200">Bộ phận</th>
                         <th className="px-4 py-4 border-r border-gray-200">Người chấm</th>
                         <th className="px-4 py-4 border-r border-gray-200">Người được chấm</th>
                         <th className="px-4 py-4 border-r border-gray-200">Trạng thái</th>
                         <th className="px-4 py-4 text-center w-32">Điểm TB</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                      {historyList.map((item, index) => {
                         const diemSo = parseFloat(item.diem);
                         const mauDiem = diemSo >= 4.0 ? 'text-green-600' : 'text-red-600';

                         return (
                           <tr 
                              key={item.name} 
                              onClick={() => viewHistoryDetail(item.name)} 
                              className="hover:bg-blue-100 transition-colors cursor-pointer group"
                           >
                              <td className="px-4 py-4 text-center font-bold text-gray-600 group-hover:text-blue-800">{index + 1}</td>
                              <td className="px-4 py-4 font-black text-gray-900 group-hover:text-blue-900">{item.ngay}</td>
                              <td className="px-4 py-4 font-bold text-gray-700 uppercase group-hover:text-blue-800">{item.bp_nv}</td>
                              <td className="px-4 py-4 font-bold text-blue-800 group-hover:text-blue-900">{item.ten_ld}</td>
                              <td className="px-4 py-4 font-bold text-purple-800 group-hover:text-purple-900">{item.ten_nv}</td>
                              <td className="px-4 py-4 font-bold">
                                <span className={`px-2 py-1 rounded text-[10px] uppercase tracking-wider ${item.trang_thai === 'Chờ quản lý đánh giá' ? 'bg-orange-100 text-orange-700 border border-orange-200' : item.trang_thai === 'Chờ nhân viên xử lý' ? 'bg-red-100 text-red-700 border border-red-200' : 'bg-green-100 text-green-700 border border-green-200'}`}>
                                  {item.trang_thai || '---'}
                                </span>
                              </td>
                              <td className="px-4 py-4 text-center">
                                  <span className={`font-black text-xl ${mauDiem}`}>
                                      {item.diem}
                                  </span>
                              </td>
                           </tr>
                         );
                      })}
                  </tbody>
               </table>
            </div>
          )}
        </div>
      )}

      {/* ========================================================== */}
      {/* MÀN HÌNH 2: XEM CHI TIẾT PHIẾU CŨ */}
      {/* ========================================================== */}
      {activeView === 'DETAIL' && selectedRecord && (
        <div className="animate-fade-in mt-2">
          <button onClick={() => setActiveView('LIST')} className="mb-6 text-blue-800 font-black text-sm flex items-center gap-1.5 hover:underline bg-white px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm w-max transition-colors hover:bg-gray-100">
              ← QUAY LẠI DANH SÁCH
          </button>

          <div className="bg-white p-6 rounded-xl border border-gray-300 shadow-sm mb-6 flex justify-between items-center flex-wrap gap-4">
             <div>
               <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-1.5">Ngày thực hiện & Trạng thái</p>
               <div className="flex items-center gap-3">
                 <p className="text-xl md:text-2xl font-black text-gray-900">{selectedRecord.ngay}</p>
                 <span className={`px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${selectedRecord.trang_thai === 'Chờ quản lý đánh giá' ? 'bg-orange-100 text-orange-700 border border-orange-200' : selectedRecord.trang_thai === 'Chờ nhân viên xử lý' ? 'bg-red-100 text-red-700 border border-red-200' : 'bg-green-100 text-green-700 border border-green-200'}`}>
                    {selectedRecord.trang_thai || '---'}
                 </span>
               </div>
               <p className="text-sm font-medium text-gray-600 mt-2">
                  <span className="font-bold">Người chấm:</span> {selectedRecord.ten_ld} | <span className="font-bold">Người được chấm:</span> {selectedRecord.ten_nv} ({selectedRecord.bp_nv})
               </p>
             </div>
             <div className="text-right">
               <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-1.5">Điểm Trung Bình</p>
               <p className={`text-4xl md:text-5xl font-black ${parseFloat(selectedRecord.diem) >= 4.0 ? 'text-green-600' : 'text-red-600'}`}>
                   {selectedRecord.diem} <span className="text-xl text-gray-400">/ 5.0</span>
               </p>
             </div>
          </div>

          <div className="bg-white border border-gray-300 rounded-xl overflow-hidden shadow-sm">
              <table className="w-full text-left hidden md:table">
                  <thead className="bg-blue-100 text-blue-900 uppercase text-xs font-black border-b border-gray-300">
                      <tr>
                          <th className="px-5 py-4 border-r border-gray-200">Giai đoạn / Vai trò</th>
                          <th className="px-5 py-4 border-r border-gray-200 w-24 text-center">Điểm</th>
                          <th className="px-5 py-4 border-r border-gray-200 min-w-[200px]">Đánh giá chung</th>
                          <th className="px-5 py-4 border-r border-gray-200 w-32 text-center">Hạn XL</th>
                          <th className="px-5 py-4 w-32 text-center">Thao tác</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                      {selectedRecord.table_bgcn?.map((row, rIdx) => {
                          const isNG = row.diem <= 3;
                          return (
                              <tr key={rIdx} className={isNG ? "bg-red-50/40 hover:bg-red-50/80" : "hover:bg-slate-50 transition-colors"}>
                                  <td className="px-5 py-4 border-r border-gray-200">
                                      <div className="font-black text-gray-500 text-[10px] uppercase mb-1.5 tracking-wider">{row.hang_muc}</div>
                                      <div className="font-black text-gray-900 text-sm">{row.vi_tri_kiem_tra}</div>
                                      <div className="text-xs text-gray-600 mt-1">{row.khoan_muc}</div>
                                  </td>
                                  <td className="px-5 py-4 text-center border-r border-gray-200">
                                      <span className={`inline-flex w-10 h-10 rounded-lg items-center justify-center font-black text-white text-lg shadow-sm border ${isNG ? 'bg-red-600 border-red-800' : 'bg-green-600 border-green-800'}`}>
                                          {row.diem}
                                      </span>
                                  </td>
                                  <td className="px-5 py-4 text-xs font-medium text-gray-800 whitespace-pre-wrap leading-relaxed border-r border-gray-200">
                                      {row.danh_gia || "---"}
                                  </td>
                                  <td className="px-5 py-4 text-center border-r border-gray-200">
                                      {row.han_xl ? (
                                        <span className="text-xs font-bold text-orange-600 bg-orange-100 px-2 py-1 rounded">{row.han_xl}</span>
                                      ) : <span className="text-slate-400">---</span>}
                                  </td>
                                  <td className="px-5 py-4 text-center">
                                      <button 
                                          onClick={() => openDetailModal(row, rIdx)}
                                          className={`px-3 py-2 rounded-md text-[10px] font-black uppercase whitespace-nowrap transition-colors border shadow-sm ${selectedRecord.trang_thai === 'Chờ quản lý đánh giá' && row.anh_kp ? 'bg-orange-100 text-orange-800 border-orange-300 hover:bg-orange-600 hover:text-white' : isNG ? 'bg-red-100 text-red-800 border-red-300 hover:bg-red-600 hover:text-white' : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-600 hover:text-white'}`}
                                      >
                                          {selectedRecord.trang_thai === 'Chờ quản lý đánh giá' && row.anh_kp ? '📝 ĐÁNH GIÁ' : 'CHI TIẾT'}
                                      </button>
                                  </td>
                              </tr>
                          )
                      })}
                  </tbody>
              </table>
              
              {/* Mobile View */}
              <div className="md:hidden divide-y divide-gray-200">
                  {selectedRecord.table_bgcn?.map((row, rIdx) => {
                      const isNG = row.diem <= 3;
                      return (
                          <div key={rIdx} className={`p-5 ${isNG ? "bg-red-50/40" : ""}`}>
                              <div className="flex justify-between items-start mb-3">
                                  <div className="flex-1 pr-3">
                                      <div className="font-black text-gray-500 text-[10px] uppercase mb-1.5 tracking-wider">{row.hang_muc}</div>
                                      <div className="font-black text-gray-900 text-sm leading-snug">{row.vi_tri_kiem_tra}</div>
                                      <div className="text-xs text-gray-600 mt-1">{row.khoan_muc}</div>
                                  </div>
                                  <span className={`shrink-0 flex w-10 h-10 rounded-lg items-center justify-center font-black text-white shadow-md border ${isNG ? 'bg-red-600 border-red-800' : 'bg-green-600 border-green-800'}`}>
                                      {row.diem}
                                  </span>
                              </div>
                              <div className="text-xs font-medium leading-relaxed text-gray-700 bg-white p-3 rounded-lg border border-gray-200 mb-3 whitespace-pre-wrap">
                                  <span className="font-bold text-slate-400 uppercase text-[9px] block mb-1">Đánh giá chung:</span>
                                  {row.danh_gia || "---"}
                              </div>
                              
                              <button 
                                  onClick={() => openDetailModal(row, rIdx)}
                                  className={`px-4 py-2.5 rounded-lg text-xs font-black uppercase w-full mt-1 border transition-colors shadow-sm flex items-center justify-center gap-2 ${selectedRecord.trang_thai === 'Chờ quản lý đánh giá' && row.anh_kp ? 'bg-orange-100 text-orange-800 border-orange-300 hover:bg-orange-200' : isNG ? 'bg-red-100 text-red-800 border-red-300 hover:bg-red-200' : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'}`}
                              >
                                  {selectedRecord.trang_thai === 'Chờ quản lý đánh giá' && row.anh_kp ? '📝 ĐÁNH GIÁ KHẮC PHỤC' : 'Xem Đầy Đủ ' + (isNG ? 'Chi Tiết Lỗi' : '') + ' →'}
                              </button>
                          </div>
                      )
                  })}
              </div>
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* GỌI RENDER MODAL CHI TIẾT */}
      {/* ========================================================== */}
      {renderDetailModal()}

    </div>
  );
};

export default LichSuDanhGiaNangLuc;