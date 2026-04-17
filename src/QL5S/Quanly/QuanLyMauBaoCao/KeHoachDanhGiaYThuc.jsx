import React, { useState, useEffect } from 'react';
import LichSuKeHoachDanhGiaYThuc from './LichSuKeHoachDanhGiaYThuc';

// --- CẤU HÌNH API CHUẨN CHO Ý THỨC ---
const API_URL = "https://apps.htmp.vn:444/api/resource/CS Ke hoach danh gia y thuc";
const EMP_API_URL = "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.5s1.get_employee_list";
const UPLOAD_TEMP_URL = "https://apps.htmp.vn:445/api/upload-temp-kaizen";
const COMMIT_IMAGE_URL = "https://apps.htmp.vn:445/api/commit-kaizen-image";
const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

// --- COMPONENT HIỂN THỊ ẢNH ---
const SecureImage = ({ path, apiToken }) => {
  const [imgSrc, setImgSrc] = useState(null);
  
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
        }
      } catch (e) { console.error("Lỗi tải ảnh", e); }
    };
    fetchImg();
    return () => { if (imgSrc) URL.revokeObjectURL(imgSrc); };
  }, [path, apiToken]);

  if (!path) return <div className="text-[10px] text-gray-400 italic bg-gray-50 p-4 rounded-xl border border-dashed text-center">Không có ảnh</div>;
  return imgSrc ? <img src={imgSrc} className="w-full h-48 object-cover rounded-2xl border shadow-sm" alt="Vi phạm" /> : <div className="animate-pulse bg-indigo-50 h-48 rounded-2xl"></div>;
};

