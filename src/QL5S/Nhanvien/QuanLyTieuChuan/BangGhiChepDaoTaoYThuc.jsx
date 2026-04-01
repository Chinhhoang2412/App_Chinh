import React, { useState, useEffect, useMemo } from 'react';

// ==========================================================
// 💡 SUB-COMPONENT 1: GIAO DIỆN THẺ LỖI CỦA NHÂN VIÊN
// ==========================================================
const RecordCard = ({ record, onConfirm, onEvaluate }) => {
  const [actionState, setActionState] = useState(null); // 'OK', 'NG'
  const [reason, setReason] = useState('');
  
  // 🟢 MỚI: Nhân viên nhập ngày thực tế hoàn thành
  const [actualDate, setActualDate] = useState(new Date().toISOString().split('T')[0]); 
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isWaitConfirm = record.trang_thai === 'Chờ nhân viên xác nhận';
  const isWaitEval = record.trang_thai === 'Chờ nhân viên đánh giá';
  const isDone = record.trang_thai === 'Đã hoàn thiện';

  const getStatusColor = (status) => {
    if (status === 'Đã hoàn thiện') return 'bg-green-100 text-green-700 border-green-200';
    if (status === 'Chờ leader phản hồi') return 'bg-amber-100 text-amber-700 border-amber-200';
    if (status === 'Chờ nhân viên xác nhận') return 'bg-pink-100 text-pink-700 border-pink-200';
    if (status === 'Chờ nhân viên đánh giá') return 'bg-blue-100 text-blue-700 border-blue-200';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  const handleSubmit = async () => {
    if (actionState === 'NG' && !reason.trim()) {
      return alert("Vui lòng nhập lý do chưa đạt!");
    }
    
    setIsSubmitting(true);
    if (isWaitConfirm) {
      await onConfirm(record, actionState, reason);
    } else if (isWaitEval) {
      // 🟢 Gửi kèm actualDate khi đánh giá lần 2
      await onEvaluate(record, actionState, reason, actualDate);
    }
    setIsSubmitting(false);
    setActionState(null);
    setReason('');
  };

  return (
    <div className={`bg-white rounded-xl border shadow-sm overflow-hidden transition-all ${isDone ? 'opacity-80 border-green-200' : 'border-slate-200'}`}>
      
      <div className="bg-slate-50 px-4 py-3 border-b border-slate-100 flex justify-between items-center">
        <span className={`text-[10px] font-black px-2 py-0.5 rounded border uppercase ${getStatusColor(record.trang_thai)}`}>
          {record.trang_thai || 'Mới'}
        </span>
        <span className="text-[11px] font-bold text-slate-500">{record.ngay}</span>
      </div>

      <div className="p-4 space-y-3">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Vị trí & Vấn đề</span>
          <p className="text-xs font-bold text-slate-700">{record.vi_tri || "N/A"}</p>
          <p className="text-sm text-red-600 bg-red-50 p-2 rounded border border-red-100 font-medium italic mt-1">{record.van_de}</p>
        </div>

        {/* THÔNG TIN LEADER ĐÃ XỬ LÝ (Hiện khi chờ đánh giá hoặc đã xong) */}
        {(isWaitEval || isDone || record.bien_phap) && (
          <div className="bg-blue-50/50 p-3 rounded-lg border border-blue-100 space-y-2 mt-4">
            <div className="flex items-center gap-2 mb-1 border-b border-blue-100 pb-1">
              <span className="text-[10px] font-black text-blue-700 uppercase">Leader khắc phục ({record.ma_ld})</span>
            </div>
            <p className="text-xs text-slate-700 font-bold"><span className="font-normal text-slate-400">Biện pháp:</span> {record.bien_phap}</p>
            <p className="text-xs text-slate-700 font-bold"><span className="font-normal text-slate-400">Hạn định:</span> <span className="text-red-500">{record.han_dinh}</span></p>
          </div>
        )}
      </div>

      {(isWaitConfirm || isWaitEval) && (
        <div className="px-4 py-4 border-t border-slate-100 bg-white">
          {!actionState ? (
            <div className="space-y-3">
              <p className="text-[11px] text-center font-bold text-slate-500 uppercase tracking-wide">
                {isWaitConfirm ? "Xác nhận đây là lỗi của bạn?" : "Đánh giá kết quả khắc phục"}
              </p>
              
              {/* 🟢 NHÂN VIÊN NHẬP NGÀY THỰC TẾ KHI ĐÁNH GIÁ LẦN 2 */}
              {isWaitEval && (
                <div className="bg-green-50 p-2 rounded-lg border border-green-100 mb-3">
                  <label className="block text-[10px] uppercase font-bold text-green-600 mb-1 text-center">Ngày thực tế hoàn thành</label>
                  <input 
                    type="date" 
                    value={actualDate} 
                    onChange={(e) => setActualDate(e.target.value)}
                    className="w-full bg-white border border-green-200 rounded p-2 text-sm font-bold text-green-700 outline-none text-center"
                  />
                </div>
              )}

              <div className="flex gap-2">
                <button onClick={() => setActionState('OK')} className="flex-1 py-3 bg-green-500 text-white rounded-lg text-xs font-black shadow-md">
                   {isWaitConfirm ? "ĐÚNG LỖI (OK)" : "ĐẠT (OK)"}
                </button>
                <button onClick={() => setActionState('NG')} className="flex-1 py-3 bg-red-500 text-white rounded-lg text-xs font-black shadow-md">
                   {isWaitConfirm ? "KHÔNG PHẢI (NG)" : "CHƯA ĐẠT (NG)"}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3 animate-fade-in">
              <div className="flex justify-between items-center">
                <span className={`text-xs font-bold px-2 py-1 rounded ${actionState === 'OK' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  LỰA CHỌN: {actionState}
                </span>
                <button onClick={() => setActionState(null)} className="text-[10px] font-bold text-slate-400 underline">Quay lại</button>
              </div>
              
              {actionState === 'NG' && (
                <textarea 
                  autoFocus
                  placeholder="Mô tả chi tiết lý do..."
                  className="w-full border-2 border-red-200 bg-red-50 rounded-lg p-3 text-sm focus:border-red-400 outline-none"
                  rows="2"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              )}

              <button 
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="w-full py-3 bg-blue-600 text-white rounded-lg text-xs font-black shadow-lg disabled:opacity-50"
              >
                {isSubmitting ? "ĐANG LƯU..." : "XÁC NHẬN GỬI"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ==========================================================
// 💡 COMPONENT CHÍNH
// ==========================================================
const BangGhiChepDaoTaoYThuc = ({ onBack }) => {
  const currentMonthReal = new Date().getMonth() + 1;
  const year = new Date().getFullYear();

  const [roleMode, setRoleMode] = useState(null); 
  const [isCheckingRole, setIsCheckingRole] = useState(true);
  
  // States Manager
  const [filterMonth, setFilterMonth] = useState(currentMonthReal); 
  const [tableRows, setTableRows] = useState([]); 
  const [serverData, setServerData] = useState([]); 
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [selectedEmpId, setSelectedEmpId] = useState(null); 
  const [inlineRecords, setInlineRecords] = useState([]); 
  const [updatingRecordId, setUpdatingRecordId] = useState(null); 
  const [employeeHangMucCache, setEmployeeHangMucCache] = useState({});
  const [activeDropdown, setActiveDropdown] = useState(null); 

  // States Employee
  const [employeeCode, setEmployeeCode] = useState('');
  const [empRecords, setEmpRecords] = useState([]);
  const [isLoadingEmp, setIsLoadingEmp] = useState(false);

  const API_URL = "https://apps.htmp.vn:444/api/resource/CS Bieu dao tao y thuc";
  const EMP_API_URL = "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.5s1.get_employee_list";
  const HANG_MUC_API_URL = "https://apps.htmp.vn:444/api/resource/QL nhan vien va hang muc";
  const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

  useEffect(() => {
    const checkRole = async () => {
      const stored = localStorage.getItem('employee');
      if (stored) {
        const empData = JSON.parse(stored);
        setEmployeeCode(empData.ma_nv);
        const unit = empData.phong_ban || empData.bo_phan;

        try {
          const res = await fetch(EMP_API_URL, { headers: { 'Authorization': TOKEN } });
          const json = await res.json();
          const allDepts = json.message || json;
          const actualKey = Object.keys(allDepts).find(k => k.trim().toUpperCase() === unit?.trim().toUpperCase());
          
          let isManager = false;
          if (actualKey && allDepts[actualKey]) {
            const matched = allDepts[actualKey].find(e => e.ma_nv === empData.ma_nv);
            if (matched && matched.chuc_vu && matched.chuc_vu.trim() !== '') isManager = true;
          }
          setRoleMode(isManager ? 'manager' : 'employee');
        } catch (e) { setRoleMode('employee'); }
      }
      setIsCheckingRole(false);
    };
    checkRole();
  }, []);

  // --- LOGIC MANAGER ---
  const loadManagerData = async () => {
    setIsLoadingList(true);
    try {
      const firstDay = `${year}-${String(filterMonth).padStart(2, '0')}-01`;
      const lastDay = `${year}-${String(filterMonth).padStart(2, '0')}-${new Date(year, filterMonth, 0).getDate()}`;
      const params = new URLSearchParams({
        fields: JSON.stringify(["*"]),
        filters: JSON.stringify([["ngay", "between", [firstDay, lastDay]]]),
        order_by: "creation desc"
      });
      const res = await fetch(`${API_URL}?${params}`, { headers: { 'Authorization': TOKEN } });
      const result = await res.json();
      if (result.data) setServerData(result.data);
    } catch (e) {} finally { setIsLoadingList(false); }
  };

  useEffect(() => { if (roleMode === 'manager' && !isCheckingRole) loadManagerData(); }, [filterMonth, roleMode, isCheckingRole]);

  const groupedData = useMemo(() => {
    return serverData.reduce((acc, curr) => {
      if (!curr.ma_nv1) return acc;
      if (!acc[curr.ma_nv1]) acc[curr.ma_nv1] = { ma_nv1: curr.ma_nv1, ten_nv1: curr.ten_nv1, count: 0, records: [] };
      acc[curr.ma_nv1].records.push(curr);
      acc[curr.ma_nv1].count++;
      return acc;
    }, {});
  }, [serverData]);

  const sidebarItems = Object.values(groupedData);

  useEffect(() => {
    if (selectedEmpId && groupedData[selectedEmpId]) setInlineRecords(JSON.parse(JSON.stringify(groupedData[selectedEmpId].records)));
    else setInlineRecords([]);
  }, [selectedEmpId, groupedData]);

  const handleUpdateInlineRecord = async (index) => {
    const record = inlineRecords[index];
    setUpdatingRecordId(record.name);
    try {
      const payload = { ...record };
      // 🟢 TỰ ĐỘNG CHUYỂN TRẠNG THÁI KHI LEADER PHẢN HỒI
      if (payload.trang_thai === 'Chờ leader phản hồi') payload.trang_thai = 'Chờ nhân viên đánh giá';

      const response = await fetch(`${API_URL}/${record.name}`, {
        method: 'PUT', headers: { 'Authorization': TOKEN, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (response.ok) { alert("Cập nhật thành công!"); loadManagerData(); }
    } catch (e) {} finally { setUpdatingRecordId(null); }
  };

  const handleSaveNewRow = async (tempId) => {
    const row = tableRows.find(r => r.tempId === tempId);
    if (!row.van_de) return alert("Chưa nhập vấn đề!");
    try {
      const payload = { ...row, trang_thai: "Chờ nhân viên xác nhận" };
      const response = await fetch(API_URL, { method: 'POST', headers: { 'Authorization': TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (response.ok) { alert("Đã lưu!"); loadManagerData(); }
    } catch (e) {}
  };

  // --- LOGIC EMPLOYEE ---
  const loadEmployeeData = async () => {
    setIsLoadingEmp(true);
    try {
      const firstDay = `${year}-${String(filterMonth).padStart(2, '0')}-01`;
      const lastDay = `${year}-${String(filterMonth).padStart(2, '0')}-${new Date(year, filterMonth, 0).getDate()}`;
      const params = new URLSearchParams({
        fields: JSON.stringify(["*"]),
        filters: JSON.stringify([["ma_nv1", "=", employeeCode], ["ngay", "between", [firstDay, lastDay]]]),
        order_by: "creation desc"
      });
      const res = await fetch(`${API_URL}?${params}`, { headers: { 'Authorization': TOKEN } });
      const result = await res.json();
      if (result.data) setEmpRecords(result.data);
    } catch (e) {} finally { setIsLoadingEmp(false); }
  };

  useEffect(() => { if (roleMode === 'employee' && !isCheckingRole) loadEmployeeData(); }, [employeeCode, filterMonth, roleMode, isCheckingRole]);

  const handleConfirmEmp = async (record, status, reason) => {
    const payload = { xac_nhan: status, trang_thai: 'Chờ leader phản hồi' };
    if (status === 'NG') payload.ly_do_ng = reason;
    const res = await fetch(`${API_URL}/${record.name}`, { method: 'PUT', headers: { 'Authorization': TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (res.ok) { alert("Xác nhận thành công!"); loadEmployeeData(); }
  };

  const handleEvaluateEmp = async (record, status, reason, actualDate) => {
    try {
      // 1. Chốt bản ghi cũ
      const payloadUpdate = { 
        danh_gia: status, 
        trang_thai: 'Đã hoàn thiện',
        thuc_te: actualDate // 🟢 LƯU NGÀY THỰC TẾ NHÂN VIÊN NHẬP
      };
      if (status === 'NG') payloadUpdate.ly_do_ng2 = reason;

      await fetch(`${API_URL}/${record.name}`, { method: 'PUT', headers: { 'Authorization': TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(payloadUpdate) });

      // 2. Nếu NG -> Tạo bản ghi mới thừa kế
      if (status === 'NG') {
        const payloadNew = { ngay: record.ngay, ma_nv1: record.ma_nv1, ten_nv1: record.ten_nv1, vi_tri: record.vi_tri, van_de: reason, trang_thai: 'Chờ leader phản hồi' };
        await fetch(API_URL, { method: 'POST', headers: { 'Authorization': TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(payloadNew) });
      }
      alert("Đã gửi đánh giá!"); loadEmployeeData();
    } catch (e) {}
  };

  // --- HIỂN THỊ ---
  if (isCheckingRole) return <div className="h-screen flex items-center justify-center text-slate-400 animate-pulse">Đang đồng bộ quyền...</div>;

  if (roleMode === 'employee') {
    return (
      <div className="flex flex-col h-full bg-slate-100 font-sans">
        <div className="bg-white p-3 border-b flex justify-between items-center shadow-sm">
           <span className="text-xs font-black text-slate-600 uppercase">Tháng kiểm tra</span>
           <select value={filterMonth} onChange={e => setFilterMonth(parseInt(e.target.value))} className="border border-blue-200 rounded p-1.5 text-xs font-bold bg-white text-blue-700 outline-none">
             {[...Array(12)].map((_, i) => <option key={i+1} value={i+1}>Tháng {i+1}</option>)}
           </select>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-20">
          {empRecords.map(record => <RecordCard key={record.name} record={record} onConfirm={handleConfirmEmp} onEvaluate={handleEvaluateEmp} />)}
        </div>
      </div>
    );
  }

  // Giao diện Manager
  return (
    <div className="flex flex-col h-full bg-slate-100 font-sans text-slate-800">
      <div className="flex flex-1 p-4 gap-4 overflow-hidden w-full">
        {/* Sidebar Manager */}
        <div className="w-72 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden shrink-0">
          <div className="p-3 bg-slate-50 border-b flex justify-between items-center gap-2">
            <span className="text-[11px] font-black text-slate-700 uppercase">Lịch sử phòng ban</span>
            <select value={filterMonth} onChange={e => { setFilterMonth(parseInt(e.target.value)); setSelectedEmpId(null); }} className="border border-blue-200 rounded p-1 text-xs font-bold bg-white text-blue-700 outline-none cursor-pointer">
              {[...Array(12)].map((_, i) => <option key={i+1} value={i+1}>Tháng {i+1}</option>)}
            </select>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {sidebarItems.map(emp => (
              <div key={emp.ma_nv1} onClick={() => setSelectedEmpId(emp.ma_nv1)} className={`p-3 bg-white border rounded-lg cursor-pointer transition-all ${selectedEmpId === emp.ma_nv1 ? 'border-blue-500 bg-blue-50' : 'border-slate-100 hover:border-blue-400'}`}>
                <div className="flex justify-between items-center"><p className="text-xs font-bold text-slate-700 truncate">{emp.ten_nv1}</p><span className="bg-red-50 text-red-600 font-black text-[10px] px-2 py-0.5 rounded-full">{emp.count}</span></div>
                <span className="text-[10px] text-blue-600 font-bold">{emp.ma_nv1}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Khối phải Manager */}
        <div className="flex-1 bg-white rounded-xl shadow-lg border border-slate-200 flex flex-col overflow-hidden">
          {selectedEmpId ? (
            <div className="flex flex-col h-full">
              <div className="p-4 border-b flex justify-between items-center bg-white shadow-sm z-10">
                <h2 className="text-lg font-black uppercase">{groupedData[selectedEmpId]?.ten_nv1}</h2>
                <button onClick={() => setSelectedEmpId(null)} className="text-xs font-bold bg-slate-100 text-slate-600 px-4 py-2 rounded-lg border border-slate-200">QUAY LẠI BẢNG NHẬP</button>
              </div>
              <div className="flex-1 overflow-auto p-4 space-y-4 bg-slate-50/50">
                {inlineRecords.map((record, idx) => {
                  const isLocked = ['Chờ nhân viên xác nhận', 'Chờ nhân viên đánh giá', 'Đã hoàn thiện'].includes(record.trang_thai);
                  return (
                    <div key={record.name} className={`bg-white rounded-xl border shadow-sm ${isLocked ? 'opacity-90' : 'border-blue-300'}`}>
                      <div className="px-4 py-3 border-b flex justify-between items-center bg-slate-50 rounded-t-xl">
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded border ${isLocked ? 'bg-slate-100 text-slate-400' : 'bg-blue-100 text-blue-700'}`}>{record.trang_thai}</span>
                        <button onClick={() => handleUpdateInlineRecord(idx)} disabled={isLocked || updatingRecordId === record.name} className={`px-4 py-1.5 rounded text-xs font-bold ${isLocked ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-amber-500 text-white hover:bg-amber-600'}`}>CẬP NHẬT</button>
                      </div>
                      <div className="p-4 grid grid-cols-2 gap-6">
                        <div className="space-y-4">
                           <label className="block text-[10px] font-bold text-slate-500 uppercase">Vị trí & Vấn đề</label>
                           <input type="text" value={record.vi_tri || ''} disabled={isLocked} onChange={e => handleInlineChange(idx, 'vi_tri', e.target.value)} className="w-full border rounded p-2 text-sm bg-white outline-none focus:ring-1 ring-blue-500 disabled:bg-slate-100" />
                           <textarea rows={2} value={record.van_de || ''} disabled={isLocked} onChange={e => handleInlineChange(idx, 'van_de', e.target.value)} className="w-full border rounded p-2 text-sm bg-white outline-none resize-none focus:ring-1 ring-blue-500 disabled:bg-slate-100" />
                        </div>
                        <div className="bg-slate-50 p-3 rounded-lg border space-y-3">
                           <label className="block text-[10px] font-bold text-slate-500 uppercase">Leader Xử Lý</label>
                           <input type="text" placeholder="Mã NV Leader..." value={record.ma_ld || ''} disabled={isLocked} onChange={e => handleInlineChange(idx, 'ma_ld', e.target.value)} className="w-full border rounded p-2 text-sm bg-white outline-none font-bold text-blue-700 uppercase disabled:bg-slate-100" />
                           <div className="grid grid-cols-2 gap-2">
                              <input type="date" value={record.han_dinh || ''} disabled={isLocked} onChange={e => handleInlineChange(idx, 'han_dinh', e.target.value)} className="w-full border rounded p-1.5 text-xs text-red-600 disabled:bg-slate-100" />
                              <div className="p-1.5 border rounded bg-slate-200 text-slate-500 text-[10px] flex items-center justify-center font-bold">NV SẼ NHẬP THỰC TẾ</div>
                           </div>
                           <textarea rows={2} placeholder="Biện pháp khắc phục..." value={record.bien_phap || ''} disabled={isLocked} onChange={e => handleInlineChange(idx, 'bien_phap', e.target.value)} className="w-full border rounded p-2 text-sm bg-white outline-none resize-none disabled:bg-slate-100" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col animate-in fade-in">
              {/* Bảng nhập nhanh ở trạng thái manager (Giữ logic ban đầu bạn gõ nhanh) */}
              <div className="p-5 border-b flex justify-between items-center bg-white shadow-sm z-10"><h2 className="text-lg font-black uppercase border-l-4 border-blue-600 pl-3">Nhập lỗi nhanh phòng ban</h2></div>
              <div className="flex-1 overflow-auto bg-slate-50/30 pb-20">
                <table className="w-full border-collapse">
                  <thead className="sticky top-0 z-10 bg-slate-100"><tr className="text-[10px] font-bold border-b">
                    <th className="p-3 w-10 text-center">STT</th><th className="p-3 text-left w-32">Ngày</th><th className="p-3 text-left">Nhân viên</th><th className="p-3 text-left">Vị trí</th><th className="p-3 text-left">Vấn đề</th><th className="p-3 text-center w-20">Lưu</th>
                  </tr></thead>
                  <tbody>
                    {tableRows.map((row, index) => (
                      <tr key={row.tempId} className="hover:bg-blue-50/30 border-b">
                        <td className="p-3 text-center text-[10px]">{index + 1}</td>
                        <td className="p-2"><input type="date" value={row.ngay} onChange={e => setTableRows(tableRows.map(r => r.tempId === row.tempId ? { ...r, ngay: e.target.value } : r))} className="w-full bg-white border rounded p-1 text-xs" /></td>
                        <td className="p-2"><div className="flex flex-col"><span className="text-[10px] font-black">{row.ten_nv1}</span><span className="text-[9px] text-blue-600">{row.ma_nv1}</span></div></td>
                        <td className="p-2 relative"><input type="text" value={row.vi_tri} onChange={e => setTableRows(tableRows.map(r => r.tempId === row.tempId ? { ...r, vi_tri: e.target.value } : r))} onFocus={() => { fetchHangMucForEmployee(row.ma_nv1); setActiveDropdown(row.tempId); }} onBlur={() => setActiveDropdown(null)} className="w-full bg-white border rounded p-1.5 text-xs outline-none focus:ring-1 ring-blue-500" />
                          {activeDropdown === row.tempId && employeeHangMucCache[row.ma_nv1]?.length > 0 && (
                            <ul className="absolute z-50 w-full bg-white border shadow-xl rounded-md mt-1 max-h-40 overflow-y-auto left-0 top-full">
                              {employeeHangMucCache[row.ma_nv1].map((hm, idx) => (
                                <li key={idx} onMouseDown={(e) => { e.preventDefault(); setTableRows(tableRows.map(r => r.tempId === row.tempId ? { ...r, vi_tri: hm } : r)); setActiveDropdown(null); }} className="px-3 py-2 text-xs hover:bg-blue-50 cursor-pointer border-b last:border-none">{hm}</li>
                              ))}
                            </ul>
                          )}
                        </td>
                        <td className="p-2"><input type="text" value={row.van_de} onChange={e => setTableRows(tableRows.map(r => r.tempId === row.tempId ? { ...r, van_de: e.target.value } : r))} className="w-full bg-white border rounded p-1.5 text-xs outline-none focus:ring-1 ring-blue-500" /></td>
                        <td className="p-2 text-center">
                           <button onClick={() => handleSaveNewRow(row.tempId)} className="p-2 rounded bg-blue-600 text-white shadow-md active:scale-90 transition-all font-bold text-xs uppercase">Gửi</button>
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

export default BangGhiChepDaoTaoYThuc;