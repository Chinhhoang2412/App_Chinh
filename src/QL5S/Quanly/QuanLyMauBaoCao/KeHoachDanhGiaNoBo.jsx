import React, { useState, useEffect } from 'react';

// --- CẤU HÌNH API ---
const API_URL = "https://apps.htmp.vn:444/api/resource/CS Ke hoach danh gia noi bo";
const EMP_API_URL = "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.5s1.get_employee_list";
const UPLOAD_TEMP_URL = "https://apps.htmp.vn:445/api/upload-temp-kaizen";
const COMMIT_IMAGE_URL = "https://apps.htmp.vn:445/api/commit-kaizen-image";
const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

// ==========================================================
// 💡 COMPONENT TẢI ẢNH BẢO MẬT (CỔNG 445)
// ==========================================================
const SecureImage = ({ path, apiToken }) => {
  const [imgSrc, setImgSrc] = useState(null);
  const [isError, setIsError] = useState(false);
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
  
  return <img src={imgSrc} alt="Vi phạm" className="w-full h-full object-cover" />;
};

export default function KeHoachDanhGiaNoiBo() {
  // --- STATES CHUNG ---
  const [serverData, setServerData] = useState([]);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isFetchingEmp, setIsFetchingEmp] = useState(false);
  const [selectedRecordName, setSelectedRecordName] = useState(null);

  // --- PHÂN QUYỀN CHẾ ĐỘ ---
  const [isPlanningMode, setIsPlanningMode] = useState(false);
  const [viewMode, setViewMode] = useState('matrix'); // 'matrix' hoặc 'details'

  // --- STATE MODAL ĐÁNH GIÁ ---
  const [evalModal, setEvalModal] = useState({
    isOpen: false, rowIndex: null, day: null, danh_gia_tinh_trang: '', vi_tri: '', van_de: '', anh: null, file: null
  });

  // State mới cho Vị trí / Hạng mục
  const [viTriOptions, setViTriOptions] = useState([]);
  const [isLoadingViTri, setIsLoadingViTri] = useState(false);

  const [formData, setFormData] = useState({
    bo_phan: '', 
    thang: new Date().getMonth() + 1,
    bang_kh: [] 
  });

  const year = new Date().getFullYear();
  const getDaysInMonth = (month) => new Date(year, month, 0).getDate();
  const daysCount = getDaysInMonth(formData.thang);
  const dayArray = Array.from({ length: daysCount }, (_, i) => i + 1);

  const isWeekend = (day) => {
    const d = new Date(year, formData.thang - 1, day);
    const dayOfWeek = d.getDay();
    return { isSat: dayOfWeek === 6, isSun: dayOfWeek === 0, isAny: dayOfWeek === 0 || dayOfWeek === 6 };
  };

  // Lọc ra danh sách các bản ghi bị đánh giá NG để hiển thị ở chế độ Chi tiết
  const ngRecords = [];
  formData.bang_kh.forEach(emp => {
    Object.keys(emp.plannedDays).forEach(dayStr => {
      const data = emp.plannedDays[dayStr];
      if (data.danh_gia_tinh_trang === 'NG') {
        ngRecords.push({
          ma_nv: emp.ma_nv,
          ten_nv: emp.ho_va_ten,
          ngay: dayStr,
          vi_tri: data.vi_tri,
          van_de: data.van_de,
          anh: data.anh
        });
      }
    });
  });

  // --- FETCH DANH SÁCH HẠNG MỤC (VỊ TRÍ) THEO MÃ NV ---
  const fetchViTriOptions = async (ma_nv) => {
    setIsLoadingViTri(true);
    setViTriOptions([]); // Reset option cũ
    
    try {
      const filters = encodeURIComponent(JSON.stringify([["ma_nv", "=", ma_nv]]));
      const searchRes = await fetch(`https://apps.htmp.vn:444/api/resource/QL nhan vien va hang muc?filters=${filters}&fields=["name"]`, {
        headers: { 'Authorization': TOKEN }
      });
      const searchData = await searchRes.json();
      
      if (searchData.data && searchData.data.length > 0) {
        const docName = searchData.data[0].name;
        
        const docRes = await fetch(`https://apps.htmp.vn:444/api/resource/QL nhan vien va hang muc/${docName}`, {
          headers: { 'Authorization': TOKEN }
        });
        const docData = await docRes.json();
        
        if (docData.data && docData.data.hang_muc_ql) {
          const options = docData.data.hang_muc_ql.map(item => item.hang_muc).filter(Boolean);
          setViTriOptions(options);
        }
      }
    } catch (err) {
      console.error("Lỗi khi lấy danh sách hạng mục:", err);
    } finally {
      setIsLoadingViTri(false);
    }
  };

  // --- 1. FETCH NHÂN VIÊN ---
  const fetchEmployeesByDept = async (deptName) => {
    if (!deptName) return [];
    setIsFetchingEmp(true);
    try {
      const response = await fetch(EMP_API_URL, { headers: { 'Authorization': TOKEN } });
      const result = await response.json();
      const allDepts = result.message || result;
      const actualKey = Object.keys(allDepts).find(k => k.trim().toUpperCase() === deptName.trim().toUpperCase());
      const employees = allDepts[actualKey] || [];
      const mapped = employees.filter(e => e.ma_nv).map(e => ({
        ma_nv: e.ma_nv,
        ho_va_ten: e.ho_va_ten,
        plannedDays: {} 
      }));
      setFormData(prev => ({ ...prev, bang_kh: mapped }));
      return mapped;
    } catch (err) { console.error(err); return []; }
    finally { setIsFetchingEmp(false); }
  };

  // --- 2. LẤY CHI TIẾT BẢN GHI TỪ SERVER ĐỂ MỞ LÊN BẢNG ---
  const handleSelectHistory = async (name) => {
    setIsLoadingList(true);
    setIsPlanningMode(false); 
    setViewMode('matrix');
    try {
      const response = await fetch(`${API_URL}/${name}`, { headers: { 'Authorization': TOKEN } });
      const result = await response.json();
      const doc = result.data;

      if (doc) {
        setSelectedRecordName(doc.name);
        const baseEmployees = await fetchEmployeesByDept(doc.bo_phan);
        
        const updatedBangKh = baseEmployees.map(emp => {
          const datesForThisEmp = {};
          
          doc.bang_kh.forEach(item => {
            // Sử dụng ma_nv1 và ngay theo thiết kế mới
            if (item.ma_nv1 === emp.ma_nv && item.ngay) {
              const day = parseInt(item.ngay.split('-')[2]);
              datesForThisEmp[day] = {
                danh_gia_tinh_trang: item.danh_gia_tinh_trang || '',
                vi_tri: item.vi_tri || '',
                van_de: item.van_de || '',
                anh: item.anh || ''
              };
            }
          });
          return { ...emp, plannedDays: datesForThisEmp };
        });

        setFormData({ bo_phan: doc.bo_phan, thang: doc.thang, bang_kh: updatedBangKh });
      }
    } catch (err) { alert("Lỗi khi tải chi tiết bản ghi"); }
    finally { setIsLoadingList(false); }
  };

  // --- 3. KHỞI TẠO TẠO MỚI BẢNG TRẮNG ---
  const handleAddNew = (unitOverride = null, monthOverride = null) => {
    setSelectedRecordName(null);
    setIsPlanningMode(true); 
    setViewMode('matrix');

    const stored = localStorage.getItem('employee');
    // Đã sửa: Chỉ lấy bo_phan
    const unit = unitOverride || (stored ? JSON.parse(stored).bo_phan : '');
    const currentMonth = monthOverride || new Date().getMonth() + 1;
    
    setFormData(prev => ({ ...prev, bo_phan: unit, thang: currentMonth, bang_kh: [] }));
    if (unit) {
      fetchEmployeesByDept(unit);
    }
  };

  // --- 4. FETCH DỮ LIỆU CƠ BẢN KHI MỞ TRANG ---
  const fetchRecords = async () => {
    setIsLoadingList(true);
    try {
      const stored = localStorage.getItem('employee');
      // Đã sửa: Chỉ lấy bo_phan
      let currentUnit = stored ? JSON.parse(stored).bo_phan : "";

      const response = await fetch(`${API_URL}?limit_page_length=50&fields=["name","thang","bo_phan"]&order_by=creation desc`, { 
        headers: { 'Authorization': TOKEN } 
      });
      const result = await response.json();
      
      if (result.data) {
        const filteredData = currentUnit ? result.data.filter(item => item.bo_phan === currentUnit) : result.data;
        setServerData(filteredData);

        const currentMonth = new Date().getMonth() + 1;
        const currentMonthRecord = filteredData.find(item => item.thang === currentMonth);

        if (currentMonthRecord) {
          handleSelectHistory(currentMonthRecord.name);
        } else {
          handleAddNew(currentUnit, currentMonth);
        }
      }
    } catch (err) { 
      console.error(err); 
      setIsLoadingList(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  // --- 5. XỬ LÝ KHI CHỌN THÁNG MỚI TỪ DROPDOWN ---
  const handleMonthChange = (newMonth) => {
    setFormData(prev => ({ ...prev, thang: newMonth }));
    const existingRecord = serverData.find(item => item.thang === newMonth);
    if (existingRecord) {
      handleSelectHistory(existingRecord.name);
    } else {
      handleAddNew(formData.bo_phan, newMonth);
    }
  };

  // --- 6. CLICK VÀO Ô NGÀY ---
  const handleCellClick = (rowIndex, day) => {
    const row = formData.bang_kh[rowIndex];
    const isPlanned = !!row.plannedDays[day];

    if (isPlanningMode) {
      const newBangKh = [...formData.bang_kh];
      if (isPlanned) {
        delete newBangKh[rowIndex].plannedDays[day]; 
      } else {
        newBangKh[rowIndex].plannedDays[day] = { danh_gia_tinh_trang: '', vi_tri: '', van_de: '', anh: '' }; 
      }
      setFormData(prev => ({ ...prev, bang_kh: newBangKh }));
    } else {
      if (isPlanned) {
        const cellData = row.plannedDays[day];
        
        setEvalModal({
          isOpen: true,
          rowIndex, day,
          danh_gia_tinh_trang: cellData.danh_gia_tinh_trang || '',
          vi_tri: cellData.vi_tri || '',
          van_de: cellData.van_de || '',
          anh: cellData.anh || '',
          file: null
        });

        // Tự động load danh sách hạng mục của nhân viên này
        fetchViTriOptions(row.ma_nv);
      }
    }
  };

  // --- 7. LƯU ĐÁNH GIÁ (TRONG MODAL) ---
  const handleSubmitEvaluation = async () => {
    if (evalModal.danh_gia_tinh_trang === 'NG') {
      if (!evalModal.vi_tri || !evalModal.vi_tri.trim()) return alert("Vui lòng chọn hoặc nhập Vị trí (Hạng mục) vi phạm!");
      if (!evalModal.van_de.trim()) return alert("Vui lòng nhập vấn đề/lý do cho đánh giá NG!");
    }

    setIsSaving(true);
    let finalImageUrl = evalModal.anh;

    try {
      if (evalModal.danh_gia_tinh_trang === 'NG' && evalModal.file) {
        const fd = new FormData(); 
        fd.append("image", evalModal.file);
        
        const upRes = await fetch(UPLOAD_TEMP_URL, { method: "POST", body: fd });
        if (!upRes.ok) throw new Error("Lỗi tải ảnh nháp lên server");
        const temp = await upRes.json();
        
        const cmRes = await fetch(COMMIT_IMAGE_URL, { 
          method: "POST", headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fileName: temp.fileName }) 
        });
        if (!cmRes.ok) throw new Error("Lỗi commit ảnh trên server");
        const cm = await cmRes.json();
        finalImageUrl = cm.imagePath;
      } else if (evalModal.danh_gia_tinh_trang === 'OK') {
        evalModal.van_de = '';
        evalModal.vi_tri = '';
        finalImageUrl = '';
      }

      const newBangKh = [...formData.bang_kh];
      newBangKh[evalModal.rowIndex].plannedDays[evalModal.day] = {
        danh_gia_tinh_trang: evalModal.danh_gia_tinh_trang,
        vi_tri: evalModal.vi_tri,
        van_de: evalModal.van_de,
        anh: finalImageUrl
      };
      
      setFormData(prev => ({ ...prev, bang_kh: newBangKh }));
      setEvalModal({ isOpen: false, rowIndex: null, day: null, danh_gia_tinh_trang: '', vi_tri: '', van_de: '', anh: '', file: null });
      
      await handleSaveData(newBangKh);

    } catch (err) {
      alert("Lỗi khi lưu đánh giá: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  // --- 8. LƯU CHUNG LÊN DATABASE ---
  const handleSaveData = async (bangKhData = formData.bang_kh) => {
    setIsSaving(true);
    try {
      const finalBangKh = [];
      bangKhData.forEach(row => {
        Object.keys(row.plannedDays).forEach(dayStr => {
          const day = parseInt(dayStr);
          const data = row.plannedDays[day];
          
          finalBangKh.push({
            ma_nv1: row.ma_nv,
            ten_nv1: row.ho_va_ten,
            ngay: `${year}-${String(formData.thang).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
            danh_gia_tinh_trang: data.danh_gia_tinh_trang,
            vi_tri: data.vi_tri || '',
            van_de: data.van_de || '', 
            anh: data.anh || ''
          });
        });
      });

      const payload = { bo_phan: formData.bo_phan, thang: formData.thang, bang_kh: finalBangKh };
      const method = selectedRecordName ? 'PUT' : 'POST';
      const url = selectedRecordName ? `${API_URL}/${selectedRecordName}` : API_URL;

      const response = await fetch(url, {
        method: method,
        headers: { 'Authorization': TOKEN, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        alert(selectedRecordName ? "Đã lưu bản ghi thành công!" : "Tạo mới kế hoạch thành công!");
        
        if (isPlanningMode) {
            fetchRecords(); 
        }
      } else { alert("Lỗi khi gửi dữ liệu."); }
    } catch (error) { console.error(error); }
    finally { setIsSaving(false); }
  };

  return (
    <div className="flex h-screen bg-slate-100 p-2 gap-2 overflow-hidden font-sans text-slate-800">
      
      {/* KHỐI NỘI DUNG CHÍNH (FULL WIDTH) */}
      <div className="flex-1 bg-white rounded-lg shadow-lg border border-slate-200 flex flex-col overflow-hidden relative">
        
        {/* HEADER TOOLBAR */}
        <div className="px-4 py-2 border-b flex items-center justify-between bg-white shrink-0 gap-4 shadow-sm z-10">
          <div className="flex items-center gap-4 flex-1">
            <h2 className="text-sm font-black text-slate-800 uppercase border-l-4 border-blue-600 pl-3 tracking-tighter shrink-0">
              KẾ HOẠCH ĐÁNH GIÁ 5S
            </h2>
            
            <div className="flex items-center gap-2 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Bộ phận:</span>
                <span className="text-[11px] font-black text-blue-600 uppercase tracking-tight italic">{formData.bo_phan || "..."}</span>
            </div>
            
            <div className="flex items-center gap-2">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Kỳ:</span>
                <select 
                    value={formData.thang} 
                    onChange={(e) => handleMonthChange(parseInt(e.target.value))} 
                    className="border border-slate-200 rounded px-2 py-0.5 text-xs font-black bg-white outline-none hover:border-blue-300 cursor-pointer"
                >
                    {[...Array(12)].map((_, i) => <option key={i+1} value={i+1}>Tháng {String(i+1).padStart(2, '0')}</option>)}
                </select>
            </div>
          </div>

          <div className="flex gap-3 items-center">
            
            {/* Nút Xem chi tiết lỗi / Quay lại bảng */}
            {viewMode === 'matrix' ? (
                <button 
                  onClick={() => setViewMode('details')}
                  className="px-4 py-1.5 rounded-md font-black text-[10px] bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition-all flex items-center gap-1"
                >
                  <span className="bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[8px]">{ngRecords.length}</span>
                  XEM CHI TIẾT LỖI (NG)
                </button>
            ) : (
                <button 
                  onClick={() => setViewMode('matrix')}
                  className="px-4 py-1.5 rounded-md font-black text-[10px] bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200 transition-all"
                >
                  QUAY LẠI BẢNG KẾ HOẠCH
                </button>
            )}

            <div className="w-px h-6 bg-slate-200 mx-1"></div>

            {selectedRecordName && viewMode === 'matrix' && (
                <button 
                  onClick={() => setIsPlanningMode(!isPlanningMode)}
                  className={`px-4 py-1.5 rounded-md font-black text-[10px] border transition-all ${
                    isPlanningMode ? 'bg-orange-100 text-orange-700 border-orange-300' : 'bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {isPlanningMode ? 'ĐANG BẬT: SỬA KẾ HOẠCH' : 'SỬA KẾ HOẠCH'}
                </button>
            )}

            {isPlanningMode && viewMode === 'matrix' && (
              <button 
                  onClick={() => handleSaveData()} 
                  disabled={isSaving || isFetchingEmp} 
                  className="bg-blue-600 text-white px-6 py-1.5 rounded-md font-black text-xs hover:bg-blue-700 active:scale-95 disabled:opacity-50 transition-all shadow-md shadow-blue-100"
              >
                  {isSaving ? "ĐANG LƯU..." : selectedRecordName ? "LƯU KẾ HOẠCH" : "TẠO KẾ HOẠCH"}
              </button>
            )}
          </div>
        </div>

        {/* ========================================= */}
        {/* NỘI DUNG CHÍNH (Đổi giữa Bảng Matrix và Detail) */}
        {/* ========================================= */}
        <div className="flex-1 overflow-hidden flex flex-col p-2 bg-slate-50">
          
          {viewMode === 'matrix' ? (
            /* 1. HIỂN THỊ BẢNG MATRIX */
            <div className="flex-1 border border-slate-200 rounded-md overflow-auto bg-white shadow-inner">
              <table className="w-full border-collapse table-fixed min-w-[1200px]">
                <thead className="sticky top-0 z-10 bg-slate-800 text-white shadow-md">
                  <tr className="text-[10px] uppercase font-bold">
                    <th className="p-2 border border-slate-700 w-10 text-center">STT</th>
                    <th className="p-2 border border-slate-700 w-56 text-left bg-slate-800 uppercase tracking-tighter">Thông tin nhân sự</th>
                    {dayArray.map(day => {
                      const weekend = isWeekend(day);
                      return (
                        <th key={day} className={`border border-slate-700 text-center w-8 font-black text-[10px] py-1 ${weekend.isSun ? 'bg-red-900/40' : weekend.isSat ? 'bg-slate-600' : ''}`}>
                          {day}
                          <div className="text-[6px] font-normal opacity-50 -mt-1">{weekend.isSun ? 'CN' : weekend.isSat ? 'T7' : ''}</div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isFetchingEmp || isLoadingList ? (
                    <tr><td colSpan={daysCount + 2} className="p-10 text-center text-slate-400 italic text-[10px] uppercase tracking-widest animate-pulse">Đang tải dữ liệu...</td></tr>
                  ) : formData.bang_kh.map((row, rowIndex) => (
                    <tr key={rowIndex} className="hover:bg-blue-50/30 transition-colors group">
                      <td className="p-2 border-r border-slate-100 text-center text-[10px] font-bold text-slate-300">{rowIndex + 1}</td>
                      <td className="p-1.5 border-r border-slate-100 sticky left-0 bg-white group-hover:bg-blue-50/30 z-[1] shadow-[4px_0_8px_rgba(0,0,0,0.02)]">
                        <div className="flex flex-col leading-none">
                          <span className="text-[11px] font-black text-slate-900 uppercase tracking-tighter truncate">{row.ho_va_ten}</span>
                          <span className="text-[9px] font-bold text-slate-400 italic mt-1 leading-none">{row.ma_nv}</span>
                        </div>
                      </td>
                      {dayArray.map(day => {
                        const cellData = row.plannedDays[day];
                        const isPlanned = !!cellData;
                        const weekend = isWeekend(day);
                        
                        let cellClass = weekend.isAny ? 'bg-slate-100/70' : 'bg-white';
                        let cellContent = '';

                        if (isPlanned) {
                          if (cellData.danh_gia_tinh_trang === 'OK') {
                            cellClass = 'bg-green-500 text-white font-black shadow-inner';
                            cellContent = 'OK';
                          } else if (cellData.danh_gia_tinh_trang === 'NG') {
                            cellClass = 'bg-red-500 text-white font-black shadow-inner';
                            cellContent = 'NG';
                          } else {
                            cellClass = 'bg-slate-300 text-white font-bold shadow-inner';
                            cellContent = 'X';
                          }
                        }
                        
                        if (isPlanningMode) {
                           cellClass += " hover:opacity-70 cursor-pointer border border-dashed border-slate-300";
                        } else if (isPlanned) {
                           cellClass += " cursor-pointer hover:ring-2 hover:ring-blue-400 hover:z-10 relative";
                        }

                        return (
                          <td 
                            key={day} 
                            onClick={() => handleCellClick(rowIndex, day)}
                            className={`border-r border-slate-100 text-center select-none text-[10px] transition-all h-9 ${cellClass}`}
                          >
                            {cellContent}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          ) : (
            
            /* 2. HIỂN THỊ DANH SÁCH CHI TIẾT NG */
            <div className="flex-1 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {ngRecords.length === 0 ? (
                  <div className="col-span-full p-10 text-center text-slate-400 font-bold text-sm">
                    Không có vi phạm (NG) nào trong tháng này.
                  </div>
                ) : (
                  ngRecords.map((item, idx) => (
                    <div key={idx} className="bg-white rounded-xl shadow-sm border border-red-200 overflow-hidden flex flex-col transition-all hover:shadow-md">
                      <div className="bg-red-50 border-b border-red-100 p-2 px-3 flex justify-between items-center">
                        <span className="font-black text-xs text-red-700">{item.ten_nv}</span>
                        <span className="bg-red-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
                          NGÀY {item.ngay.split('-')[2]} {/* Hiển thị ngày */}
                        </span>
                      </div>
                      <div className="p-3 flex gap-3 flex-1">
                        <div className="w-20 h-20 bg-slate-100 rounded border border-slate-200 overflow-hidden shrink-0 shadow-inner">
                          {item.anh ? (
                             <SecureImage path={item.anh} apiToken={TOKEN} />
                          ) : (
                             <div className="w-full h-full flex items-center justify-center text-[9px] text-slate-400 italic">No image</div>
                          )}
                        </div>
                        <div className="flex-1 flex flex-col">
                          <span className="text-[10px] font-bold text-slate-500 uppercase">Vị trí: <span className="text-red-600 normal-case">{item.vi_tri || "Chưa xác định"}</span></span>
                          <span className="text-[10px] font-bold text-slate-500 uppercase mt-1">Mô tả vấn đề:</span>
                          <div className="mt-1 text-xs text-slate-800 italic bg-slate-50 p-2 rounded border border-slate-100 flex-1">
                            {item.van_de || <span className="text-slate-400">Không có mô tả...</span>}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          )}

        </div>
      </div>

      {/* ========================================= */}
      {/* 💡 MODAL ĐÁNH GIÁ (Chỉ hiện khi Click ô Xám ở Mode thường) */}
      {/* ========================================= */}
      {evalModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm flex flex-col overflow-hidden animate-fade-in">
            <div className="bg-blue-600 text-white px-4 py-3 flex justify-between items-center">
              <h3 className="font-bold text-sm">Đánh giá 5S (Ngày {evalModal.day}/{formData.thang})</h3>
              <button onClick={() => setEvalModal(prev => ({...prev, isOpen: false}))} className="text-white/70 hover:text-white">&times;</button>
            </div>
            
            <div className="p-4 space-y-4">
              <div className="bg-blue-50 border border-blue-100 p-2 rounded-lg text-xs">
                 <span className="font-bold text-blue-800">Nhân viên: </span> 
                 {formData.bang_kh[evalModal.rowIndex]?.ho_va_ten} ({formData.bang_kh[evalModal.rowIndex]?.ma_nv})
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Kết quả đánh giá:</label>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setEvalModal(prev => ({...prev, danh_gia_tinh_trang: 'OK'}))}
                    className={`flex-1 py-2 rounded font-black text-xs transition-all ${evalModal.danh_gia_tinh_trang === 'OK' ? 'bg-green-600 text-white shadow' : 'bg-slate-100 text-slate-400'}`}
                  >
                    OK
                  </button>
                  <button 
                    onClick={() => setEvalModal(prev => ({...prev, danh_gia_tinh_trang: 'NG'}))}
                    className={`flex-1 py-2 rounded font-black text-xs transition-all ${evalModal.danh_gia_tinh_trang === 'NG' ? 'bg-red-500 text-white shadow' : 'bg-slate-100 text-slate-400'}`}
                  >
                    NG
                  </button>
                </div>
              </div>

              {evalModal.danh_gia_tinh_trang === 'NG' && (
                <div className="space-y-3 animate-fade-in">
                  
                  {/* TRƯỜNG VỊ TRÍ (DROPDOWN DYNAMIC) */}
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Vị trí (Hạng mục) <span className="text-red-500">*</span></label>
                    
                    {isLoadingViTri ? (
                      <div className="w-full border border-slate-200 bg-slate-50 rounded p-2 text-[10px] text-slate-500 italic animate-pulse">
                        Đang tải danh sách hạng mục của nhân viên...
                      </div>
                    ) : viTriOptions.length > 0 ? (
                      <select 
                        value={evalModal.vi_tri}
                        onChange={e => setEvalModal(prev => ({...prev, vi_tri: e.target.value}))}
                        className="w-full border border-red-200 bg-red-50 rounded p-2 text-xs outline-none focus:border-red-400 font-medium"
                      >
                        <option value="">-- Chọn hạng mục vi phạm --</option>
                        {viTriOptions.map((opt, idx) => (
                          <option key={idx} value={opt}>{opt}</option>
                        ))}
                      </select>
                    ) : (
                      <input 
                        type="text"
                        value={evalModal.vi_tri}
                        onChange={e => setEvalModal(prev => ({...prev, vi_tri: e.target.value}))}
                        className="w-full border border-red-200 bg-red-50 rounded p-2 text-xs outline-none focus:border-red-400"
                        placeholder="Chưa có danh sách hạng mục tự động, nhập tay..."
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Vấn đề / Lý do <span className="text-red-500">*</span></label>
                    <textarea 
                      value={evalModal.van_de}
                      onChange={e => setEvalModal(prev => ({...prev, van_de: e.target.value}))}
                      className="w-full border border-red-200 bg-red-50 rounded p-2 text-xs outline-none focus:border-red-400"
                      rows={2} placeholder="Mô tả lỗi vi phạm..."
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Đính kèm ảnh chứng minh</label>
                    <input 
                      type="file" accept="image/*" capture="environment" 
                      onChange={e => setEvalModal(prev => ({...prev, file: e.target.files[0]}))}
                      className="w-full text-[10px] file:mr-2 file:py-1 file:px-3 file:rounded file:border-0 file:text-[10px] file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                    {evalModal.anh && !evalModal.file && (
                      <p className="text-[9px] text-green-600 mt-1 italic">Đã có ảnh cũ trên hệ thống</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="p-3 border-t bg-slate-50 flex gap-2">
              <button onClick={() => setEvalModal(prev => ({...prev, isOpen: false}))} className="flex-1 py-2 bg-slate-200 text-slate-600 rounded text-xs font-bold hover:bg-slate-300">HỦY</button>
              <button onClick={handleSubmitEvaluation} disabled={isSaving} className="flex-[2] py-2 bg-blue-600 text-white rounded text-xs font-bold hover:bg-blue-700 shadow flex justify-center items-center">
                {isSaving ? "ĐANG LƯU..." : "LƯU KẾT QUẢ"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}