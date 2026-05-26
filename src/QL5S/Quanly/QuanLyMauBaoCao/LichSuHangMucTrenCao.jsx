import React, { useState, useEffect } from 'react';

// --- COMPONENT HIỂN THỊ ẢNH ---
const SecureImage = ({ path, token, label, heightClass = "h-40" }) => {
  const [imgSrc, setImgSrc] = useState(null);
  
  useEffect(() => {
    if (!path) {
      setImgSrc(null);
      return;
    }
    const fetchImg = async () => {
      try {
        const fileBaseUrl = "https://apps.htmp.vn:445";
        let fullUrl = path.startsWith('http') ? path : `${fileBaseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
        const res = await fetch(fullUrl, { headers: { 'Authorization': token } });
        if (res.ok) {
          const blob = await res.blob();
          setImgSrc(URL.createObjectURL(blob));
        }
      } catch (e) { console.error("Lỗi tải ảnh", e); }
    };
    fetchImg();
    return () => { if (imgSrc) URL.revokeObjectURL(imgSrc); };
  }, [path, token]);

  return (
    <div className="space-y-1 w-full">
      {label && <p className="text-[10px] font-bold text-slate-500 uppercase px-1">{label}</p>}
      {path ? (
        imgSrc ? <img src={imgSrc} className={`w-full object-cover rounded-lg border border-slate-200 shadow-sm ${heightClass}`} alt={label} /> 
        : <div className={`animate-pulse bg-slate-100 rounded-lg w-full ${heightClass}`}></div>
      ) : (
        <div className={`flex flex-col items-center justify-center bg-slate-50 rounded-lg border border-dashed border-slate-300 w-full ${heightClass}`}>
          <i className="fa-regular fa-image text-slate-300 text-2xl mb-2"></i>
          <span className="text-[10px] text-slate-400 italic">Chưa có ảnh</span>
        </div>
      )}
    </div>
  );
};

const LichSuHangMucTrenCao = ({ ngRecords, token, thang, onSaveRecord, isSaving, deptOptions = [] }) => {
  const [selectedRowIdx, setSelectedRowIdx] = useState(null);
  
  // State lưu trữ form đánh giá của Leader
  const [danhGiaLeader, setDanhGiaLeader] = useState('');
  const [lyDoNG, setLyDoNG] = useState('');
  const [hanDinhMoi, setHanDinhMoi] = useState('');
  const [boPhanXuLyMoi, setBoPhanXuLyMoi] = useState(''); // State lưu bộ phận xử lý

  // 1. Lọc: Chỉ lấy 3 trạng thái chỉ định
  // 2. Sắp xếp: Theo Tuần giảm dần (Mới nhất lên trên)
  const allowedStatuses = ["Chờ nhân viên xử lý", "Chờ leader đánh giá", "Đã hoàn thiện"];
  const displayData = (ngRecords || [])
    .filter(line => allowedStatuses.includes(line.trang_thai))
    .sort((a, b) => (b.ngay || 0) - (a.ngay || 0));

  const openModal = (idx) => {
    setSelectedRowIdx(idx);
    setDanhGiaLeader(''); 
    setLyDoNG('');
    setHanDinhMoi(''); 
    setBoPhanXuLyMoi(''); // Reset state
  };

  const handleSave = () => {
    if (selectedRowIdx === null) return;
    const currentItem = displayData[selectedRowIdx];
    
    // Validate trước khi đẩy lên Code Cha
    if (currentItem.trang_thai === "Chờ leader đánh giá") {
      if (!danhGiaLeader) return alert("Vui lòng đánh giá OK hoặc NG!");
      if (danhGiaLeader === 'NG') {
        if (!lyDoNG) return alert("Vui lòng nhập lý do NG để báo lỗi!");
        if (!boPhanXuLyMoi) return alert("Vui lòng chọn Bộ phận xử lý!"); // Validate
        if (!hanDinhMoi) return alert("Vui lòng thiết lập Hạn định mới!");
      }
    }

    // Đẩy dữ liệu ngược lên hàm onSaveRecord của Cha
    onSaveRecord({
      ...currentItem,
      danh_gia_leader: danhGiaLeader,
      ly_do_ng2_leader: lyDoNG,
      han_dinh_moi_leader: hanDinhMoi,
      bo_phan_xl_leader: boPhanXuLyMoi // Đẩy BPXL mới lên
    });
    
    setSelectedRowIdx(null);
  };

  const getRowStyle = (status) => {
    if (status === "Chờ leader đánh giá") return "bg-red-50 hover:bg-red-100 border-red-200"; 
    if (status === "Chờ nhân viên xử lý") return "bg-orange-50 hover:bg-orange-100 border-orange-200"; 
    if (status === "Đã hoàn thiện") return "bg-green-50 hover:bg-green-100 border-green-200"; 
    return "bg-white hover:bg-slate-50 border-slate-200";
  };

  const getBadgeStyle = (status) => {
    if (status === "Chờ leader đánh giá") return "bg-red-100 text-red-800 border-red-300 animate-pulse";
    if (status === "Chờ nhân viên xử lý") return "bg-orange-100 text-orange-800 border-orange-300";
    if (status === "Đã hoàn thiện") return "bg-green-100 text-green-800 border-green-300";
    return "bg-slate-100 text-slate-600 border-slate-300";
  };

  return (
    <div className="flex flex-col h-full w-full">
      {/* BẢNG DỮ LIỆU DANH SÁCH LỖI */}
      <div className="flex-1 overflow-auto bg-white border border-slate-200 rounded-lg shadow-sm">
        {displayData.length > 0 ? (
          <table className="w-full text-left border-collapse whitespace-nowrap min-w-[1000px]">
            <thead className="bg-slate-800 text-white sticky top-0 z-10">
              <tr>
                <th className="p-3 text-[11px] uppercase font-bold text-center w-12 border-r border-slate-700">STT</th>
                <th className="p-3 text-[11px] uppercase font-bold w-20 border-r border-slate-700 text-center">Tuần</th>
                <th className="p-3 text-[11px] uppercase font-bold w-48 border-r border-slate-700">Hạng mục (Vị trí)</th>
                <th className="p-3 text-[11px] uppercase font-bold w-36 border-r border-slate-700">Nhân viên / BP Xử lý</th>
                <th className="p-3 text-[11px] uppercase font-bold min-w-[200px] border-r border-slate-700">Vấn đề</th>
                <th className="p-3 text-[11px] uppercase font-bold w-24 border-r border-slate-700">Hạn định</th>
                <th className="p-3 text-[11px] uppercase font-bold w-40">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/50">
              {displayData.map((item, idx) => (
                <tr 
                  key={idx} 
                  onClick={() => openModal(idx)}
                  className={`cursor-pointer transition-colors group border-b ${getRowStyle(item.trang_thai)}`}
                >
                  <td className="p-3 text-xs font-bold text-slate-500 text-center border-r border-slate-200/50">{idx + 1}</td>
                  <td className="p-3 text-xs font-black text-blue-700 text-center border-r border-slate-200/50">T.{item.ngay}</td>
                  <td className="p-3 text-xs font-bold truncate max-w-[180px] border-r border-slate-200/50">{item.vi_tri}</td>
                  <td className="p-3 text-xs border-r border-slate-200/50">
                     <p className="font-bold text-slate-800 truncate w-full">{item.ten_nv}</p>
                     <p className="text-[9px] font-bold text-orange-600 uppercase mt-0.5"><i className="fa-solid fa-wrench mr-1"></i>{item.bo_phan_xl || 'Chưa phân công'}</p>
                  </td>
                  <td className="p-3 text-xs truncate max-w-[250px] font-medium border-r border-slate-200/50 text-slate-700">{item.van_de || '---'}</td>
                  <td className="p-3 text-xs font-bold text-slate-600 border-r border-slate-200/50">{item.han_dinh || '---'}</td>
                  <td className="p-3">
                    <span className={`inline-block text-[10px] font-bold px-2 py-1 rounded border shadow-sm ${getBadgeStyle(item.trang_thai)}`}>
                      {item.trang_thai || 'N/A'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <i className="fa-solid fa-clipboard-check text-4xl mb-3 opacity-50"></i>
            <p className="text-xs font-bold uppercase tracking-wide">Kỳ {thang} chưa ghi nhận lỗi vi phạm nào</p>
          </div>
        )}
      </div>

      {/* POPUP LEADER XỬ LÝ LỖI */}
      {selectedRowIdx !== null && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-3xl max-h-[90vh] rounded-xl shadow-2xl flex flex-col overflow-hidden animate-fade-in">
            
            {/* Header Modal */}
            <div className="bg-blue-800 px-4 py-3 flex justify-between items-center text-white shrink-0">
              <h2 className="font-bold text-sm uppercase tracking-wide flex items-center gap-2">
                <i className="fa-solid fa-clipboard-check"></i> Đánh giá kết quả khắc phục - Tuần {displayData[selectedRowIdx].ngay}
              </h2>
              <button onClick={() => setSelectedRowIdx(null)} className="w-8 h-8 flex items-center justify-center bg-blue-900 hover:bg-black/30 rounded text-white transition-colors">
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1 space-y-4">
              
              {/* Box 1: Thông tin tĩnh */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Hạng mục (Vị trí)</p>
                  <p className="text-sm font-bold text-blue-700">{displayData[selectedRowIdx].vi_tri}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Phụ trách kiểm tra</p>
                  <p className="text-sm font-bold text-blue-700">{displayData[selectedRowIdx].ten_nv} ({displayData[selectedRowIdx].ma_nv})</p>
                </div>
                
                <div className="border-t border-slate-200 pt-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Bộ phận xử lý</p>
                  <p className="text-xs font-bold text-orange-600 bg-orange-50 inline-block px-2 py-1 rounded mt-1 border border-orange-100">
                    <i className="fa-solid fa-users-gear mr-1"></i> {displayData[selectedRowIdx].bo_phan_xl || 'Chưa xác định'}
                  </p>
                </div>
                <div className="border-t border-slate-200 pt-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Hạn định cũ</p>
                  <p className="text-sm font-bold text-slate-600 mt-1">{displayData[selectedRowIdx].han_dinh || 'Chưa thiết lập'}</p>
                </div>

                <div className="col-span-2 border-t border-slate-200 pt-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Nội dung vấn đề (NG)</p>
                  <p className="text-sm text-slate-800 font-bold">{displayData[selectedRowIdx].van_de || 'Không có ghi chú'}</p>
                </div>
              </div>

              {/* Box 2: Báo cáo khắc phục (Chỉ xem) */}
              <div className="p-3 rounded-lg border bg-blue-50/50 border-blue-200">
                <h3 className="text-xs font-bold text-blue-700 uppercase mb-3 border-b border-blue-200 pb-2">Báo cáo từ bộ phận xử lý</h3>
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <SecureImage path={displayData[selectedRowIdx].anh} token={token} label="Ảnh vi phạm gốc" heightClass="h-48" />
                  <SecureImage path={displayData[selectedRowIdx].anh_kp} token={token} label="Ảnh sau khắc phục" heightClass="h-48" />
                </div>
                <div className="mt-2 flex gap-4">
                  <div className="flex-1">
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Ngày hoàn thành thực tế</p>
                    <p className="text-sm font-bold text-blue-700">{displayData[selectedRowIdx].thuc_te || 'Chưa ghi nhận'}</p>
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Biện pháp đã làm</p>
                    <p className="text-sm font-medium text-slate-700 truncate">{displayData[selectedRowIdx].bien_phap || '---'}</p>
                  </div>
                </div>
              </div>

              {/* Box 3: Đánh giá của Leader */}
              <div className={`p-4 rounded-lg border ${displayData[selectedRowIdx].trang_thai === "Chờ leader đánh giá" ? "bg-orange-50 border-orange-200" : "bg-slate-50 border-slate-200 grayscale opacity-70"}`}>
                <h3 className="text-xs font-bold text-orange-700 uppercase mb-3 border-b border-orange-200 pb-2">Đánh giá của Leader</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-2">Quyết định <span className="text-red-500">*</span></label>
                    <div className="flex gap-3">
                      <button 
                        disabled={displayData[selectedRowIdx].trang_thai !== "Chờ leader đánh giá"}
                        onClick={() => setDanhGiaLeader('OK')}
                        className={`flex-1 py-3 rounded-lg font-bold text-xs transition-all border-2 ${danhGiaLeader === 'OK' ? 'bg-green-600 text-white border-green-600 shadow-md' : 'bg-white text-slate-500 border-slate-200 hover:border-green-400'}`}
                      >
                        <i className="fa-solid fa-check mr-1"></i> OK - ĐẠT
                      </button>
                      <button 
                        disabled={displayData[selectedRowIdx].trang_thai !== "Chờ leader đánh giá"}
                        onClick={() => setDanhGiaLeader('NG')}
                        className={`flex-1 py-3 rounded-lg font-bold text-xs transition-all border-2 ${danhGiaLeader === 'NG' ? 'bg-red-600 text-white border-red-600 shadow-md' : 'bg-white text-slate-500 border-slate-200 hover:border-red-400'}`}
                      >
                        <i className="fa-solid fa-xmark mr-1"></i> NG - KHÔNG ĐẠT (YÊU CẦU LÀM LẠI)
                      </button>
                    </div>
                  </div>

                  {/* FORM NHẬP LÝ DO & BỘ PHẬN XỬ LÝ & HẠN ĐỊNH KHI CHỌN NG */}
                  {danhGiaLeader === 'NG' && (
                    <div className="animate-fade-in grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-orange-200 pt-3">
                      <div className="md:col-span-2">
                        <label className="block text-[10px] font-bold text-red-600 uppercase mb-1">
                          Lý do không đạt (Tạo thành lỗi mới) <span className="text-red-500">*</span>
                        </label>
                        <textarea 
                          disabled={displayData[selectedRowIdx].trang_thai !== "Chờ leader đánh giá"}
                          value={lyDoNG} 
                          onChange={(e) => setLyDoNG(e.target.value)}
                          className="w-full bg-white border border-red-200 rounded p-3 text-sm font-bold text-red-700 outline-none focus:border-red-500 shadow-sm" 
                          rows="2"
                          placeholder="Nhập lý do để người phụ trách biết..."
                        ></textarea>
                      </div>

                      {/* SELECT BỘ PHẬN XỬ LÝ */}
                      <div>
                        <label className="block text-[10px] font-bold text-red-600 uppercase mb-1">
                          Giao cho Bộ phận xử lý <span className="text-red-500">*</span>
                        </label>
                        <select 
                          disabled={displayData[selectedRowIdx].trang_thai !== "Chờ leader đánh giá"}
                          value={boPhanXuLyMoi} 
                          onChange={(e) => setBoPhanXuLyMoi(e.target.value)} 
                          className="w-full border border-red-200 bg-white rounded-lg p-3 text-xs outline-none focus:ring-2 focus:ring-red-100 shadow-sm font-bold text-red-700"
                        >
                          <option value="">-- Chọn bộ phận --</option>
                          {deptOptions.map((dept, idx) => (
                            <option key={idx} value={dept}>{dept}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-red-600 uppercase mb-1">
                          Hạn định mới <span className="text-red-500">*</span>
                        </label>
                        <input 
                          type="date"
                          disabled={displayData[selectedRowIdx].trang_thai !== "Chờ leader đánh giá"}
                          value={hanDinhMoi} 
                          onChange={(e) => setHanDinhMoi(e.target.value)}
                          className="w-full bg-white border border-red-200 rounded p-3 text-sm font-bold text-red-700 outline-none focus:border-red-500 shadow-sm" 
                        />
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-3 border-t border-slate-200 bg-slate-50 flex justify-end gap-3 shrink-0">
              <button onClick={() => setSelectedRowIdx(null)} className="px-5 py-2 bg-white border border-slate-300 text-slate-600 rounded font-bold text-xs hover:bg-slate-100 transition-colors">
                ĐÓNG
              </button>
              
              {displayData[selectedRowIdx].trang_thai === "Chờ leader đánh giá" && (
                <button onClick={handleSave} disabled={isSaving} className="px-6 py-2 bg-blue-600 text-white rounded font-bold text-xs hover:bg-blue-700 disabled:bg-slate-400 transition-colors flex items-center gap-2 shadow-sm">
                  {isSaving ? <><i className="fa-solid fa-spinner fa-spin"></i> ĐANG LƯU...</> : <><i className="fa-solid fa-check-double"></i> XÁC NHẬN ĐÁNH GIÁ</>}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LichSuHangMucTrenCao;