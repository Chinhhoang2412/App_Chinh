import React, { useState, useEffect } from 'react';

// --- CẤU HÌNH ---
const BASE_URL = "https://apps.htmp.vn:444"; 
const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";
const DOCTYPE_CONFIG = "QL nhan vien va hang muc"; 
const UPLOAD_TEMP_URL = "https://apps.htmp.vn:445/api/upload-temp-kaizen";
const COMMIT_IMAGE_URL = "https://apps.htmp.vn:445/api/commit-kaizen-image";

const ModelQuanLy10PhutDauNgay = ({ onClose, currentUserBoPhan, masterHangMuc }) => {
  const [loading, setLoading] = useState(false);
  const [configList, setConfigList] = useState([]);
  const [editingConfig, setEditingConfig] = useState(null); 
  const [uploadingRowIdx, setUploadingRowIdx] = useState(null); 
  const [activeHmIdx, setActiveHmIdx] = useState(null);
  const [filteredHm, setFilteredHm] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredNewStaff, setFilteredNewStaff] = useState([]);

  // 🟢 STATE LƯU DANH SÁCH NHÂN VIÊN THEO BỘ PHẬN TỪ API MỚI
  const [deptStaffList, setDeptStaffList] = useState([]);

  // 🟢 STATES QUẢN LÝ KHO HẠNG MỤC CHUNG
  const [localMasterHm, setLocalMasterHm] = useState([]);
  const [showHangMucModal, setShowHangMucModal] = useState(false);
  const [hangMucView, setHangMucView] = useState('list'); 
  const [hmSearchTerm, setHmSearchTerm] = useState('');
  const [newHmData, setNewHmData] = useState({ hang_muc: '', cach_thuc: '' });
  const [isSavingHm, setIsSavingHm] = useState(false);
  const [editingHm, setEditingHm] = useState(null); 

  useEffect(() => {
    setLocalMasterHm(masterHangMuc || []);
  }, [masterHangMuc]);

  useEffect(() => {
    fetchConfigList();
  }, []);

  // 🟢 TỰ ĐỘNG GỌI API LẤY NHÂN VIÊN THEO BỘ PHẬN KHI MỞ MODAL HOẶC ĐỔI BỘ PHẬN
  useEffect(() => {
    if (currentUserBoPhan) {
      fetchActiveEmployees();
    }
  }, [currentUserBoPhan]);

 const fetchActiveEmployees = async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/method/ql_cong_viec_htmp.api.5s1.get_active_employees_by_dept?bo_phan=${encodeURIComponent(currentUserBoPhan)}`, {
        headers: { 'Authorization': TOKEN }
      });
      const result = await res.json();
      
      // 🟢 SỬA LỖI TẠI ĐÂY: Trích xuất dữ liệu từ object "message" của Frappe
      const responseData = result.message ? result.message : result;

      if (responseData.status === "success" || responseData.data) {
        setDeptStaffList(responseData.data || []);
      }
    } catch (e) {
      console.error("Lỗi tải danh sách nhân viên theo bộ phận:", e);
    }
  };

  const getImageUrl = (anh) => {
    if (!anh) return "";
    if (anh.startsWith("http")) return anh;
    const cleanPath = anh.startsWith('/') ? anh : `/${anh}`;
    return `https://apps.htmp.vn:445${cleanPath}`; 
  };

  const fetchConfigList = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/api/resource/${encodeURIComponent(DOCTYPE_CONFIG)}?fields=["name","ma_nv","ten_nv","bo_phan"]&limit_page_length=None`, {
        headers: { 'Authorization': TOKEN }
      });
      const result = await res.json();
      setConfigList(result.data || []);
    } catch (e) {
      alert("Lỗi tải danh sách cấu hình!");
    } finally {
      setLoading(false);
    }
  };

  const handleAddNew = () => {
    setEditingConfig({
      isNew: true,
      ma_nv: '',
      ten_nv: '',
      bo_phan: '',
      hang_muc_ql: Array.from({ length: 5 }, () => ({ hang_muc: '', cach_thuc: '', thoi_gian: '' })),
      table_anh: []
    });
  };

  // 🟢 THAY ĐỔI LOGIC LỌC: Sử dụng mảng deptStaffList và các key ma_nv, ho_va_ten từ API mới
  const handleNewStaffInput = (val) => {
    setEditingConfig({ ...editingConfig, ma_nv: val.toUpperCase(), ten_nv: '', bo_phan: '' });
    if (val.length > 1) {
      const keyword = val.toLowerCase();
      const suggestions = deptStaffList
        .filter(s => {
          const ma = (s.ma_nv || '').toLowerCase();
          const ten = (s.ho_va_ten || '').toLowerCase();
          return ma.includes(keyword) || ten.includes(keyword);
        })
        .slice(0, 10); 
      setFilteredNewStaff(suggestions);
    } else {
      setFilteredNewStaff([]);
    }
  };

  const openEditConfig = async (docName) => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/api/resource/${encodeURIComponent(DOCTYPE_CONFIG)}/${docName}`, {
        headers: { 'Authorization': TOKEN }
      });
      const result = await res.json();
      const dataDoc = result.data;
      if (!dataDoc.hang_muc_ql) dataDoc.hang_muc_ql = [];
      if (!dataDoc.table_anh) dataDoc.table_anh = [];
      
      setEditingConfig(dataDoc);
    } catch (e) {
      alert("Lỗi tải chi tiết cấu hình!");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = async () => {
    if (!editingConfig || !editingConfig.ma_nv) return alert("Vui lòng nhập Mã Nhân Viên!");

    const rawMaNv = String(editingConfig.ma_nv).split(' - ')[0].trim();

    if (editingConfig.isNew) {
      const isExist = configList.some(c => c.ma_nv === rawMaNv);
      if (isExist) {
        return alert("Nhân viên này đã có bảng tiêu chuẩn! Vui lòng tìm kiếm ở ngoài và ấn Sửa thay vì Thêm mới.");
      }
    }

    const hangMucSet = new Set();
    for (let row of editingConfig.hang_muc_ql) {
      if (!row.hang_muc) continue;
      if (hangMucSet.has(row.hang_muc)) {
        return alert(`Lỗi: Hạng mục "${row.hang_muc}" bị trùng lặp trong danh sách! Vui lòng kiểm tra lại.`);
      }
      hangMucSet.add(row.hang_muc);
    }

    setLoading(true);
    try {
      const validHangMucQl = editingConfig.hang_muc_ql.filter(
          row => row.hang_muc && String(row.hang_muc).trim() !== ''
      );

      const bodyData = {
        ma_nv: rawMaNv,
        ten_nv: editingConfig.ten_nv || '',
        bo_phan: editingConfig.bo_phan || '',
        hang_muc_ql: validHangMucQl,
        table_anh: editingConfig.table_anh
      };

      const url = editingConfig.isNew 
        ? `${BASE_URL}/api/resource/${encodeURIComponent(DOCTYPE_CONFIG)}`
        : `${BASE_URL}/api/resource/${encodeURIComponent(DOCTYPE_CONFIG)}/${editingConfig.name}`;
      const method = editingConfig.isNew ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json', 'Authorization': TOKEN },
        body: JSON.stringify(bodyData)
      });

      if (res.ok) {
        alert(editingConfig.isNew ? "Thêm mới thành công!" : "Lưu cấu hình thành công!");
        setEditingConfig(null);
        fetchConfigList(); 
      } else {
        const err = await res.json();
        alert(`Có lỗi xảy ra: ${err.exception?.split(':').pop() || 'Lỗi Server'}`);
      }
    } catch (e) {
      console.error("Lỗi:", e);
      alert("Lỗi mạng khi lưu cấu hình! Chi tiết: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  const openEditHm = (hm) => {
    setEditingHm(hm); 
    setNewHmData({ hang_muc: hm.hang_muc, cach_thuc: hm.cach_thuc || '' });
    setHangMucView('create'); 
  };

  const handleSaveHangMucChung = async () => {
    if (!newHmData.hang_muc.trim()) return alert("Vui lòng nhập tên hạng mục!");
    setIsSavingHm(true);
    try {
      const isEdit = !!editingHm;
      const url = isEdit 
        ? `${BASE_URL}/api/resource/QL hang muc/${encodeURIComponent(editingHm.name)}`
        : `${BASE_URL}/api/resource/QL hang muc`;
      
      const res = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Authorization': TOKEN, 'Content-Type': 'application/json' },
        body: JSON.stringify(newHmData)
      });

      if (res.ok) {
        alert(isEdit ? "Cập nhật hạng mục thành công!" : "Tạo hạng mục mới thành công!");
        const updatedRes = await fetch(`${BASE_URL}/api/resource/QL hang muc?fields=["name","hang_muc","cach_thuc"]&limit_page_length=None`, {
          headers: { 'Authorization': TOKEN }
        });
        const newList = await updatedRes.json();
        setLocalMasterHm(newList.data || []);

        setHangMucView('list');
        setEditingHm(null);
        setNewHmData({ hang_muc: '', cach_thuc: '' });
      } else {
        const err = await res.json();
        alert("Lỗi: " + (err.exception?.split(':').pop() || "Không thể lưu hạng mục"));
      }
    } catch (e) {
      alert("Lỗi kết nối máy chủ");
    } finally {
      setIsSavingHm(false);
    }
  };

  const handleHangMucInput = (index, value) => {
    const newArr = [...editingConfig.hang_muc_ql];
    newArr[index].hang_muc = value;
    setEditingConfig({ ...editingConfig, hang_muc_ql: newArr });

    setActiveHmIdx(index);
    if (value.trim()) {
      const suggestions = localMasterHm.filter(hm => 
        hm.hang_muc.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredHm(suggestions);
    } else {
      setFilteredHm(localMasterHm); 
    }
  };

  const handleSelectHangMuc = (index, selectedHm) => {
    const isDuplicate = editingConfig.hang_muc_ql.some((row, i) => i !== index && row.hang_muc === selectedHm.hang_muc);
    if (isDuplicate) {
      alert("Hạng mục này đã tồn tại trong danh sách của nhân viên này!");
      setActiveHmIdx(null);
      return;
    }
    const newArr = [...editingConfig.hang_muc_ql];
    newArr[index].hang_muc = selectedHm.hang_muc;
    newArr[index].cach_thuc = selectedHm.cach_thuc || '';
    setEditingConfig({ ...editingConfig, hang_muc_ql: newArr });
    setActiveHmIdx(null); 
  };

  const updateHangMucField = (index, field, value) => {
    const newArr = [...editingConfig.hang_muc_ql];
    newArr[index][field] = value;
    setEditingConfig({ ...editingConfig, hang_muc_ql: newArr });
  };
  
  const updateAnhField = (index, value) => {
    const newArr = [...editingConfig.table_anh];
    newArr[index].anh = value;
    setEditingConfig({ ...editingConfig, table_anh: newArr });
  };

  const removeRow = (tableName, index) => {
    const newArr = [...editingConfig[tableName]];
    newArr.splice(index, 1);
    setEditingConfig({ ...editingConfig, [tableName]: newArr });
  };

  const addRow = (tableName, template) => {
    const newArr = [...editingConfig[tableName], template];
    setEditingConfig({ ...editingConfig, [tableName]: newArr });
  };

  const handleUploadImage = async (file, index) => {
    if (!file) return;
    setUploadingRowIdx(index); 
    try {
      const fd = new FormData();
      fd.append("image", file);
      const upRes = await fetch(UPLOAD_TEMP_URL, { method: "POST", body: fd });
      const tempObj = await upRes.json();

      const cmRes = await fetch(COMMIT_IMAGE_URL, {
        method: "POST",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName: tempObj.fileName })
      });
      const finalImg = await cmRes.json();

      const newArr = [...editingConfig.table_anh];
      newArr[index].anh = finalImg.imagePath; 
      setEditingConfig({ ...editingConfig, table_anh: newArr });

    } catch (err) {
      alert("Lỗi khi upload ảnh: " + err.message);
    } finally {
      setUploadingRowIdx(null); 
    }
  };

  // 🟢 MAP TÊN NV: Khớp mã nhân viên dựa trên mảng deptStaffList mới
  // 🟢 MAP TÊN NV VÀ LỌC THEO BỘ PHẬN
  const displayConfigs = configList
    .map(item => {
      const staffInfo = deptStaffList.find(s => s.ma_nv === item.ma_nv) || {};
      return {
        ...item,
        ten_nv: item.ten_nv || staffInfo.ho_va_ten || 'Chưa có tên',
        bo_phan: item.bo_phan || currentUserBoPhan || 'Chưa rõ'
      };
    })
    .filter(item => {
      let isSameBoPhan = true;
      
      if (currentUserBoPhan) {
        // 🟢 Chuẩn hóa dữ liệu: Chuyển tất cả về chữ thường để so sánh an toàn
        const safeItemBoPhan = (item.bo_phan || "").toLowerCase();
        const safeCurrentBoPhan = currentUserBoPhan.toLowerCase();

        // LOGIC NEW MODEL (Cũng áp dụng so sánh bằng chữ thường)
        if (safeCurrentBoPhan === "phòng new model" || safeCurrentBoPhan === "new model") {
          isSameBoPhan = (safeItemBoPhan === "new model" || safeItemBoPhan === "phòng new model");
        } else {
          // LOGIC CHUNG: Đã triệt tiêu sự khác biệt hoa/thường
          isSameBoPhan = (safeItemBoPhan === safeCurrentBoPhan);
        }
      }

      const keyword = searchTerm.toLowerCase();
      const matchesSearch = item.ma_nv.toLowerCase().includes(keyword) || item.ten_nv.toLowerCase().includes(keyword);
      return isSameBoPhan && matchesSearch;
    });

  if (editingConfig) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[201] p-4">
        <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl flex flex-col max-h-[95vh] animate-in zoom-in-95 duration-200">
          
          <div className={`p-4 text-white font-bold flex justify-between items-center rounded-t-2xl shrink-0 ${editingConfig.isNew ? 'bg-green-600' : 'bg-blue-700'}`}>
            <h2 className="text-lg">
              {editingConfig.isNew 
                ? "Thêm Mới Tiêu Chuẩn 5S Cho Nhân Viên" 
                : `Sửa Cấu Hình: ${editingConfig.ma_nv} ${editingConfig.ten_nv ? `- ${editingConfig.ten_nv}` : ''}`}
            </h2>
            <button onClick={() => setEditingConfig(null)} className="text-2xl leading-none hover:text-red-200">&times;</button>
          </div>

          <div className="p-6 overflow-y-auto flex-1 space-y-6 bg-slate-50/50">
            {/* THÔNG TIN NHÂN VIÊN */}
            <div className="bg-white p-4 rounded-xl border shadow-sm relative z-40">
              <label className="text-[10px] font-black text-gray-500 uppercase mb-2 block tracking-widest">1. Chọn Mã Nhân Viên</label>
              <div className="relative w-full flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <input 
                    type="text" 
                    placeholder="Nhập mã nhân viên (VD: HP...)"
                    value={editingConfig.ma_nv || ''} 
                    onChange={(e) => {
                      if (editingConfig.isNew) handleNewStaffInput(e.target.value);
                    }}
                    disabled={!editingConfig.isNew} 
                    className={`w-full border-2 rounded-lg p-3 outline-none focus:border-blue-500 font-black text-blue-800 uppercase transition-all ${!editingConfig.isNew ? 'bg-gray-100 cursor-not-allowed' : 'bg-white shadow-inner'}`}
                  />
                  
                  {/* 🟢 DANH SÁCH GỢI Ý KHI THÊM MỚI */}
                  {editingConfig.isNew && filteredNewStaff.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-200 shadow-2xl max-h-48 overflow-y-auto rounded-lg z-50">
                      {filteredNewStaff.map((staff, i) => (
                        <div 
                          key={i} 
                          className="p-3 hover:bg-blue-50 cursor-pointer text-sm border-b border-gray-50 last:border-0"
                          onMouseDown={(e) => {
                            e.preventDefault(); 
                            
                            const selectedMa = staff.ma_nv || '';
                            const selectedTen = staff.ho_va_ten || '';

                            setEditingConfig({ 
                              ...editingConfig, 
                              ma_nv: `${selectedMa} - ${selectedTen}`, 
                              ten_nv: selectedTen,
                              bo_phan: currentUserBoPhan || ''
                            });
                            
                            setFilteredNewStaff([]); 
                          }}
                        >
                          <strong className="text-blue-800">{staff.ma_nv}</strong> - <span className="text-gray-600">{staff.ho_va_ten}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                {editingConfig.ten_nv && (
                  <div className="flex-1 bg-blue-50 border-2 border-blue-100 rounded-lg p-3 flex items-center shadow-sm">
                    <span className="font-bold text-blue-900 uppercase">👤 {editingConfig.ten_nv}</span>
                    {editingConfig.bo_phan && <span className="ml-2 text-xs font-semibold text-amber-600 bg-amber-100 px-2 py-0.5 rounded"> {editingConfig.bo_phan}</span>}
                  </div>
                )}
              </div>
              {editingConfig.isNew && <p className="text-[10px] text-gray-400 italic mt-2">Gõ mã NV hoặc Tên NV để hệ thống gợi ý danh sách trong bộ phận của bạn.</p>}
            </div>

            {/* BẢNG HẠNG MỤC */}
            <div className="border rounded-xl shadow-sm relative z-30">
              <div className="bg-gray-100 p-3 flex flex-wrap gap-2 justify-between items-center border-b rounded-t-xl">
                <h3 className="font-bold text-gray-700 text-sm">2. Danh sách Hạng mục kiểm tra</h3>
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      setHangMucView('list');
                      setShowHangMucModal(true);
                    }}
                    className="bg-amber-500 text-white px-4 py-1.5 rounded-lg shadow-sm text-xs font-bold hover:bg-amber-600 transition active:scale-95 flex items-center gap-1"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/></svg>
                    Quản Lý Kho Hạng Mục
                  </button>
                  <button 
                    onClick={() => addRow('hang_muc_ql', { hang_muc: '', cach_thuc: '', thoi_gian: '' })}
                    className="bg-blue-500 text-white px-4 py-1.5 rounded-lg shadow-sm text-xs font-bold hover:bg-blue-600 transition active:scale-95"
                  >
                    + Thêm Hạng Mục NV
                  </button>
                </div>
              </div>
              <div className="p-3 bg-white space-y-2 rounded-b-xl">
                {editingConfig.hang_muc_ql.map((row, idx) => (
                  <div key={idx} className={`flex gap-3 items-start relative ${activeHmIdx === idx ? 'z-50' : 'z-10'}`}>
                    <div className="w-6 pt-2 text-center text-gray-400 font-bold text-xs">{idx + 1}</div>
                    
                    <div className="flex-[2] relative">
                      <input 
                        placeholder="Tìm & chọn hạng mục..." 
                        value={row.hang_muc || ''} 
                        onChange={(e) => handleHangMucInput(idx, e.target.value)}
                        onFocus={() => {
                          setActiveHmIdx(idx);
                          setFilteredHm(localMasterHm); 
                        }}
                        onBlur={() => setTimeout(() => setActiveHmIdx(null), 200)} 
                        className="w-full border-2 border-gray-200 rounded-lg p-2.5 text-sm font-bold text-gray-700 outline-none focus:border-blue-500"
                      />
                      {activeHmIdx === idx && filteredHm.length > 0 && (
                        <div className="absolute z-50 left-0 right-0 top-[105%] bg-white border border-gray-200 shadow-2xl max-h-48 overflow-y-auto rounded-lg">
                          {filteredHm.map((hm, i) => (
                            <div 
                              key={i} 
                              className="p-3 hover:bg-blue-50 cursor-pointer text-sm border-b last:border-0 flex flex-col gap-1"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                handleSelectHangMuc(idx, hm);
                              }}
                            >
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
                      onChange={(e) => updateHangMucField(idx, 'cach_thuc', e.target.value)}
                      className="flex-[2] border-2 border-gray-100 rounded-lg p-2.5 text-sm outline-none focus:border-blue-500 bg-gray-50"
                    />

                    <input 
                      type="number"
                      placeholder="Giây" 
                      value={row.thoi_gian || ''} 
                      onChange={(e) => updateHangMucField(idx, 'thoi_gian', e.target.value)}
                      className="w-24 border-2 border-gray-100 rounded-lg p-2.5 text-sm text-center outline-none focus:border-blue-500 bg-gray-50 font-bold"
                    />

                    <button 
                      onClick={() => removeRow('hang_muc_ql', idx)} 
                      className="bg-red-50 text-red-500 w-10 h-10 flex items-center justify-center rounded-lg border border-red-100 hover:bg-red-100 shrink-0 font-bold text-lg"
                    >×</button>
                  </div>
                ))}
                {editingConfig.hang_muc_ql.length === 0 && <p className="text-center text-gray-400 text-sm py-6 italic border-2 border-dashed rounded-xl">Chưa có hạng mục nào được thêm.</p>}
              </div>
            </div>

            {/* BẢNG ẢNH */}
            <div className="border rounded-xl shadow-sm relative z-20">
              <div className="bg-gray-100 p-3 flex justify-between items-center border-b rounded-t-xl">
                <h3 className="font-bold text-gray-700 text-sm">3. Ảnh Tiêu Chuẩn Tham Chiếu (Tuỳ chọn)</h3>
                <button 
                  onClick={() => addRow('table_anh', { anh: '' })}
                  className="bg-blue-500 text-white px-4 py-1.5 rounded-lg shadow-sm text-xs font-bold hover:bg-blue-600 transition active:scale-95"
                >
                  + Thêm Ảnh
                </button>
              </div>
              <div className="p-3 bg-white space-y-3 rounded-b-xl">
                {editingConfig.table_anh.map((row, idx) => (
                  <div key={idx} className="flex gap-4 items-center border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                    <div className="w-6 text-center text-gray-400 font-bold text-xs">{idx + 1}</div>
                    {row.anh ? (
                      <img 
                        src={getImageUrl(row.anh)} alt="preview" 
                        className="w-16 h-16 object-cover rounded-lg border shadow-sm bg-gray-50"
                        onError={(e) => { e.target.src = 'https://via.placeholder.com/64?text=Lỗi'; }}
                      />
                    ) : (
                      <div className="w-16 h-16 bg-gray-50 rounded-lg border border-dashed border-gray-300 flex items-center justify-center text-[10px] text-gray-400 font-medium">Trống</div>
                    )}
                    <div className="flex-1 flex flex-col gap-2">
                      <div className="flex items-center gap-3">
                        <input 
                          type="file" accept="image/*"
                          onChange={(e) => handleUploadImage(e.target.files[0], idx)}
                          className="text-xs file:mr-4 file:py-1.5 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                        />
                        {uploadingRowIdx === idx && (
                          <span className="text-xs font-black text-orange-500 animate-pulse flex items-center gap-1">
                             Đang tải...
                          </span>
                        )}
                      </div>
                      <input 
                        placeholder="Hoặc dán trực tiếp link ảnh vào đây..." 
                        value={row.anh || ''} 
                        onChange={(e) => updateAnhField(idx, e.target.value)}
                        className="w-full border-2 border-gray-100 rounded-lg p-2 text-xs text-gray-600 outline-none focus:border-blue-400 bg-gray-50"
                      />
                    </div>
                    <button 
                      onClick={() => removeRow('table_anh', idx)} 
                      className="bg-red-50 text-red-500 w-10 h-10 flex items-center justify-center rounded-lg border border-red-100 hover:bg-red-100 shrink-0 font-bold text-lg"
                    >×</button>
                  </div>
                ))}
                {editingConfig.table_anh.length === 0 && <p className="text-center text-gray-400 text-sm py-4 italic">Chưa có ảnh nào.</p>}
              </div>
            </div>
          </div>

          <div className="p-4 bg-gray-50 border-t rounded-b-2xl flex gap-4 shrink-0">
            <button onClick={() => setEditingConfig(null)} className="flex-1 py-3 font-bold text-gray-500 bg-white border-2 border-gray-200 rounded-xl hover:bg-gray-100 transition active:scale-95">Hủy Bỏ</button>
            <button onClick={handleSaveConfig} className={`flex-[2] py-3 font-black text-white rounded-xl shadow-lg transition active:scale-95 ${editingConfig.isNew ? 'bg-green-600 hover:bg-green-700 shadow-green-200' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-200'}`}>
              {editingConfig.isNew ? "LƯU THÊM MỚI" : "LƯU THAY ĐỔI"}
            </button>
          </div>
        </div>

        {/* ================= MODAL QUẢN LÝ KHO HẠNG MỤC CHUNG ================= */}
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
                    <input 
                      type="text" 
                      placeholder="🔍 Tìm kiếm hạng mục..." 
                      value={hmSearchTerm} 
                      onChange={e => setHmSearchTerm(e.target.value)} 
                      className="border-2 border-gray-200 p-2.5 rounded-lg flex-1 outline-none focus:border-amber-500 text-sm"
                    />
                    <button 
                      onClick={() => {
                        setEditingHm(null);
                        setNewHmData({ hang_muc: '', cach_thuc: '' });
                        setHangMucView('create');
                      }} 
                      className="bg-green-600 text-white px-5 rounded-lg font-black text-sm hover:bg-green-700 shadow-md active:scale-95 transition-all flex items-center gap-1"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg>
                      Tạo Mới
                    </button>
                  </div>
                  
                  <div className="overflow-y-auto p-4 space-y-3 flex-1">
                    {localMasterHm
                      .filter(hm => hm.hang_muc.toLowerCase().includes(hmSearchTerm.toLowerCase()))
                      .map((hm, i) => (
                        <div 
                          key={i} 
                          onClick={() => openEditHm(hm)}
                          className="border border-gray-200 p-4 rounded-xl bg-white shadow-sm flex flex-col hover:border-amber-500 hover:shadow-md transition-all cursor-pointer group relative"
                        >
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
                    {localMasterHm.filter(hm => hm.hang_muc.toLowerCase().includes(hmSearchTerm.toLowerCase())).length === 0 && (
                      <div className="text-center text-gray-400 py-10 italic">Không tìm thấy hạng mục nào. Bấm "Tạo Mới" để thêm vào kho.</div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col flex-1 overflow-hidden bg-slate-50/50">
                  <div className="p-6 space-y-5 flex-1 overflow-y-auto">
                    <div className="bg-amber-50 text-amber-800 p-3 rounded-lg border border-amber-200 text-xs font-medium mb-2">
                       Hạng mục sửa hoặc tạo ở đây sẽ được cập nhật vào kho chung. Tất cả nhân viên đều có thể sử dụng.
                    </div>
                    <div>
                      <label className="font-bold text-[10px] text-gray-500 uppercase tracking-widest block mb-1">Tên hạng mục <span className="text-red-500">*</span></label>
                      <input 
                        type="text" 
                        placeholder="VD: Góc làm việc, Tủ tài liệu..."
                        value={newHmData.hang_muc} 
                        onChange={e => setNewHmData({...newHmData, hang_muc: e.target.value})} 
                        className="w-full border-2 border-gray-200 p-3 rounded-lg outline-none focus:border-amber-500 font-bold text-gray-800"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-[10px] text-gray-500 uppercase tracking-widest block mb-1">Cách thức kiểm tra / Tiêu chuẩn</label>
                      <textarea 
                        rows={4} 
                        placeholder="Mô tả chi tiết cách kiểm tra hạng mục này..."
                        value={newHmData.cach_thuc} 
                        onChange={e => setNewHmData({...newHmData, cach_thuc: e.target.value})} 
                        className="w-full border-2 border-gray-200 p-3 rounded-lg outline-none focus:border-amber-500 text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3 p-5 bg-white border-t shrink-0">
                    <button onClick={() => setHangMucView('list')} className="flex-1 bg-white border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-50 active:scale-95 transition-all">Quay lại</button>
                    <button 
                      onClick={handleSaveHangMucChung} 
                      disabled={isSavingHm} 
                      className="flex-[2] bg-amber-600 text-white py-3 rounded-xl font-black shadow-lg shadow-amber-200 hover:bg-amber-700 active:scale-95 transition-all disabled:opacity-50"
                    >
                      {isSavingHm ? 'ĐANG LƯU...' : editingHm ? 'CẬP NHẬT THAY ĐỔI' : 'LƯU HẠNG MỤC MỚI'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- GIAO DIỆN DANH SÁCH CẤU HÌNH (MODAL CHA) ---
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[200] p-4">
      <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in duration-200">
        
        {/* HEADER MODAL */}
        <div className="bg-blue-800 p-5 text-white font-bold flex justify-between items-center shrink-0">
          <h2 className="text-xl tracking-tight">Cấu Hình Hạng Mục 5S Nhân Viên</h2>
          <button onClick={onClose} className="text-3xl leading-none opacity-80 hover:opacity-100 hover:text-red-300 transition-colors">&times;</button>
        </div>

        {/* TOOLBAR */}
        <div className="p-4 bg-white border-b flex flex-col md:flex-row gap-4 items-center shrink-0 shadow-sm z-10">
          <div className="bg-blue-50 text-blue-800 px-4 py-2.5 rounded-xl font-bold text-sm whitespace-nowrap w-full md:w-auto text-center border border-blue-100">
            <span className="opacity-70 font-normal">Bộ phận:</span> {currentUserBoPhan || 'Tất cả'}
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

          <button 
            onClick={handleAddNew}
            className="w-full md:w-auto bg-green-600 text-white px-6 py-2.5 rounded-xl font-black text-sm shadow-lg shadow-green-200 hover:bg-green-700 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg>
            THÊM NV MỚI
          </button>
        </div>

        {/* DANH SÁCH NHÂN VIÊN ĐÃ CẤU HÌNH */}
        <div className="p-4 overflow-y-auto flex-1 bg-slate-50">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-blue-600">
               <svg className="w-10 h-10 animate-spin mb-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
               <span className="font-bold text-sm uppercase tracking-widest opacity-80">Đang đồng bộ dữ liệu...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {displayConfigs.length > 0 ? (
                displayConfigs.map(item => (
                  <div 
                    key={item.name} 
                    onClick={() => openEditConfig(item.name)}
                    className="bg-white border-2 border-transparent p-4 rounded-2xl shadow-sm cursor-pointer hover:border-blue-400 hover:shadow-md transition-all group flex items-center justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-700 font-black flex items-center justify-center text-xs border border-blue-100 shrink-0">
                        5S
                      </div>
                      <div className="flex flex-col">
                        <span className="font-black text-blue-900 text-sm leading-tight uppercase group-hover:text-blue-600 transition-colors">
                          {item.ten_nv}
                        </span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] font-bold bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
                            {item.ma_nv}
                          </span>
                          <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">
                            {item.bo_phan}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7"/></svg>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-1 md:col-span-2 text-center py-20">
                  <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-gray-100">
                     <span className="text-3xl">🔍</span>
                  </div>
                  <p className="text-gray-500 font-bold text-base">Không tìm thấy kết quả</p>
                  <p className="text-gray-400 text-xs mt-1">Thử đổi từ khóa hoặc thêm mới nhân viên</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ModelQuanLy10PhutDauNgay;