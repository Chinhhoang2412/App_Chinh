import React, { useState, useEffect, useMemo } from 'react';

// 🟢 ĐÃ ĐỔI TÊN THÀNH BieuGhiChepDaoTaoYThuc
const BieuGhiChepDaoTaoYThuc = ({ onBack }) => {
  const currentMonthReal = new Date().getMonth() + 1;
  const year = new Date().getFullYear();

  // --- STATES ---
  const [filterMonth, setFilterMonth] = useState(currentMonthReal); 
  const [tableRows, setTableRows] = useState([]); 
  const [serverData, setServerData] = useState([]); 
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [isFetchingEmp, setIsFetchingEmp] = useState(false);
  
  const [selectedEmpId, setSelectedEmpId] = useState(null); 
  const [inlineRecords, setInlineRecords] = useState([]); 
  const [updatingRecordId, setUpdatingRecordId] = useState(null); 

  // --- STATE CACHE & DROPDOWN ---
  const [employeeHangMucCache, setEmployeeHangMucCache] = useState({});
  const [activeDropdown, setActiveDropdown] = useState(null); 

  const API_URL = "https://apps.htmp.vn:444/api/resource/CS Bieu dao tao y thuc";
  const EMP_API_URL = "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.5s1.get_employee_list";
  const HANG_MUC_API_URL = "https://apps.htmp.vn:444/api/resource/QL nhan vien va hang muc";
  const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

  // --- LOGIC KHỞI TẠO & FETCH DỮ LIỆU CHUNG ---
  const loadInitialData = async () => {
    setIsFetchingEmp(true);
    setIsLoadingList(true);
    
    try {
      const stored = localStorage.getItem('employee');
      let currentUnit = stored ? (JSON.parse(stored).phong_ban || JSON.parse(stored).bo_phan) : "";
      let validEmpIds = [];

      if (currentUnit) {
        const resEmp = await fetch(EMP_API_URL, { headers: { 'Authorization': TOKEN } });
        const jsonEmp = await resEmp.json();
        const allDepts = jsonEmp.message || jsonEmp;
        
        const actualKey = Object.keys(allDepts).find(k => k.trim().toUpperCase() === currentUnit.trim().toUpperCase());
        
        if (actualKey && allDepts[actualKey]) {
          const emps = allDepts[actualKey].filter(e => e.ma_nv);
          validEmpIds = emps.map(e => e.ma_nv); 

          const initialRows = emps.map(emp => ({
            tempId: emp.ma_nv, 
            ngay: new Date().toISOString().split('T')[0],
            ma_nv1: emp.ma_nv,
            ten_nv1: emp.ho_va_ten,
            vi_tri: '',
            van_de: '',
            isSaving: false, isSaved: false
          }));
          setTableRows(initialRows);
        }
      }

      const firstDay = `${year}-${String(filterMonth).padStart(2, '0')}-01`;
      const lastDay = `${year}-${String(filterMonth).padStart(2, '0')}-${new Date(year, filterMonth, 0).getDate()}`;
      
      const params = new URLSearchParams({
        fields: JSON.stringify(["*"]),
        filters: JSON.stringify([["ngay", "between", [firstDay, lastDay]]]),
        order_by: "creation desc",
        limit_page_length: "200" 
      });
      
      const resRecords = await fetch(`${API_URL}?${params}`, { headers: { 'Authorization': TOKEN } });
      const resultRecords = await resRecords.json();
      
      if (resultRecords.data) {
        const filteredRecords = validEmpIds.length > 0 
          ? resultRecords.data.filter(item => validEmpIds.includes(item.ma_nv1))
          : resultRecords.data;
          
        setServerData(filteredRecords);
      }
    } catch (error) {
      console.error("Lỗi khởi tạo:", error);
    } finally {
      setIsFetchingEmp(false);
      setIsLoadingList(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, [filterMonth]);

  const groupedData = useMemo(() => {
    return serverData.reduce((acc, curr) => {
      if (!curr.ma_nv1) return acc;
      if (!acc[curr.ma_nv1]) {
        acc[curr.ma_nv1] = { 
          ma_nv1: curr.ma_nv1, 
          ten_nv1: curr.ten_nv1, 
          count: 0, 
          records: [] 
        };
      }
      
      acc[curr.ma_nv1].records.push(curr);
      acc[curr.ma_nv1].count++;
      return acc;
    }, {});
  }, [serverData]);

  const sidebarItems = Object.values(groupedData);

  useEffect(() => {
    if (selectedEmpId && groupedData[selectedEmpId]) {
      setInlineRecords(JSON.parse(JSON.stringify(groupedData[selectedEmpId].records)));
    } else {
      setInlineRecords([]);
    }
  }, [selectedEmpId, groupedData]);

  const fetchHangMucForEmployee = async (ma_nv) => {
    if (!ma_nv || employeeHangMucCache[ma_nv]) return; 
    try {
      const searchRes = await fetch(`${HANG_MUC_API_URL}?filters=[["ma_nv","=","${ma_nv}"]]&fields=["name"]`, { 
        headers: { 'Authorization': TOKEN } 
      });
      const searchData = await searchRes.json();
      
      if (searchData.data && searchData.data.length > 0) {
        const detailRes = await fetch(`${HANG_MUC_API_URL}/${searchData.data[0].name}`, { headers: { 'Authorization': TOKEN } });
        const detailData = await detailRes.json();
        const listHangMuc = (detailData.data.hang_muc_ql || []).map(item => item.hang_muc);
        setEmployeeHangMucCache(prev => ({ ...prev, [ma_nv]: listHangMuc }));
      } else {
        setEmployeeHangMucCache(prev => ({ ...prev, [ma_nv]: [] }));
      }
    } catch (e) {}
  };

  const handleInlineChange = (index, field, value) => {
    const newRecords = [...inlineRecords];
    newRecords[index][field] = value;
    setInlineRecords(newRecords);
  };

  // 🟢 LOGIC CẬP NHẬT PHẢN HỒI VÀ CHUYỂN TRẠNG THÁI
  const handleUpdateInlineRecord = async (index) => {
    const record = inlineRecords[index];
    if (!record || !record.name) return;
    
    setUpdatingRecordId(record.name);
    try {
      const updateUrl = `${API_URL}/${record.name}`;
      
      // Tạo bản sao payload
      const payload = { ...record };
      
      // 🟢 CHUYỂN TRẠNG THÁI:
      // Nếu đang ở trạng thái 'Chờ leader phản hồi' thì tự động chuyển sang 'Chờ nhân viên đánh giá'
      if (payload.trang_thai === 'Chờ leader phản hồi') {
        payload.trang_thai = 'Chờ nhân viên đánh giá';
      }

      const { name, creation, modified, owner, docstatus, ...cleanPayload } = payload;
      
      const response = await fetch(updateUrl, {
        method: 'PUT',
        headers: { 'Authorization': TOKEN, 'Content-Type': 'application/json' },
        body: JSON.stringify(cleanPayload)
      });
      
      if (response.ok) {
        alert("Cập nhật thành công! Đã gửi yêu cầu đánh giá cho nhân viên.");
        loadInitialData(); 
      } else {
        const err = await response.json();
        alert(`Lỗi: ${err.exception?.split(':').pop()}`);
      }
    } catch (error) {
      alert("Lỗi kết nối server.");
    } finally {
      setUpdatingRecordId(null);
    }
  };

  const handleInputChange = (tempId, field, value) => {
    setTableRows(tableRows.map(row => row.tempId === tempId ? { ...row, [field]: value, isSaved: false } : row));
  };

  const handleSaveNewRow = async (tempId) => {
    const row = tableRows.find(r => r.tempId === tempId);
    if (!row.van_de) return alert("Vui lòng nhập Vấn đề vi phạm trước khi lưu!");
    
    setTableRows(prev => prev.map(r => r.tempId === tempId ? { ...r, isSaving: true } : r));
    try {
      const { tempId: _, isSaving, isSaved, ...payload } = row;
      
      payload.trang_thai = "Chờ nhân viên xác nhận";

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Authorization': TOKEN, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (response.ok) {
        setTableRows(prev => prev.map(r => r.tempId === tempId ? { ...r, isSaving: false, isSaved: true, van_de: '', vi_tri: '' } : r));
        loadInitialData(); 
        
        setTimeout(() => {
          setTableRows(prev => prev.map(r => r.tempId === tempId ? { ...r, isSaved: false } : r));
        }, 2000);
      } else { throw new Error("Err"); }
    } catch (err) {
      setTableRows(prev => prev.map(r => r.tempId === tempId ? { ...r, isSaving: false } : r));
      alert("Lỗi lưu mới.");
    }
  };

  const getStatusColor = (status) => {
    if (status === 'Đã hoàn thiện') return 'bg-green-100 text-green-700 border-green-200';
    if (status === 'Chờ leader phản hồi') return 'bg-amber-100 text-amber-700 border-amber-200';
    if (status === 'Chờ nhân viên xác nhận' || status === 'Chờ nhân viên đánh giá') return 'bg-blue-50 text-blue-600 border-blue-200';
    return 'bg-slate-100 text-slate-600 border-slate-200'; 
  };

  const Icons = {
    Refresh: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>,
    Back: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>,
    Cloud: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/></svg>,
    Check: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    SaveEdit: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"/></svg>,
    User: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
    Alert: () => <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>,
    Lock: () => <svg className="w-3.5 h-3.5 inline-block mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
  };

  return (
    <div className="flex flex-col h-full bg-slate-100 font-sans text-slate-800">
      <div className="flex flex-1 p-4 gap-4 overflow-hidden max-w-[1400px] mx-auto w-full">
        
        {/* SIDEBAR TRÁI */}
        <div className="w-72 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden shrink-0">
          <div className="p-3 bg-slate-50 border-b flex justify-between items-center shadow-sm z-10 gap-2">
            <span className="text-[11px] font-black text-slate-700 uppercase tracking-wider">DS Vi Phạm</span>
            <select 
              value={filterMonth} 
              onChange={e => {
                setFilterMonth(parseInt(e.target.value));
                setSelectedEmpId(null); 
              }}
              className="border border-blue-200 rounded p-1 text-xs font-bold bg-white text-blue-700 focus:ring-1 focus:ring-blue-400 outline-none cursor-pointer"
            >
              {[...Array(12)].map((_, i) => <option key={i+1} value={i+1}>Tháng {i+1}</option>)}
            </select>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-2 bg-slate-50/30">
             {sidebarItems.map((emp) => (
              <div 
                key={emp.ma_nv1} 
                onClick={() => { setSelectedEmpId(emp.ma_nv1); }}
                className={`p-3 bg-white border rounded-lg cursor-pointer transition-all hover:border-blue-400 hover:shadow-md flex items-center justify-between
                  ${selectedEmpId === emp.ma_nv1 ? 'border-blue-500 ring-1 ring-blue-500 bg-blue-50' : 'border-slate-100'}`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1 mb-1">
                    <span className="text-[10px] font-black text-blue-700 px-1.5 py-0.5 bg-blue-100 rounded">{emp.ma_nv1}</span>
                  </div>
                  <p className="text-xs font-bold text-slate-700 truncate">{emp.ten_nv1}</p>
                </div>
                <div className="bg-red-50 text-red-600 font-black text-[10px] px-2 py-1 rounded-full flex items-center gap-1 shrink-0">
                  {emp.count} <Icons.Alert />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* KHỐI PHẢI */}
        <div className="flex-1 bg-white rounded-xl shadow-lg border border-slate-200 flex flex-col overflow-hidden">
          
          {selectedEmpId ? (
            <div className="flex flex-col h-full animate-in fade-in">
              <div className="p-4 border-b flex justify-between items-center bg-white shadow-sm z-10">
                <div className="flex items-center gap-3">
                  <div className="bg-blue-100 text-blue-600 p-2 rounded-lg"><Icons.User /></div>
                  <div>
                    <h2 className="text-lg font-black text-slate-800 tracking-tight uppercase">{groupedData[selectedEmpId]?.ten_nv1}</h2>
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Mã NV: {selectedEmpId}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedEmpId(null)} className="text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200 px-4 py-2 rounded-lg transition-all border border-slate-200">
                  + VỀ BẢNG NHẬP NHANH
                </button>
              </div>
              
              <div className="flex-1 overflow-auto p-4 bg-slate-50/50 space-y-4 pb-20">
                {inlineRecords.map((record, idx) => {
                  // 🟢 LOGIC KIỂM TRA KHÓA
                  const isDone = record.trang_thai === 'Đã hoàn thiện';
                  const isLocked = ['Chờ nhân viên xác nhận', 'Chờ nhân viên đánh giá', 'Đã hoàn thiện'].includes(record.trang_thai);
                  const inputClass = `w-full border rounded p-2 text-sm focus:ring-1 ring-blue-400 outline-none transition-all shadow-sm ${
                    isLocked ? 'bg-slate-100 text-slate-500 cursor-not-allowed border-transparent' : 'bg-white'
                  }`;

                  return (
                    <div key={record.name} className={`bg-white rounded-xl border shadow-sm transition-all overflow-visible ${isLocked ? 'border-slate-200 opacity-90' : 'border-blue-200'}`}>
                      <div className="px-4 py-3 border-b flex justify-between items-center rounded-t-xl bg-slate-50">
                        <div className="flex flex-col gap-1">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded border inline-block w-fit uppercase ${getStatusColor(record.trang_thai)}`}>
                            {isLocked && <Icons.Lock />}{record.trang_thai || 'Mới tạo (Chưa rõ trạng thái)'}
                          </span>
                          <div className="flex items-center gap-2 mt-1">
                             <span className="text-[10px] font-bold text-slate-500">NGÀY GHI NHẬN:</span>
                             {/* Field 1: Ngày (record.ngay) */}
                             <input type="date" value={record.ngay} disabled={isLocked} onChange={(e) => handleInlineChange(idx, 'ngay', e.target.value)}
                                className={`bg-transparent border-b border-transparent text-xs font-bold outline-none ${isLocked ? 'cursor-not-allowed text-slate-500' : 'hover:border-slate-300 focus:border-blue-500 cursor-pointer text-slate-800'}`} />
                          </div>
                        </div>
                        
                        <button 
                          onClick={() => handleUpdateInlineRecord(idx)} 
                          disabled={updatingRecordId === record.name || isLocked}
                          className={`flex items-center gap-1 px-4 py-2 rounded text-xs font-bold transition-all shadow-sm ${
                            isLocked ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-amber-500 text-white hover:bg-amber-600'
                          }`}
                        >
                          {updatingRecordId === record.name ? "..." : <><Icons.SaveEdit /> CẬP NHẬT</>}
                        </button>
                      </div>

                      <div className="p-4 grid grid-cols-2 gap-6">
                        
                        {/* Cột trái: Vấn đề ban đầu */}
                        <div className="space-y-4">
                          <div className="relative">
                            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Vị trí (Hạng mục)</label>
                            {/* Field 4: Vị trí (record.vi_tri) */}
                            <input 
                              type="text" 
                              className={inputClass}
                              disabled={isLocked}
                              value={record.vi_tri || ''} 
                              onChange={(e) => handleInlineChange(idx, 'vi_tri', e.target.value)}
                              onFocus={() => {
                                if (isLocked) return;
                                fetchHangMucForEmployee(record.ma_nv1);
                                setActiveDropdown(`inline-${record.name}`);
                              }}
                              onBlur={() => setActiveDropdown(null)}
                            />
                            {activeDropdown === `inline-${record.name}` && employeeHangMucCache[record.ma_nv1]?.length > 0 && (
                              <ul className="absolute z-[100] w-full bg-white border border-slate-200 shadow-xl rounded-md mt-1 max-h-40 overflow-y-auto left-0 top-full">
                                {employeeHangMucCache[record.ma_nv1].map((hm, i) => (
                                  <li key={i} className="px-3 py-2 text-xs hover:bg-blue-50 cursor-pointer border-b border-slate-50 last:border-none text-slate-700"
                                    onMouseDown={(e) => {
                                       e.preventDefault(); 
                                       handleInlineChange(idx, 'vi_tri', hm);
                                       setActiveDropdown(null);
                                    }}
                                  >
                                    {hm}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          <div>
                            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Mô tả Vấn đề / Lỗi vi phạm</label>
                            {/* Field 5: Vấn đề (record.van_de) */}
                            <textarea rows={3} className={`${inputClass} resize-none`} disabled={isLocked}
                              value={record.van_de || ''} onChange={(e) => handleInlineChange(idx, 'van_de', e.target.value)} />
                          </div>
                        </div>

                        {/* Cột phải: Leader xử lý */}
                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-3">
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Mã NV Đào tạo (Leader)</label>
                              {/* Field 9: Bởi (record.ma_ld) */}
                              <input type="text" className={`${inputClass} font-bold ${isLocked ? '' : 'text-blue-700'} uppercase`} disabled={isLocked}
                                  value={record.ma_ld || ''} onChange={(e) => handleInlineChange(idx, 'ma_ld', e.target.value)} placeholder="Nhập mã..." />
                            </div>
                            <div className="grid grid-cols-1 gap-2">
                                <div>
                                    <label className={`block text-[10px] uppercase font-bold mb-1 ${isLocked ? 'text-slate-500' : 'text-red-500'}`}>Hạn định</label>
                                    {/* Field 10: Hạn định (record.han_dinh) */}
                                    <input type="date" className={`w-full border rounded p-1.5 text-[11px] focus:ring-1 outline-none shadow-sm transition-all ${
                                      isLocked ? 'bg-slate-100 text-slate-500 border-transparent cursor-not-allowed' : 'bg-white text-red-600 border-red-200 ring-red-500'
                                    }`} disabled={isLocked}
                                        value={record.han_dinh || ''} onChange={(e) => handleInlineChange(idx, 'han_dinh', e.target.value)} />
                                </div>
                            </div>
                          </div>
                          
                          <div>
                            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Biện pháp khắc phục / Đào tạo</label>
                            {/* Field 8: Biện pháp (record.bien_phap) */}
                            <textarea rows={2} className={`${inputClass} resize-none`} disabled={isLocked}
                              value={record.bien_phap || ''} onChange={(e) => handleInlineChange(idx, 'bien_phap', e.target.value)} placeholder="Mô tả biện pháp..." />
                          </div>
                          
                          {/* Dòng chữ nhắc nhở (khi chưa hoàn thiện) */}
                          {!isDone && (
                            <p className="text-[10px] text-slate-400 italic font-bold text-center border-t pt-2 mt-2">Ngày thực tế sẽ do Nhân viên nhập khi đánh giá</p>
                          )}
                        </div>

                        {/* 🟢 KHỐI HIỂN THỊ TOÀN BỘ TRƯỜNG KHI ĐÃ HOÀN THIỆN */}
                        {isDone && (
                          <div className="col-span-2 pt-4 mt-2 border-t border-slate-100">
                            <div className="bg-green-50/50 border border-green-100 rounded-lg p-4">
                              <h4 className="text-[10px] font-black text-green-700 uppercase mb-3 flex items-center gap-1">
                                <Icons.Check className="w-3 h-3"/> Thông tin đánh giá & xác nhận từ nhân viên
                              </h4>
                              <div className="grid grid-cols-3 gap-4">
                                <div>
                                  <span className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Xác nhận ban đầu</span>
                                  {/* Field 6: Xác nhận (record.xac_nhan) */}
                                  <span className={`text-xs font-black px-2 py-1 rounded ${record.xac_nhan === 'OK' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{record.xac_nhan || '---'}</span>
                                  {/* Field 7: Lý do NG (record.ly_do_ng) */}
                                  {record.ly_do_ng && <p className="text-[10px] text-red-500 italic mt-1.5 line-clamp-2">Lý do: {record.ly_do_ng}</p>}
                                </div>
                                <div>
                                  <span className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Ngày thực tế hoàn thành</span>
                                  {/* Field 11: Thực tế (record.thuc_te) */}
                                  <span className="text-xs font-bold text-slate-800 bg-white border border-slate-200 px-2 py-1 rounded inline-block">{record.thuc_te || '---'}</span>
                                </div>
                                <div>
                                  <span className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Đánh giá sau khắc phục</span>
                                  {/* Field 12: Đánh giá (record.danh_gia) */}
                                  <span className={`text-xs font-black px-2 py-1 rounded ${record.danh_gia === 'OK' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{record.danh_gia || '---'}</span>
                                  {/* Field 13: Lý do NG 2 (record.ly_do_ng2) */}
                                  {record.ly_do_ng2 && <p className="text-[10px] text-red-500 italic mt-1.5 line-clamp-2">Lý do: {record.ly_do_ng2}</p>}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex flex-col h-full animate-in fade-in">
              <div className="p-5 border-b flex justify-between items-center bg-white shadow-sm z-10">
                <h2 className="text-lg font-black text-slate-800 tracking-tight uppercase border-l-4 border-blue-600 pl-3">Bảng nhập lỗi nhanh theo phòng ban</h2>
                <div className="text-[10px] text-slate-400 italic font-medium">Danh sách NV được tự động lấy từ bộ phận của bạn</div>
              </div>
              
              <div className="flex-1 overflow-auto bg-slate-50/30 pb-20">
                <table className="w-full border-collapse">
                  <thead className="sticky top-0 z-10">
                    <tr className="text-[10px] uppercase text-slate-500 font-bold border-b bg-slate-100 shadow-sm">
                      <th className="p-3 text-center w-10">STT</th>
                      <th className="p-3 text-left w-32">Ngày</th>
                      <th className="p-3 text-left w-[200px]">Nhân viên</th>
                      <th className="p-3 text-left w-48">Vị trí (Hạng mục)</th>
                      <th className="p-3 text-left">Vấn đề vi phạm</th>
                      <th className="p-3 text-center w-20">Lưu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {isFetchingEmp ? (
                      <tr><td colSpan="6" className="p-10 text-center text-slate-400 text-xs italic animate-pulse">Đang tải danh sách nhân viên...</td></tr>
                    ) : tableRows.length === 0 ? (
                      <tr><td colSpan="6" className="p-10 text-center text-slate-400 text-xs italic">Không tìm thấy nhân viên nào trong bộ phận của bạn.</td></tr>
                    ) : tableRows.map((row, index) => (
                      <tr key={row.tempId} className={`hover:bg-blue-50/30 transition-colors ${row.isSaved ? 'bg-green-50/40' : ''}`}>
                        <td className="p-3 text-center text-xs font-bold text-slate-400">{index + 1}</td>
                        
                        <td className="p-2">
                          <input type="date" value={row.ngay} onChange={(e) => handleInputChange(row.tempId, 'ngay', e.target.value)} 
                            className="w-full bg-transparent border border-transparent hover:border-slate-200 focus:border-blue-400 focus:bg-white rounded p-1 outline-none text-xs font-medium" />
                        </td>
                        
                        <td className="p-2">
                          <div className="flex flex-col px-1">
                            <span className="text-[11px] font-black text-slate-700 uppercase">{row.ten_nv1}</span>
                            <span className="text-[9px] font-bold text-blue-600">{row.ma_nv1}</span>
                          </div>
                        </td>

                        <td className="p-2 relative">
                          <input 
                            type="text" 
                            placeholder="Góc máy, tủ, ghế..." 
                            value={row.vi_tri} 
                            onChange={(e) => handleInputChange(row.tempId, 'vi_tri', e.target.value)} 
                            onFocus={() => {
                              fetchHangMucForEmployee(row.ma_nv1);
                              setActiveDropdown(row.tempId);
                            }}
                            onBlur={() => setActiveDropdown(null)}
                            className="w-full bg-white border border-slate-200 focus:border-blue-400 focus:ring-1 ring-blue-400 rounded p-1.5 outline-none text-xs font-medium shadow-sm transition-all" 
                          />
                          {activeDropdown === row.tempId && employeeHangMucCache[row.ma_nv1]?.length > 0 && (
                            <ul className="absolute z-50 w-[calc(100%-16px)] bg-white border border-slate-200 shadow-xl rounded-md mt-1 max-h-40 overflow-y-auto left-2 top-full text-left">
                              {employeeHangMucCache[row.ma_nv1].map((hm, idx) => (
                                <li
                                  key={idx}
                                  className="px-3 py-2 text-xs hover:bg-blue-50 cursor-pointer border-b border-slate-50 last:border-none text-slate-700"
                                  onMouseDown={(e) => {
                                    e.preventDefault(); 
                                    handleInputChange(row.tempId, 'vi_tri', hm);
                                    setActiveDropdown(null);
                                  }}
                                >
                                  {hm}
                                </li>
                              ))}
                            </ul>
                          )}
                        </td>

                        <td className="p-2">
                          <input type="text" placeholder="Mô tả lỗi vi phạm..." value={row.van_de} onChange={(e) => handleInputChange(row.tempId, 'van_de', e.target.value)} 
                            className="w-full bg-white border border-slate-200 focus:border-blue-400 focus:ring-1 ring-blue-400 rounded p-1.5 outline-none text-xs shadow-sm transition-all" />
                        </td>

                        <td className="p-2 text-center">
                          <button onClick={() => handleSaveNewRow(row.tempId)} disabled={row.isSaving || row.isSaved} 
                            className={`p-2 rounded-lg transition-all shadow-sm ${row.isSaved ? 'bg-white text-green-600 border border-green-200' : row.isSaving ? 'bg-slate-100 text-slate-400' : 'bg-white text-blue-500 border border-blue-200 hover:bg-blue-500 hover:text-white'}`}>
                            {row.isSaving ? "..." : row.isSaved ? <Icons.Check /> : <Icons.Cloud />}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BieuGhiChepDaoTaoYThuc;