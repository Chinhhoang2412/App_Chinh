import React, { useState, useEffect } from 'react';

const BASE_URL = "https://apps.htmp.vn:444";
const MASTER_API_URL = `${BASE_URL}/api/resource/QL Hang muc tren cao`;

// 🟢 FIX LỖI: Bỏ "= []" ở allStaff và masterHangMuc để tránh vòng lặp vô hạn
const ModelQuanLyHangMucTrenCao = ({ isOpen, onClose, boPhan, token, allStaff, masterHangMuc }) => {
  const [listNv, setListNv] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedNv, setSelectedNv] = useState(null); 
  const [isSaving, setIsSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // 🟢 State cho Thêm mới NV
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newNvCode, setNewNvCode] = useState('');
  const [filteredNewStaff, setFilteredNewStaff] = useState([]);
  const [tempNewStaff, setTempNewStaff] = useState(null);

  // 🟢 State cho dropdown Hạng Mục
  const [activeHmIdx, setActiveHmIdx] = useState(null);
  const [filteredHm, setFilteredHm] = useState([]);

  // 🟢 State cho Modal Kho Hạng Mục Chung
  const [localMasterHm, setLocalMasterHm] = useState([]);
  const [showHangMucModal, setShowHangMucModal] = useState(false);
  const [hangMucView, setHangMucView] = useState('list'); 
  const [hmSearchTerm, setHmSearchTerm] = useState('');
  const [newHmData, setNewHmData] = useState({ hang_muc: '', cach_thuc: '' });
  const [isSavingHm, setIsSavingHm] = useState(false);
  const [editingHm, setEditingHm] = useState(null); 

  // 🟢 Đảm bảo an toàn khi masterHangMuc thay đổi
  useEffect(() => {
    setLocalMasterHm(masterHangMuc || []);
  }, [masterHangMuc]);

  const fetchNvMaster = async () => {
    if (!boPhan || !isOpen) return;
    setLoading(true);
    try {
      const filters = encodeURIComponent(JSON.stringify([["bo_phan", "=", boPhan]]));
      const res = await fetch(`${MASTER_API_URL}?filters=${filters}&fields=["name","ma_nv","ten_nv"]&limit_page_length=None`, {
        headers: { 'Authorization': token }
      });
      const json = await res.json();
      setListNv(json.data || []);
    } catch (err) {
      console.error("Lỗi fetch NV master:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
        fetchNvMaster();
        setSearchTerm('');
        setIsAddingNew(false);
        setTempNewStaff(null);
    }
  }, [boPhan, isOpen]);

  const handleSelectNv = async (name) => {
    setLoading(true);
    try {
      const res = await fetch(`${MASTER_API_URL}/${name}`, { headers: { 'Authorization': token } });
      const json = await res.json();
      const dataDoc = json.data;
      if (!dataDoc.hang_muc_bp) dataDoc.hang_muc_bp = [];
      dataDoc.isNew = false;
      setSelectedNv(dataDoc); 
      setIsAddingNew(false);
    } catch (err) {
      alert("Lỗi khi tải chi tiết NV");
    } finally {
      setLoading(false);
    }
  };

 // --- AUTO COMPLETE TÌM NHÂN VIÊN (BẢN GẮN CONSOLE.LOG ĐỂ DEBUG) ---
  const handleNewStaffInput = (val) => {
    setNewNvCode(val.toUpperCase());
    setTempNewStaff(null);

    console.log("==========================================");
    console.log("1. CHỮ BẠN VỪA GÕ:", val);
    console.log("2. BỘ PHẬN ĐANG XEM (boPhan):", boPhan);
    console.log("3. TỔNG SỐ NHÂN VIÊN TRONG ALLSTAFF:", allStaff ? allStaff.length : "allStaff bị rỗng/undefined!");

    if (val.length > 1) {
      const keyword = val.toLowerCase();
      const currentDept = (boPhan || '').trim().toLowerCase(); 

      const suggestions = (allStaff || []).filter(s => {
          const ma = (s.ma_nv || s.manv || '').toLowerCase();
          const ten = (s.ho_va_ten || s.ho_ten || s.tennv || s.ten_nv || '').toLowerCase();
          const bp = (s.bo_phan || s.bophan || s.phong_ban || '').trim().toLowerCase();
          
          const isMatchDept = !currentDept || bp === currentDept; 
          const isMatchKeyword = ma.includes(keyword) || ten.includes(keyword);

          // NẾU KHỚP TỪ KHÓA MÀ KHÔNG KHỚP BỘ PHẬN, LOG RA ĐỂ BẮT BỆNH
          if (isMatchKeyword && !isMatchDept) {
             console.warn(`=> Bỏ qua NV: [${s.ma_nv}] ${s.ho_va_ten} | Lý do: Lệch bộ phận (NV của: '${s.bo_phan}', Đang xem: '${boPhan}')`);
          }

          return isMatchKeyword && isMatchDept;
      }).slice(0, 10); 
      
      console.log("4. KẾT QUẢ GỢI Ý ĐƯỢC TÌM THẤY:", suggestions);
      setFilteredNewStaff(suggestions);
    } else {
      setFilteredNewStaff([]);
    }
  };

  const handleClickAddNew = () => {
    setIsAddingNew(true); 
    setNewNvCode(''); 
    setTempNewStaff(null); 
    setFilteredNewStaff([]);
    setSelectedNv({ isNew: true, ma_nv: '', ten_nv: '', bo_phan: boPhan, hang_muc_bp: [] });
  };

  // --- AUTO COMPLETE HẠNG MỤC ---
  const handleHangMucInput = (index, value) => {
    const newArr = [...selectedNv.hang_muc_bp];
    newArr[index].hang_muc = value;
    setSelectedNv({ ...selectedNv, hang_muc_bp: newArr });

    setActiveHmIdx(index);
    if (value.trim()) {
      const suggestions = localMasterHm.filter(hm => hm.hang_muc.toLowerCase().includes(value.toLowerCase()));
      setFilteredHm(suggestions);
    } else {
      setFilteredHm(localMasterHm); 
    }
  };

  const handleSelectHangMuc = (index, hmObj) => {
    const isDuplicate = selectedNv.hang_muc_bp.some((row, i) => i !== index && row.hang_muc === hmObj.hang_muc);
    if (isDuplicate) {
      alert("Hạng mục này đã tồn tại trong danh sách của nhân viên này!");
      setActiveHmIdx(null);
      return;
    }
    const newArr = [...selectedNv.hang_muc_bp];
    newArr[index].hang_muc = hmObj.hang_muc;
    newArr[index].cach_thuc = hmObj.cach_thuc || '';
    setSelectedNv({ ...selectedNv, hang_muc_bp: newArr });
    setActiveHmIdx(null); 
  };

  const handleUpdateRow = (index, field, value) => {
    const updatedRows = [...selectedNv.hang_muc_bp];
    updatedRows[index][field] = value;
    setSelectedNv({ ...selectedNv, hang_muc_bp: updatedRows });
  };

  const handleAddRow = () => setSelectedNv({ ...selectedNv, hang_muc_bp: [...selectedNv.hang_muc_bp, { hang_muc: '', cach_thuc: '' }] });
  const handleDeleteRow = (index) => setSelectedNv({ ...selectedNv, hang_muc_bp: selectedNv.hang_muc_bp.filter((_, i) => i !== index) });

  // --- LƯU CẤU HÌNH NHÂN VIÊN ---
  const handleSaveMaster = async () => {
    if (!selectedNv) return;
    if (selectedNv.isNew && (!tempNewStaff || !selectedNv.ma_nv)) return alert("Vui lòng gõ và chọn một nhân viên hợp lệ từ danh sách gợi ý!");
    if (selectedNv.isNew && listNv.some(nv => nv.ma_nv === selectedNv.ma_nv)) return alert("Nhân viên này đã được cấu hình hạng mục. Vui lòng tìm ở ngoài và ấn Sửa!");
    
    const hasEmpty = selectedNv.hang_muc_bp.some(r => !r.hang_muc.trim());
    if (hasEmpty) return alert("Vui lòng không để trống tên hạng mục!");

    setIsSaving(true);
    try {
      const url = selectedNv.isNew ? MASTER_API_URL : `${MASTER_API_URL}/${selectedNv.name}`;
      const method = selectedNv.isNew ? 'POST' : 'PUT';
      const bodyData = selectedNv.isNew 
        ? { ma_nv: selectedNv.ma_nv, ten_nv: selectedNv.ten_nv, bo_phan: selectedNv.bo_phan, hang_muc_bp: selectedNv.hang_muc_bp }
        : { hang_muc_bp: selectedNv.hang_muc_bp };

      const res = await fetch(url, { method, headers: { 'Authorization': token, 'Content-Type': 'application/json' }, body: JSON.stringify(bodyData) });
      if (res.ok) {
        alert(selectedNv.isNew ? "Thêm mới nhân viên thành công!" : "Lưu cấu hình thành công!");
        setSelectedNv(null); 
        fetchNvMaster();
      } else {
        const err = await res.json();
        alert(`Lỗi khi lưu dữ liệu: ${err.exception || 'Vui lòng thử lại.'}`);
      }
    } catch (err) {
      alert("Lỗi kết nối máy chủ");
    } finally { 
      setIsSaving(false); 
    }
  };

  // --- LƯU KHO HẠNG MỤC CHUNG ---
  const handleSaveHangMucChung = async () => {
    if (!newHmData.hang_muc.trim()) return alert("Vui lòng nhập tên hạng mục!");
    setIsSavingHm(true);
    try {
      const isEdit = !!editingHm;
      const url = isEdit ? `${BASE_URL}/api/resource/QL hang muc/${encodeURIComponent(editingHm.name)}` : `${BASE_URL}/api/resource/QL hang muc`;
      const res = await fetch(url, { method: isEdit ? 'PUT' : 'POST', headers: { 'Authorization': token, 'Content-Type': 'application/json' }, body: JSON.stringify(newHmData) });
      if (res.ok) {
        alert(isEdit ? "Cập nhật hạng mục thành công!" : "Tạo hạng mục mới thành công!");
        const updatedRes = await fetch(`${BASE_URL}/api/resource/QL hang muc?fields=["name","hang_muc","cach_thuc"]&limit_page_length=None`, { headers: { 'Authorization': token } });
        const newList = await updatedRes.json();
        setLocalMasterHm(newList.data || []);
        setHangMucView('list'); setEditingHm(null); setNewHmData({ hang_muc: '', cach_thuc: '' });
      } else alert("Lỗi lưu hạng mục chung");
    } catch (e) {
      alert("Lỗi kết nối");
    } finally { 
      setIsSavingHm(false); 
    }
  };

  const displayConfigs = listNv.filter(item => {
    const keyword = searchTerm.toLowerCase();
    return (item.ma_nv && item.ma_nv.toLowerCase().includes(keyword)) || (item.ten_nv && item.ten_nv.toLowerCase().includes(keyword));
  });

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[200] p-4">
        {selectedNv ? (
          // ================= LỚP 2: MODAL SỬA/THÊM HẠNG MỤC NV =================
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl flex flex-col max-h-[95vh] animate-in zoom-in-95 duration-200">
            <div className={`p-4 text-white font-bold flex justify-between items-center rounded-t-2xl shrink-0 ${selectedNv.isNew ? 'bg-green-600' : 'bg-blue-700'}`}>
              <h2 className="text-lg uppercase">{selectedNv.isNew ? "Thêm NV & Hạng Mục Mới" : `Sửa Hạng Mục: ${selectedNv.ma_nv} - ${selectedNv.ten_nv}`}</h2>
              <button onClick={() => setSelectedNv(null)} className="text-2xl leading-none hover:text-red-200">&times;</button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 space-y-6 bg-slate-50/50">
              {/* Box 1: Thông tin NV */}
              <div className="bg-white p-4 rounded-xl border shadow-sm relative z-40">
                <label className="text-[10px] font-black text-gray-500 uppercase mb-2 block tracking-widest">1. Thông tin Nhân Viên</label>
                {selectedNv.isNew ? (
                  <div className="relative w-full flex flex-col md:flex-row gap-3">
                    <div className="relative flex-1">
                      <input 
                        type="text" placeholder="Nhập mã hoặc tên NV..." value={newNvCode} 
                        onChange={(e) => handleNewStaffInput(e.target.value)}
                        className="w-full border-2 rounded-lg p-3 outline-none focus:border-blue-500 font-black text-blue-800 uppercase bg-white shadow-inner"
                      />
                      {filteredNewStaff.length > 0 && (
                        <div className="absolute left-0 right-0 top-full mt-1 bg-white border shadow-2xl max-h-48 overflow-y-auto rounded-lg z-50">
                          {filteredNewStaff.map((staff, i) => (
                            <div key={i} className="p-3 hover:bg-blue-50 cursor-pointer text-sm border-b" onMouseDown={(e) => {
                                e.preventDefault(); 
                                setTempNewStaff(staff); 
                                setNewNvCode(staff.ma_nv || staff.manv); 
                                setFilteredNewStaff([]);
                                setSelectedNv({ ...selectedNv, ma_nv: staff.ma_nv || staff.manv, ten_nv: staff.ho_va_ten || staff.ho_ten || staff.ten_nv || '' });
                            }}>
                              <strong className="text-blue-800">{staff.ma_nv || staff.manv}</strong> - <span className="text-gray-600">{staff.ho_va_ten || staff.ho_ten || staff.ten_nv}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    {tempNewStaff && (
                      <div className="flex-1 bg-blue-50 border-2 border-blue-100 rounded-lg p-3 flex items-center shadow-sm">
                        <span className="font-bold text-blue-900 uppercase">👤 {selectedNv.ten_nv}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col md:flex-row gap-3">
                    <div className="flex-1 bg-gray-100 border-2 border-gray-200 rounded-lg p-3 flex items-center shadow-inner cursor-not-allowed">
                        <span className="font-bold text-gray-500 uppercase">{selectedNv.ma_nv}</span>
                    </div>
                    <div className="flex-[2] bg-blue-50 border-2 border-blue-100 rounded-lg p-3 flex items-center shadow-sm">
                        <span className="font-bold text-blue-900 uppercase">👤 {selectedNv.ten_nv}</span>
                        <span className="ml-2 text-xs font-semibold text-amber-600 bg-amber-100 px-2 py-0.5 rounded">{boPhan}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Box 2: Bảng Hạng Mục */}
              <div className="border rounded-xl shadow-sm relative z-30">
                <div className="bg-gray-100 p-3 flex flex-wrap gap-2 justify-between items-center border-b rounded-t-xl">
                  <h3 className="font-bold text-gray-700 text-sm">2. Danh sách Hạng mục trên cao</h3>
                  <div className="flex gap-2">
                    <button onClick={() => { setHangMucView('list'); setShowHangMucModal(true); }} className="bg-amber-500 text-white px-4 py-1.5 rounded-lg shadow-sm text-xs font-bold hover:bg-amber-600 transition active:scale-95 flex items-center gap-1">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/></svg> Quản Lý Kho Hạng Mục Chung
                    </button>
                    <button onClick={handleAddRow} className="bg-blue-500 text-white px-4 py-1.5 rounded-lg shadow-sm text-xs font-bold hover:bg-blue-600 transition active:scale-95">
                        + Thêm Hạng Mục NV
                    </button>
                  </div>
                </div>
                <div className="p-3 bg-white space-y-2 rounded-b-xl">
                  {selectedNv.hang_muc_bp.map((row, idx) => (
                    <div key={idx} className={`flex gap-3 items-start relative ${activeHmIdx === idx ? 'z-50' : 'z-10'}`}>
                      <div className="w-6 pt-2 text-center text-gray-400 font-bold text-xs">{idx + 1}</div>
                      
                      <div className="flex-1 relative">
                         <input 
                            placeholder="Tìm & chọn hạng mục..." 
                            value={row.hang_muc || ''} 
                            onChange={(e) => handleHangMucInput(idx, e.target.value)}
                            onFocus={() => { setActiveHmIdx(idx); setFilteredHm(localMasterHm); }}
                            onBlur={() => setTimeout(() => setActiveHmIdx(null), 200)} 
                            className="w-full border-2 border-gray-200 rounded-lg p-2.5 text-sm font-bold text-gray-700 outline-none focus:border-blue-500"
                         />
                         {activeHmIdx === idx && filteredHm.length > 0 && (
                            <div className="absolute z-50 left-0 right-0 top-[105%] bg-white border border-gray-200 shadow-2xl max-h-48 overflow-y-auto rounded-lg">
                              {filteredHm.map((hm, i) => (
                                <div key={i} className="p-3 hover:bg-blue-50 cursor-pointer text-sm border-b flex flex-col gap-1" onMouseDown={(e) => { e.preventDefault(); handleSelectHangMuc(idx, hm); }}>
                                  <strong className="text-blue-800">{hm.hang_muc}</strong>
                                  <span className="text-[10px] text-gray-500 truncate">{hm.cach_thuc}</span>
                                </div>
                              ))}
                            </div>
                         )}
                      </div>
                      
                      <input 
                        placeholder="Cách thức kiểm tra..." 
                        value={row.cach_thuc || ''} 
                        onChange={(e) => handleUpdateRow(idx, 'cach_thuc', e.target.value)}
                        className="flex-1 border-2 border-gray-100 rounded-lg p-2.5 text-sm outline-none focus:border-blue-500 bg-gray-50"
                      />
                      
                      <button onClick={() => handleDeleteRow(idx)} className="bg-red-50 text-red-500 w-10 h-10 flex items-center justify-center rounded-lg border border-red-100 hover:bg-red-100 shrink-0 font-bold text-lg">×</button>
                    </div>
                  ))}
                  {selectedNv.hang_muc_bp.length === 0 && <p className="text-center text-gray-400 text-sm py-6 italic border-2 border-dashed rounded-xl">Chưa có hạng mục nào.</p>}
                </div>
              </div>
            </div>

            <div className="p-4 bg-gray-50 border-t rounded-b-2xl flex gap-4 shrink-0">
              <button onClick={() => setSelectedNv(null)} className="flex-1 py-3 font-bold text-gray-500 bg-white border-2 border-gray-200 rounded-xl hover:bg-gray-100 transition active:scale-95">Quay Lại</button>
              <button onClick={handleSaveMaster} disabled={isSaving} className={`flex-[2] py-3 font-black text-white rounded-xl shadow-lg transition active:scale-95 ${selectedNv.isNew ? 'bg-green-600 hover:bg-green-700 shadow-green-200' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-200'} disabled:opacity-70`}>
                {isSaving ? "ĐANG LƯU..." : (selectedNv.isNew ? "LƯU THÊM MỚI" : "LƯU THAY ĐỔI")}
              </button>
            </div>
          </div>
        ) : (
          // ================= LỚP 1: MODAL DANH SÁCH NHÂN VIÊN ĐÃ CẤU HÌNH =================
          <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in duration-200">
            <div className="bg-blue-800 p-5 text-white font-bold flex justify-between items-center shrink-0">
              <h2 className="text-xl tracking-tight uppercase">Cấu Hình Hạng Mục Trên Cao</h2>
              <button onClick={onClose} className="text-3xl leading-none opacity-80 hover:opacity-100 hover:text-red-300 transition-colors">&times;</button>
            </div>

            <div className="p-4 bg-white border-b flex flex-col md:flex-row gap-4 items-center shrink-0 shadow-sm z-10">
              <div className="bg-blue-50 text-blue-800 px-4 py-2.5 rounded-xl font-bold text-sm whitespace-nowrap w-full md:w-auto text-center border border-blue-100">
                  <span className="opacity-70 font-normal">Bộ phận:</span> {boPhan}
              </div>
              <div className="flex-1 w-full relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
                <input 
                  type="text" 
                  placeholder="Tìm theo Mã NV hoặc Tên NV..." 
                  className="w-full border-2 border-gray-200 rounded-xl py-2.5 pl-10 pr-4 outline-none focus:border-blue-500 font-medium text-sm transition-all" 
                  value={searchTerm} 
                  onChange={e => setSearchTerm(e.target.value)} 
                />
              </div>
              <button onClick={handleClickAddNew} className="w-full md:w-auto bg-green-600 text-white px-6 py-2.5 rounded-xl font-black text-sm shadow-lg shadow-green-200 hover:bg-green-700 active:scale-95 transition-all flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg> THÊM NV MỚI
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1 bg-slate-50">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 text-blue-600">
                   <svg className="w-10 h-10 animate-spin mb-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                   <span className="font-bold text-sm uppercase tracking-widest opacity-80">Đang lấy dữ liệu...</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {displayConfigs.length > 0 ? (
                    displayConfigs.map(item => (
                      <div key={item.name} onClick={() => handleSelectNv(item.name)} className="bg-white border-2 border-transparent p-4 rounded-2xl shadow-sm cursor-pointer hover:border-blue-400 hover:shadow-md transition-all group flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-700 font-black flex items-center justify-center text-xs border border-blue-100 shrink-0 uppercase">5S</div>
                          <div className="flex flex-col">
                            <span className="font-black text-blue-900 text-sm leading-tight uppercase group-hover:text-blue-600 transition-colors">{item.ten_nv}</span>
                            <div className="flex items-center gap-2 mt-1"><span className="text-[10px] font-bold bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">{item.ma_nv}</span></div>
                          </div>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7"/></svg>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-1 md:col-span-2 text-center py-20">
                      <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-gray-100"><span className="text-3xl">🔍</span></div>
                      <p className="text-gray-500 font-bold text-base">Không tìm thấy nhân sự</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ================= LỚP 3: MODAL QUẢN LÝ KHO HẠNG MỤC CHUNG ================= */}
      {showHangMucModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[300] p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in duration-200">
            <div className="bg-amber-600 p-4 text-white flex justify-between items-center shrink-0">
              <h2 className="font-bold text-lg tracking-tight flex items-center gap-2">
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>
                 Quản Lý Kho Hạng Mục Chung
              </h2>
              <button onClick={() => setShowHangMucModal(false)} className="text-2xl leading-none hover:text-amber-200">&times;</button>
            </div>

            {hangMucView === 'list' ? (
              <div className="flex flex-col flex-1 overflow-hidden">
                <div className="p-4 border-b flex gap-3 bg-gray-50 shrink-0">
                  <input type="text" placeholder="🔍 Tìm kiếm hạng mục..." value={hmSearchTerm} onChange={e => setHmSearchTerm(e.target.value)} className="border-2 border-gray-200 p-2.5 rounded-lg flex-1 outline-none focus:border-amber-500 text-sm"/>
                  <button onClick={() => { setEditingHm(null); setNewHmData({ hang_muc: '', cach_thuc: '' }); setHangMucView('create'); }} className="bg-green-600 text-white px-5 rounded-lg font-black text-sm hover:bg-green-700 shadow-md active:scale-95 transition-all flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg> Tạo Mới
                  </button>
                </div>
                <div className="overflow-y-auto p-4 space-y-3 flex-1">
                  {localMasterHm.filter(hm => hm.hang_muc.toLowerCase().includes(hmSearchTerm.toLowerCase())).map((hm, i) => (
                    <div key={i} onClick={() => { setEditingHm(hm); setNewHmData({ hang_muc: hm.hang_muc, cach_thuc: hm.cach_thuc || '' }); setHangMucView('create'); }} className="border border-gray-200 p-4 rounded-xl bg-white shadow-sm flex flex-col hover:border-amber-500 hover:shadow-md transition-all cursor-pointer group">
                      <div className="flex justify-between items-start">
                        <span className="font-bold text-blue-800 text-base group-hover:text-amber-700">{hm.hang_muc}</span>
                        <span className="text-[10px] bg-amber-50 text-amber-600 px-2 py-1 rounded font-bold opacity-0 group-hover:opacity-100 transition-opacity">CHỈNH SỬA</span>
                      </div>
                      <div className="mt-2 bg-gray-50 p-2 rounded border border-gray-100 text-xs text-gray-600">
                        <span className="font-bold text-gray-400 uppercase text-[10px] block mb-0.5">Cách thức:</span>
                        {hm.cach_thuc || <span className="italic opacity-50">Chưa có mô tả cách thức kiểm tra</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col flex-1 overflow-hidden bg-slate-50/50">
                <div className="p-6 space-y-5 flex-1 overflow-y-auto">
                  <div className="bg-amber-50 text-amber-800 p-3 rounded-lg border border-amber-200 text-xs font-medium mb-2">Hạng mục sửa hoặc tạo ở đây sẽ được cập nhật vào kho chung. Tất cả nhân viên đều có thể sử dụng.</div>
                  <div>
                    <label className="font-bold text-[10px] text-gray-500 uppercase tracking-widest block mb-1">Tên hạng mục <span className="text-red-500">*</span></label>
                    <input type="text" placeholder="VD: Đỉnh máy ép..." value={newHmData.hang_muc} onChange={e => setNewHmData({...newHmData, hang_muc: e.target.value})} className="w-full border-2 border-gray-200 p-3 rounded-lg outline-none focus:border-amber-500 font-bold text-gray-800"/>
                  </div>
                  <div>
                    <label className="font-bold text-[10px] text-gray-500 uppercase tracking-widest block mb-1">Cách thức thực hiện</label>
                    <textarea rows={4} placeholder="Mô tả chi tiết cách kiểm tra hạng mục này..." value={newHmData.cach_thuc} onChange={e => setNewHmData({...newHmData, cach_thuc: e.target.value})} className="w-full border-2 border-gray-200 p-3 rounded-lg outline-none focus:border-amber-500 text-sm"/>
                  </div>
                </div>
                <div className="flex gap-3 p-5 bg-white border-t shrink-0">
                  <button onClick={() => setHangMucView('list')} className="flex-1 bg-white border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-50 active:scale-95 transition-all">Quay lại</button>
                  <button onClick={handleSaveHangMucChung} disabled={isSavingHm} className="flex-[2] bg-amber-600 text-white py-3 rounded-xl font-black shadow-lg shadow-amber-200 hover:bg-amber-700 active:scale-95 transition-all disabled:opacity-50">
                    {isSavingHm ? 'ĐANG LƯU...' : editingHm ? 'CẬP NHẬT THAY ĐỔI' : 'LƯU HẠNG MỤC MỚI'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default ModelQuanLyHangMucTrenCao;