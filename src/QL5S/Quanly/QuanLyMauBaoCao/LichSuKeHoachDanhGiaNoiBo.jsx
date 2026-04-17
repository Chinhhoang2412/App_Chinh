import React, { useState, useEffect } from 'react';

// ==========================================================
// 💡 COMPONENT TẢI ẢNH BẢO MẬT (ĐÃ THÊM TÍNH NĂNG ZOOM ẢNH TO)
// ==========================================================
const SecureImage = ({ path, apiToken }) => {
  const [imgSrc, setImgSrc] = useState(null);
  const [isError, setIsError] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false); // State quản lý việc phóng to ảnh
  
  useEffect(() => {
    if (!path) return;
    const fetchImg = async () => {
      try {
        const fileBaseUrl = "https://apps.htmp.vn:445"; 
        const fullUrl = path.startsWith('http') ? path : `${fileBaseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
        
        const res = await fetch(fullUrl, {
          headers: { 'Authorization': `token ${apiToken}` }
        });
        
        if (res.ok) {
          const blob = await res.blob();
          setImgSrc(URL.createObjectURL(blob));
        } else {
          setIsError(true);
        }
      } catch (e) {
        setIsError(true);
      }
    };
    fetchImg();

    return () => {
        if (imgSrc) URL.revokeObjectURL(imgSrc);
    };
  }, [path, apiToken]);

  if (isError) return <div className="w-full h-full flex items-center justify-center text-[10px] text-red-400 bg-red-50">Lỗi ảnh</div>;
  if (!imgSrc) return <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400 animate-pulse bg-gray-50">Đang tải...</div>;
  
  return (
    <>
      {/* Ảnh thu nhỏ hiển thị trong form */}
      <img 
        src={imgSrc} 
        alt="Vi phạm" 
        className="w-full h-full object-cover cursor-pointer hover:opacity-80 transition-opacity" 
        onClick={() => setIsZoomed(true)} // Click để mở ảnh to
        title="Bấm để phóng to"
      />

      {/* Giao diện xem ảnh phóng to (Modal overlay) */}
      {isZoomed && (
        <div 
          className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 cursor-zoom-out animate-in fade-in duration-200"
          onClick={() => setIsZoomed(false)} // Click nền đen để đóng
        >
          <div className="relative max-w-5xl w-full h-full flex items-center justify-center">
            {/* Nút đóng ảnh to */}
            <button 
              onClick={() => setIsZoomed(false)}
              className="absolute top-2 right-2 md:-top-4 md:-right-4 text-white/70 hover:text-white bg-black/50 hover:bg-red-500 rounded-full p-2 transition-all"
            >
              <svg className="w-6 h-6 md:w-8 md:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            
            {/* Ảnh to */}
            <img 
              src={imgSrc} 
              alt="Phóng to" 
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl cursor-default"
              onClick={(e) => e.stopPropagation()} // Chặn sự kiện click trên ảnh để không bị đóng modal
            />
          </div>
        </div>
      )}
    </>
  );
};

// ==========================================================
// 💡 COMPONENT CHÍNH HIỂN THỊ LỊCH SỬ / CHI TIẾT NG
// ==========================================================
export default function LichSuKeHoachDanhGiaNoiBo({ ngRecords, token, thang, onSaveRecord, isSaving }) {
  const [records, setRecords] = useState([]);
  
  // State lưu index của dòng đang được mở trong Modal (null = đóng Modal)
  const [selectedIndex, setSelectedIndex] = useState(null);

  // 1. LẤY MÃ NV TỪ LOCAL STORAGE CỦA LEADER ĐANG ĐĂNG NHẬP
  const storedEmp = localStorage.getItem('employee');
  const currentUserMaNv = storedEmp ? JSON.parse(storedEmp).ma_nv : '';

  useEffect(() => {
    setRecords(ngRecords || []);
  }, [ngRecords]);

  const handleChange = (idx, field, value) => {
    const newRecords = [...records];
    newRecords[idx][field] = value;
    setRecords(newRecords);
  };

  // HÀM MỞ MODAL VÀ TỰ ĐỘNG ĐIỀN MÃ LEADER
  const openModal = (idx) => {
    setSelectedIndex(idx);
    const item = records[idx];
    
    // Nếu dòng này Leader được phép sửa, tự động lấy mã NV hiện tại điền vào trường "Bởi (Leader)"
    if (item.trang_thai === 'Chờ leader phản hồi') {
      handleChange(idx, 'ma_ld', currentUserMaNv);
    }
  };

  // Hàm render Field động
  const renderField = (item, idx, label, fieldKey, type = "text", options = [], isEditable) => {
    return (
      <div className="flex flex-col w-full">
        <span className="font-bold text-slate-500 text-[10px] uppercase mb-1.5 whitespace-nowrap overflow-hidden text-ellipsis" title={label}>{label}</span>
        {isEditable ? (
          type === "select" ? (
            <select 
              value={item[fieldKey] || ""} 
              onChange={(e) => handleChange(idx, fieldKey, e.target.value)}
              className="w-full border border-blue-300 rounded-xl p-3 text-[13px] font-semibold text-blue-900 outline-none focus:ring-2 focus:ring-blue-100 bg-white shadow-inner transition-all"
            >
              <option value="" disabled>Chọn</option>
              {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          ) : type === "textarea" ? (
            <textarea 
              value={item[fieldKey] || ""} 
              onChange={(e) => handleChange(idx, fieldKey, e.target.value)}
              rows={3}
              className="w-full border border-blue-300 rounded-xl p-3 text-[13px] font-semibold text-blue-900 outline-none focus:ring-2 focus:ring-blue-100 bg-white shadow-inner resize-none leading-normal"
              placeholder="Nhập nội dung..."
            />
          ) : (
            <input 
              type={type} 
              value={item[fieldKey] || ""} 
              onChange={(e) => handleChange(idx, fieldKey, e.target.value)}
              className="w-full border border-blue-300 rounded-xl p-3 text-[13px] font-semibold text-blue-900 outline-none focus:ring-2 focus:ring-blue-100 bg-white shadow-inner transition-all"
              placeholder="..."
            />
          )
        ) : (
          <div className="w-full font-semibold text-slate-800 text-[13px] bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 min-h-[40px] flex items-center break-words leading-relaxed">
            <span className="line-clamp-2" title={item[fieldKey] || "---"}>{item[fieldKey] || "---"}</span>
          </div>
        )}
      </div>
    );
  };

  // --- RENDER MODAL POPUP ---
  const renderModal = () => {
    if (selectedIndex === null) return null;
    const item = records[selectedIndex];
    // CHỈ CHO PHÉP SỬA KHI TRẠNG THÁI LÀ: Chờ leader phản hồi
    const canEdit = item.trang_thai === 'Chờ leader phản hồi';

    return (
      <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
        <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-200">
          
          {/* HEADER MODAL */}
          <div className="bg-slate-800 border-b border-slate-700 p-5 flex justify-between items-center shrink-0">
            <div className="flex flex-col">
              <h3 className="text-white font-black text-sm uppercase">Cập nhật Biện pháp khắc phục</h3>
              <p className="text-slate-400 text-[10px] mt-0.5">{item.ten_nv1 || item.ten_nv} ({item.ma_nv1 || item.ma_nv})</p>
            </div>
            <button 
              onClick={() => setSelectedIndex(null)} 
              className="text-slate-400 hover:text-white bg-slate-700/50 hover:bg-red-500 p-3 rounded-2xl transition-colors active:scale-90"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          {/* BODY MODAL */}
          <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-5">
            
            {/* HÀNG 1: 1, 2, 3 (Không cho sửa) */}
            <div className="grid grid-cols-3 gap-6">
              {renderField(item, selectedIndex, "1. Ngày", "ngay", "date", [], false)}
              {renderField(item, selectedIndex, "2. Mã NV", "ma_nv1", "text", [], false)}
              {renderField(item, selectedIndex, "3. Tên NV", "ten_nv1", "text", [], false)}
            </div>

            {/* HÀNG 2: 4, 5, 6 (Không cho sửa) */}
            <div className="grid grid-cols-3 gap-6">
              {renderField(item, selectedIndex, "4. Vị trí", "vi_tri", "text", [], false)}
              {renderField(item, selectedIndex, "5. Đánh giá", "danh_gia_tinh_trang", "select", ["OK", "NG"], false)}
              {renderField(item, selectedIndex, "6. Vấn đề", "van_de", "textarea", [], false)}
            </div>

            {/* HÀNG 3: 7 ẢNH VI PHẠM (Không cho sửa) */}
            <div className="flex flex-col w-full">
              <span className="font-bold text-slate-500 text-[10px] uppercase mb-1.5">7. Ảnh vi phạm</span>
              <div className="w-full h-48 bg-slate-100 rounded-2xl border border-slate-200 overflow-hidden shadow-inner relative">
                {item.anh ? (
                  <SecureImage path={item.anh} apiToken={token} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400 italic">Không có ảnh</div>
                )}
              </div>
            </div>

            {/* HÀNG 4: 8, 9, 10 (Chỉ sửa khi canEdit = true) */}
            <div className={`p-4 rounded-2xl border ${canEdit ? 'bg-blue-50/50 border-blue-200 shadow-inner ring-1 ring-blue-100' : 'bg-slate-50/50 border-slate-200'} transition-colors`}>
              <div className="grid grid-cols-3 gap-6">
                {renderField(item, selectedIndex, "8. Biện pháp", "bien_phap", "textarea", [], canEdit)}
                {renderField(item, selectedIndex, "9. Bởi (Leader)", "ma_ld", "text", [], canEdit)}
                {renderField(item, selectedIndex, "10. Hạn", "han_dinh", "date", [], canEdit)}
              </div>
            </div>

          </div>

          {/* FOOTER MODAL: NÚT HỦY & LƯU */}
          <div className="p-5 border-t border-slate-100 bg-slate-50 flex gap-3 shrink-0 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
            <button 
              onClick={() => setSelectedIndex(null)}
              className="flex-1 bg-white border border-slate-300 text-slate-700 font-bold py-4 rounded-xl hover:bg-slate-100 active:scale-95 transition-all"
            >
              HỦY BỎ
            </button>
            
            {canEdit && onSaveRecord && (
              <button 
                disabled={isSaving}
                onClick={async () => {
                  // 2. ĐỔI TRẠNG THÁI THÀNH "Chờ nhân viên đánh giá" KHI BẤM LƯU
                  const updatedItem = {
                    ...item,
                    trang_thai: 'Chờ nhân viên đánh giá'
                  };
                  
                  const success = await onSaveRecord(updatedItem);
                  
                  if (success) {
                    // Cập nhật lại UI local cho chuẩn
                    handleChange(selectedIndex, 'trang_thai', 'Chờ nhân viên đánh giá');
                    setSelectedIndex(null); 
                  }
                }}
                className="flex-[2] bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-black text-[15px] py-4 rounded-xl shadow-md shadow-blue-200 disabled:bg-slate-400 transition-all flex items-center justify-center gap-3"
              >
                {isSaving ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" /></svg>
                    LƯU VÀ GỬI CHO NHÂN VIÊN ĐÁNH GIÁ
                  </>
                )}
              </button>
            )}
          </div>

        </div>
      </div>
    );
  };

  // --- RENDER DANH SÁCH CHÍNH (THẺ RÚT GỌN BÊN NGOÀI) ---
  return (
    <div className="flex-1 overflow-y-auto">
      
      {/* Gọi render Modal */}
      {renderModal()}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {records.length === 0 ? (
          <div className="col-span-full p-10 text-center text-slate-400 font-bold text-sm">
            Không có vi phạm (NG) nào trong tháng {thang}.
          </div>
        ) : (
          records.map((item, idx) => {
            const canEdit = item.trang_thai === 'Chờ leader phản hồi';

            return (
              <button 
                key={idx}
                // Sử dụng openModal để gọi chức năng lấy Mã NV tự động
                onClick={() => openModal(idx)}
                className={`w-full bg-white rounded-xl shadow-sm border p-6 flex justify-between items-center text-left transition-all duration-200 active:scale-[0.98] ${
                  canEdit ? 'border-blue-300 hover:border-blue-400 hover:shadow-md' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="text-[10px] font-extrabold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      {item.ngay || '---'}
                    </span>
                    <span className={`text-[8.5px] font-black px-2 py-0.5 rounded uppercase border shadow-sm ${
                      item.trang_thai === "Chờ nhân viên đánh giá" ? 'bg-red-50 text-red-600 border-red-200' 
                      : item.trang_thai === "Chờ leader phản hồi" ? 'bg-yellow-50 text-yellow-700 border-yellow-300'
                      : item.trang_thai === "Đã hoàn thiện" ? 'bg-green-50 text-green-700 border-green-200'
                      : 'bg-slate-50 text-slate-500 border-slate-200'
                    }`}>
                      {item.trang_thai || 'N/A'}
                    </span>
                  </div>
                  <p className="text-[16px] font-extrabold text-slate-800">
                    {item.ten_nv1 || item.ten_nv} <span className="text-slate-400 font-bold text-[14px]">({item.ma_nv1 || item.ma_nv})</span>
                  </p>
                </div>

                <div className="p-2.5 rounded-full bg-slate-50 border border-slate-100 text-slate-400 shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}