export default function KeHoachDanhGiaYThuc() {
  const [serverData, setServerData] = useState([]);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isFetchingEmp, setIsFetchingEmp] = useState(false);
  const [selectedRecordName, setSelectedRecordName] = useState(null);

  const [isPlanningMode, setIsPlanningMode] = useState(false);
  const [viewMode, setViewMode] = useState('matrix'); 

  const [evalModal, setEvalModal] = useState({
    isOpen: false, rowIndex: null, day: null, danh_gia_tinh_trang: '', vi_tri: '', van_de: '', anh: null, file: null,
    bien_phap: '', ma_ld: '', han_dinh: ''
  });

  const [viTriOptions, setViTriOptions] = useState([]);
  const [isLoadingViTri, setIsLoadingViTri] = useState(false);

  // CHUẨN HÓA LOGIC LẤY BỘ PHẬN
  const getBoPhan = () => {
    const emp = localStorage.getItem('employee');
    return emp ? JSON.parse(emp).bo_phan : "";
  };

  const [formData, setFormData] = useState({
    bo_phan: getBoPhan(), 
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
          anh: data.anh,
          bien_phap: data.bien_phap,
          ma_ld: data.ma_ld,
          han_dinh: data.han_dinh,
          trang_thai: data.trang_thai,
          thuc_te: data.thuc_te,
          danh_gia: data.danh_gia,
          ly_do_ng2: data.ly_do_ng2
        });
      }
    });
  });

  const fetchViTriOptions = async (ma_nv) => {
    setIsLoadingViTri(true);
    setViTriOptions([]); 
    try {
      const filters = encodeURIComponent(JSON.stringify([["ma_nv", "=", ma_nv]]));
      const searchRes = await fetch(`https://apps.htmp.vn:444/api/resource/QL nhan vien va hang muc?filters=${filters}&fields=["name"]`, {
        headers: { 'Authorization': TOKEN }
      });
      const searchData = await searchRes.json();
      if (searchData.data?.[0]) {
        const docRes = await fetch(`https://apps.htmp.vn:444/api/resource/QL nhan vien va hang muc/${searchData.data[0].name}`, {
          headers: { 'Authorization': TOKEN }
        });
        const docData = await docRes.json();
        if (docData.data?.hang_muc_ql) {
          setViTriOptions(docData.data.hang_muc_ql.map(item => item.hang_muc).filter(Boolean));
        }
      }
    } catch (err) { console.error(err); } finally { setIsLoadingViTri(false); }
  };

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
        ma_nv: e.ma_nv, ho_va_ten: e.ho_va_ten, plannedDays: {} 
      }));
      setFormData(prev => ({ ...prev, bang_kh: mapped }));
      return mapped;
    } catch (err) { console.error(err); return []; }
    finally { setIsFetchingEmp(false); }
  };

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
            if (item.ma_nv1 === emp.ma_nv && item.ngay) {
              const day = parseInt(item.ngay.split('-')[2]);
              datesForThisEmp[day] = { ...item };
            }
          });
          return { ...emp, plannedDays: datesForThisEmp };
        });
        setFormData({ bo_phan: doc.bo_phan, thang: doc.thang, bang_kh: updatedBangKh });
      }
    } catch (err) { alert("Lỗi tải chi tiết"); }
    finally { setIsLoadingList(false); }
  };

  const fetchRecords = async () => {
    setIsLoadingList(true);
    try {
      const currentUnit = getBoPhan();
      // Lọc theo bộ phận ngay từ API
      const filters = JSON.stringify([["bo_phan", "=", currentUnit]]);
      const response = await fetch(`${API_URL}?filters=${filters}&limit_page_length=none&fields=["name","thang","bo_phan"]&order_by=creation desc`, { 
        headers: { 'Authorization': TOKEN } 
      });
      const result = await response.json();
      if (result.data) {
        setServerData(result.data);
        const currentMonth = new Date().getMonth() + 1;
        const currentMonthRecord = result.data.find(item => item.thang === currentMonth);
        if (currentMonthRecord) handleSelectHistory(currentMonthRecord.name); 
        else handleAddNew(currentUnit, currentMonth);
      }
    } catch (err) { console.error(err); } finally { setIsLoadingList(false); }
  };

  useEffect(() => { fetchRecords(); }, []);

  const handleAddNew = (unitOverride = null, monthOverride = null) => {
    setSelectedRecordName(null);
    setIsPlanningMode(true); 
    setViewMode('matrix');
    const unit = unitOverride || getBoPhan();
    const currentMonth = monthOverride || new Date().getMonth() + 1;
    setFormData(prev => ({ ...prev, bo_phan: unit, thang: currentMonth, bang_kh: [] }));
    if (unit) fetchEmployeesByDept(unit);
  };

  const handleMonthChange = (newMonth) => {
    setFormData(prev => ({ ...prev, thang: newMonth }));
    const existingRecord = serverData.find(item => item.thang === newMonth);
    if (existingRecord) handleSelectHistory(existingRecord.name); 
    else handleAddNew(getBoPhan(), newMonth);
  };

  const handleCellClick = (rowIndex, day) => {
    const row = formData.bang_kh[rowIndex];
    const isPlanned = !!row.plannedDays[day];
    if (isPlanningMode) {
      const newBangKh = [...formData.bang_kh];
      if (isPlanned) delete newBangKh[rowIndex].plannedDays[day]; 
      else newBangKh[rowIndex].plannedDays[day] = { danh_gia_tinh_trang: '', vi_tri: '', van_de: '', anh: '', bien_phap: '', ma_ld: '', han_dinh: '', trang_thai: '', thuc_te: '', danh_gia: '', ly_do_ng2: '' };
      setFormData(prev => ({ ...prev, bang_kh: newBangKh }));
    } else if (isPlanned) {
      const cellData = row.plannedDays[day];
      const stored = localStorage.getItem('employee');
      const currentUserMaNv = stored ? JSON.parse(stored).ma_nv : '';
      setEvalModal({
        isOpen: true, rowIndex, day,
        danh_gia_tinh_trang: cellData.danh_gia_tinh_trang || '',
        vi_tri: cellData.vi_tri || '', van_de: cellData.van_de || '', anh: cellData.anh || '', bien_phap: cellData.bien_phap || '',
        ma_ld: cellData.ma_ld || currentUserMaNv, han_dinh: cellData.han_dinh || '', file: null
      });
      fetchViTriOptions(row.ma_nv);
    }
  };

  const handleSaveData = async (bangKhData = formData.bang_kh) => {
    setIsSaving(true);
    try {
      const finalBangKh = [];
      bangKhData.forEach(row => {
        Object.keys(row.plannedDays).forEach(dayStr => {
          const day = parseInt(dayStr);
          const data = row.plannedDays[day];
          finalBangKh.push({
            ma_nv1: row.ma_nv, ten_nv1: row.ho_va_ten,
            ngay: `${year}-${String(formData.thang).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
            ...data
          });
        });
      });
      const payload = { bo_phan: formData.bo_phan, thang: formData.thang, bang_kh: finalBangKh };
      const url = selectedRecordName ? `${API_URL}/${selectedRecordName}` : API_URL;
      const res = await fetch(url, {
        method: selectedRecordName ? 'PUT' : 'POST',
        headers: { 'Authorization': TOKEN, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        alert("Thao tác thành công!");
        if (isPlanningMode) fetchRecords();
        return true;
      } else { alert("Lỗi khi gửi dữ liệu."); return false; }
    } catch (error) { console.error(error); return false; }
    finally { setIsSaving(false); }
  };

  const handleSubmitEvaluation = async () => {
    if (evalModal.danh_gia_tinh_trang === 'NG' && (!evalModal.vi_tri?.trim() || !evalModal.van_de?.trim())) 
      return alert("Vui lòng nhập đầy đủ Vị trí và Vấn đề!");
    
    setIsSaving(true);
    let finalImageUrl = evalModal.anh;
    try {
      if (evalModal.danh_gia_tinh_trang === 'NG' && evalModal.file) {
        const fd = new FormData(); fd.append("image", evalModal.file);
        const upRes = await fetch(UPLOAD_TEMP_URL, { method: "POST", body: fd });
        const temp = await upRes.json();
        const cmRes = await fetch(COMMIT_IMAGE_URL, { method: "POST", headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fileName: temp.fileName }) });
        const cm = await cmRes.json();
        finalImageUrl = cm.imagePath;
      }
      
      const newBangKh = [...formData.bang_kh];
      newBangKh[evalModal.rowIndex].plannedDays[evalModal.day] = {
        ...newBangKh[evalModal.rowIndex].plannedDays[evalModal.day],
        danh_gia_tinh_trang: evalModal.danh_gia_tinh_trang,
        vi_tri: evalModal.vi_tri, van_de: evalModal.van_de, anh: finalImageUrl,
        bien_phap: evalModal.bien_phap, ma_ld: evalModal.ma_ld, han_dinh: evalModal.han_dinh,
        trang_thai: evalModal.danh_gia_tinh_trang === 'NG' ? 'Chờ nhân viên đánh giá' : 'Đã hoàn thiện'
      };
      setFormData(prev => ({ ...prev, bang_kh: newBangKh }));
      setEvalModal({ isOpen: false, rowIndex: null, day: null, danh_gia_tinh_trang: '', vi_tri: '', van_de: '', anh: '', file: null, bien_phap: '', ma_ld: '', han_dinh: '' });
      await handleSaveData(newBangKh);
    } catch (err) { alert("Lỗi: " + err.message); } 
    finally { setIsSaving(false); }
  };

  const handleSaveFromChild = async (updatedItem) => {
    const newBangKh = [...formData.bang_kh];
    const empIndex = newBangKh.findIndex(e => e.ma_nv === updatedItem.ma_nv);
    if (empIndex > -1) {
      const dayInt = parseInt(updatedItem.ngay.split('-')[2] || updatedItem.ngay);
      if (newBangKh[empIndex].plannedDays[dayInt]) {
        newBangKh[empIndex].plannedDays[dayInt] = { ...newBangKh[empIndex].plannedDays[dayInt], ...updatedItem };
      }
    }
    const success = await handleSaveData(newBangKh);
    if (success) setFormData(prev => ({ ...prev, bang_kh: newBangKh }));
    return success;
  };

  return (
    <div className="flex h-screen bg-slate-100 p-2 gap-2 overflow-hidden font-sans text-slate-800">
      <div className="flex-1 bg-white rounded-lg shadow-lg border border-slate-200 flex flex-col overflow-hidden relative">
        <div className="px-4 py-2 border-b flex items-center justify-between bg-white shrink-0 gap-4 shadow-sm z-10">
          <div className="flex items-center gap-4 flex-1">
            <h2 className="text-sm font-black text-indigo-700 uppercase border-l-4 border-indigo-600 pl-3 tracking-tighter shrink-0">
              KẾ HOẠCH ĐÁNH GIÁ Ý THỨC
            </h2>
            <div className="flex items-center gap-2 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Bộ phận:</span>
                <span className="text-[11px] font-black text-indigo-600 uppercase tracking-tight italic">{formData.bo_phan}</span>
            </div>
            <div className="flex items-center gap-2">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Kỳ:</span>
                <select value={formData.thang} onChange={(e) => handleMonthChange(parseInt(e.target.value))} className="border border-slate-200 rounded px-2 py-0.5 text-xs font-black bg-white outline-none hover:border-indigo-300">
                    {[...Array(12)].map((_, i) => <option key={i+1} value={i+1}>Tháng {String(i+1).padStart(2, '0')}</option>)}
                </select>
            </div>
          </div>
          <div className="flex gap-3">
            {viewMode === 'matrix' ? (
              <button onClick={() => setViewMode('details')} className="px-4 py-1.5 rounded-md font-black text-[10px] bg-red-50 text-red-600 border border-red-200 flex items-center gap-1">
                <span className="bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[8px]">{ngRecords.length}</span> CHI TIẾT LỖI
              </button>
            ) : (
              <button onClick={() => setViewMode('matrix')} className="px-4 py-1.5 rounded-md font-black text-[10px] bg-slate-100 text-slate-600 border border-slate-200">QUAY LẠI BẢNG</button>
            )}
            {selectedRecordName && viewMode === 'matrix' && (
              <button onClick={() => setIsPlanningMode(!isPlanningMode)} className={`px-4 py-1.5 rounded-md font-black text-[10px] border ${isPlanningMode ? 'bg-orange-100 text-orange-700 border-orange-300' : 'bg-white text-slate-600'}`}>
                {isPlanningMode ? 'HỦY SỬA' : 'SỬA KẾ HOẠCH'}
              </button>
            )}
            {isPlanningMode && viewMode === 'matrix' && (
              <button onClick={() => handleSaveData()} disabled={isSaving} className="bg-indigo-600 text-white px-6 py-1.5 rounded-md font-black text-xs">LƯU KẾ HOẠCH</button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-hidden flex flex-col p-2 bg-slate-50">
          {viewMode === 'matrix' ? (
            <div className="flex-1 border border-slate-200 rounded-md overflow-auto bg-white">
              <table className="w-full border-collapse table-fixed min-w-[1200px]">
                <thead className="sticky top-0 z-10 bg-slate-800 text-white">
                  <tr className="text-[10px] uppercase font-bold">
                    <th className="p-2 border border-slate-700 w-10">STT</th>
                    <th className="p-2 border border-slate-700 w-56 text-left">Nhân sự</th>
                    {dayArray.map(day => (
                      <th key={day} className={`border border-slate-700 text-center w-8 text-[10px] ${isWeekend(day).isSun ? 'bg-red-900/40' : ''}`}>{day}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isFetchingEmp || isLoadingList ? (
                    <tr><td colSpan={daysCount + 2} className="p-10 text-center text-slate-400 uppercase text-[10px]">Đang tải...</td></tr>
                  ) : formData.bang_kh.map((row, rowIndex) => (
                    <tr key={rowIndex} className="hover:bg-indigo-50/30 group h-9">
                      <td className="border-r border-slate-100 text-center text-[10px] text-slate-300 font-bold">{rowIndex + 1}</td>
                      <td className="p-1.5 border-r border-slate-100 sticky left-0 bg-white group-hover:bg-indigo-50/30 z-[1]">
                        <div className="flex flex-col leading-none">
                          <span className="text-[11px] font-black text-slate-900 uppercase truncate">{row.ho_va_ten}</span>
                          <span className="text-[9px] font-bold text-slate-400 italic">{row.ma_nv}</span>
                        </div>
                      </td>
                      {dayArray.map(day => {
                        const cellData = row.plannedDays[day];
                        let cellClass = isWeekend(day).isAny ? 'bg-slate-100/70' : 'bg-white';
                        let cellContent = cellData ? (cellData.danh_gia_tinh_trang === 'OK' ? 'OK' : cellData.danh_gia_tinh_trang === 'NG' ? 'NG' : 'X') : '';
                        if (cellData) cellClass = cellData.danh_gia_tinh_trang === 'OK' ? 'bg-green-500 text-white' : cellData.danh_gia_tinh_trang === 'NG' ? 'bg-red-500 text-white' : 'bg-slate-300 text-white';
                        return (
                          <td key={day} onClick={() => handleCellClick(rowIndex, day)} className={`border-r border-slate-100 text-center text-[10px] cursor-pointer font-black ${cellClass}`}>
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
            <LichSuKeHoachDanhGiaYThuc ngRecords={ngRecords} token={TOKEN} thang={formData.thang} onSaveRecord={handleSaveFromChild} isSaving={isSaving} />
          )}
        </div>
      </div>

      {evalModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm flex flex-col overflow-hidden max-h-screen">
            <div className="bg-indigo-600 text-white px-4 py-3 flex justify-between items-center shrink-0">
              <h3 className="font-bold text-sm">Đánh giá Ý thức (Ngày {evalModal.day}/{formData.thang})</h3>
              <button onClick={() => setEvalModal(prev => ({...prev, isOpen: false}))} className="text-xl">&times;</button>
            </div>
            <div className="p-4 space-y-4 overflow-y-auto">
              <div className="bg-indigo-50 p-2 rounded-lg text-xs font-bold text-indigo-800">NV: {formData.bang_kh[evalModal.rowIndex]?.ho_va_ten}</div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Kết quả:</label>
                <div className="flex gap-2">
                  <button onClick={() => setEvalModal(prev => ({...prev, danh_gia_tinh_trang: 'OK'}))} className={`flex-1 py-2 rounded font-black text-xs ${evalModal.danh_gia_tinh_trang === 'OK' ? 'bg-green-600 text-white' : 'bg-slate-100 text-slate-400'}`}>OK</button>
                  <button onClick={() => setEvalModal(prev => ({...prev, danh_gia_tinh_trang: 'NG'}))} className={`flex-1 py-2 rounded font-black text-xs ${evalModal.danh_gia_tinh_trang === 'NG' ? 'bg-red-500 text-white' : 'bg-slate-100 text-slate-400'}`}>NG</button>
                </div>
              </div>
              {evalModal.danh_gia_tinh_trang === 'NG' && (
                <div className="space-y-3">
                  <select value={evalModal.vi_tri} onChange={e => setEvalModal(prev => ({...prev, vi_tri: e.target.value}))} className="w-full border border-red-200 bg-red-50 rounded p-2 text-xs font-medium outline-none">
                    <option value="">-- Chọn vị trí vi phạm --</option>
                    {viTriOptions.map((opt, i) => <option key={i} value={opt}>{opt}</option>)}
                  </select>
                  <textarea value={evalModal.van_de} onChange={e => setEvalModal(prev => ({...prev, van_de: e.target.value}))} className="w-full border border-red-200 bg-red-50 rounded p-2 text-xs outline-none" rows={2} placeholder="Mô tả lỗi..."/>
                  <textarea value={evalModal.bien_phap} onChange={e => setEvalModal(prev => ({...prev, bien_phap: e.target.value}))} className="w-full border border-slate-200 rounded p-2 text-xs outline-none" rows={2} placeholder="Biện pháp xử lý..."/>
                  <div className="flex gap-2">
                    <input type="text" value={evalModal.ma_ld} readOnly className="flex-1 border bg-slate-100 rounded p-2 text-xs text-slate-500"/>
                    <input type="date" value={evalModal.han_dinh} onChange={e => setEvalModal(prev => ({...prev, han_dinh: e.target.value}))} className="flex-1 border rounded p-2 text-xs outline-none"/>
                  </div>
                  <input type="file" accept="image/*" capture="environment" onChange={e => setEvalModal(prev => ({...prev, file: e.target.files[0]}))} className="w-full text-[10px]"/>
                </div>
              )}
            </div>
            <div className="p-3 border-t bg-slate-50 flex gap-2">
              <button onClick={() => setEvalModal(prev => ({...prev, isOpen: false}))} className="flex-1 py-2 bg-slate-200 text-slate-600 rounded text-xs font-bold">HỦY</button>
              <button onClick={handleSubmitEvaluation} disabled={isSaving} className="flex-[2] py-2 bg-indigo-600 text-white rounded text-xs font-bold">
                {isSaving ? "ĐANG LƯU..." : "LƯU KẾT QUẢ"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}