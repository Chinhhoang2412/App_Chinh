import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import ChitietKz from './ChiTietKz'; 

const CaiTien5S = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // States quản lý Modal Chi Tiết
  const [selectedKzName, setSelectedKzName] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // 🟢 STATES QUẢN LÝ MODAL NÂNG CẤP (CẢI TIẾN HẠNG MỤC)
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedForUpgrade, setSelectedForUpgrade] = useState(null);
  const [upgradeData, setUpgradeData] = useState({ hang_muc: '', bang_nv: [] });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 🟢 STATES QUẢN LÝ TÌM KIẾM HẠNG MỤC TỰ ĐỘNG
  const [masterHangMuc, setMasterHangMuc] = useState([]);
  const [filteredHm, setFilteredHm] = useState([]);
  const [showHmDropdown, setShowHmDropdown] = useState(false);

  const [fromDate, setFromDate] = useState(() => {
    const date = new Date();
    return new Date(date.getFullYear(), date.getMonth(), 1).toISOString().split('T')[0];
  });
  const [toDate, setToDate] = useState(new Date().toISOString().split('T')[0]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const stored = localStorage.getItem('employee');
      if (!stored) return;
      const user = JSON.parse(stored);
      const userDept = user.bo_phan || user.phong_ban;

      const filters = JSON.stringify([
        ["bo_phan", "=", userDept],
        ["ngay", ">=", fromDate],
        ["ngay", "<=", toDate],
        ["hieu_qua", "=", "5S"],
        ["kz_duyet", "=", "Duyệt"] 
      ]);

      const fields = JSON.stringify(["name", "ngay", "ma_nv", "ho_ten", "chu_de", "giam_time"]);
      const url = `https://apps.htmp.vn:444/api/resource/Kaizen?filters=${filters}&fields=${fields}&limit_page_length=None`;

      const res = await fetch(url, {
        method: "GET",
        headers: {
          "Authorization": "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        }
      });

      const result = await res.json();
      if (result.data) setData(result.data);
    } catch (error) {
      toast.error("Lỗi kết nối máy chủ");
    } finally {
      setLoading(false);
    }
  };

  const fetchMasterHangMuc = async () => {
    try {
      const res = await fetch(`https://apps.htmp.vn:444/api/resource/QL hang muc?fields=["name","hang_muc"]&limit_page_length=None`, {
        headers: { "Authorization": "token 422e900aa1fee43:d0cc88ed0f4c948" }
      });
      const data = await res.json();
      if (data.data) {
        setMasterHangMuc(data.data);
      }
    } catch (e) {
      console.error("Lỗi tải danh sách hạng mục", e);
    }
  };

  useEffect(() => {
    fetchData();
    fetchMasterHangMuc();
  }, [fromDate, toDate]);

  const handleRowClick = (name) => {
    setSelectedKzName(name);
    setShowModal(true);
  };

  const handleOpenUpgrade = (e, item) => {
    e.stopPropagation(); 
    setSelectedForUpgrade(item);
    setUpgradeData({ hang_muc: '', bang_nv: [] });
    setShowUpgradeModal(true);
  };

  const handleHangMucInput = (val) => {
    setUpgradeData({ ...upgradeData, hang_muc: val });
    setShowHmDropdown(true);
    if (val.trim()) {
      setFilteredHm(masterHangMuc.filter(hm => hm.hang_muc.toLowerCase().includes(val.toLowerCase())));
    } else {
      setFilteredHm(masterHangMuc);
    }
  };

  const handleSelectHangMuc = async (hmName) => {
    setUpgradeData(prev => ({ ...prev, hang_muc: hmName }));
    setShowHmDropdown(false);

    const stored = localStorage.getItem('employee');
    const userDept = stored ? (JSON.parse(stored).bo_phan || JSON.parse(stored).phong_ban) : '';

    if (!userDept) {
      toast.warning("Không tìm thấy thông tin bộ phận để tải danh sách nhân viên!");
      return;
    }

    try {
      // 🟢 ĐÃ XÓA: Các thông báo (toast) phiền phức khi đang tải hoặc tải xong
      const url = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.5s1.get_employees_by_dept_and_category?bo_phan=${encodeURIComponent(userDept)}&hang_muc=${encodeURIComponent(hmName)}`;
      
      const res = await fetch(url, {
        method: "GET",
        headers: { "Authorization": "token 422e900aa1fee43:d0cc88ed0f4c948" }
      });

      const result = await res.json();
      if (result.message && result.message.status === "success" && result.message.data) {
        const employeesList = result.message.data.map(emp => ({
          ma_nv: emp.ma_nv || '',
          ten_nv: emp.ten_nv || '',
          bo_phan: emp.bo_phan || '',
          time_st: emp.thoi_gian || 0,
          time_ed: 0, // 🟢 THÊM BIẾN TIME_ED MỚI
          hang_muc_ql: [], 
          table_anh: []    
        }));

        setUpgradeData(prev => ({ ...prev, bang_nv: employeesList }));
      } else {
        setUpgradeData(prev => ({ ...prev, bang_nv: [] }));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddNvToUpgrade = () => {
    setUpgradeData({
      ...upgradeData,
      bang_nv: [...upgradeData.bang_nv, { ma_nv: '', ten_nv: '', bo_phan: '', time_st: 0, time_ed: 0, hang_muc_ql: [], table_anh: [] }]
    });
  };

  const handleRemoveNvFromUpgrade = (index) => {
    const newBangNv = [...upgradeData.bang_nv];
    newBangNv.splice(index, 1);
    setUpgradeData({ ...upgradeData, bang_nv: newBangNv });
  };

  const handleChangeUpgradeNv = (index, field, value) => {
    const newBangNv = [...upgradeData.bang_nv];
    newBangNv[index][field] = value;
    setUpgradeData({ ...upgradeData, bang_nv: newBangNv });
  };

  const handleSubmitUpgrade = async () => {
    if (!upgradeData.hang_muc.trim()) {
      toast.warning("Vui lòng nhập hạng mục!");
      return;
    }

    setIsSubmitting(true);
    try {
      const stored = localStorage.getItem('employee');
      const user = stored ? JSON.parse(stored) : {};
      const today = new Date().toISOString().split('T')[0];

      const payload = {
        ngay: today,
        ma_ld: user.name || user.ma_nv || '',
        ten_ld: user.ho_ten || user.ten_nv || '',
        id_kz: selectedForUpgrade.name,
        chu_de: selectedForUpgrade.chu_de,
        hang_muc: upgradeData.hang_muc,
        bang_nv: upgradeData.bang_nv
      };

      const res = await fetch(`https://apps.htmp.vn:444/api/resource/QL cai tien hang muc`, {
        method: "POST",
        headers: {
          "Authorization": "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        toast.success("Áp dụng hạng mục cải tiến thành công!");
        setShowUpgradeModal(false);
      } else {
        const err = await res.json();
        toast.error(`Lỗi: ${err.exception?.split(':').pop() || "Không thể lưu dữ liệu"}`);
      }
    } catch (e) {
      toast.error("Lỗi kết nối máy chủ!");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden relative">
      {/* HEADER & FILTER */}
      <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-800">Cải Tiến 5S</h2>
          <p className="text-xs text-gray-500 italic">Bấm vào từng dòng để xem chi tiết hình ảnh</p>
        </div>

        <div className="flex items-center gap-3 bg-white p-2 rounded-lg border border-gray-200 shadow-sm">
          <div className="flex items-center gap-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase">Từ:</label>
            <input 
              type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)}
              className="border-none bg-transparent text-sm focus:ring-0 outline-none font-medium text-gray-700"
            />
          </div>
          <div className="h-4 w-px bg-gray-200"></div>
          <div className="flex items-center gap-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase">Đến:</label>
            <input 
              type="date" value={toDate} onChange={(e) => setToDate(e.target.value)}
              className="border-none bg-transparent text-sm focus:ring-0 outline-none font-medium text-gray-700"
            />
          </div>
        </div>
      </div>

      {/* TABLE CHÍNH */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-600 text-[11px] uppercase tracking-wider font-bold">
              <th className="px-6 py-4 border-b text-center">STT</th>
              <th className="px-6 py-4 border-b">Ngày</th>
              <th className="px-6 py-4 border-b">Họ tên</th>
              <th className="px-6 py-4 border-b">Chủ đề</th>
              <th className="px-6 py-4 border-b text-center">Giảm Time (h)</th>
              <th className="px-6 py-4 border-b text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody className="text-sm divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="6" className="text-center py-10">Đang tải...</td></tr>
            ) : data.length > 0 ? (
              data.map((item, index) => (
                <tr 
                  key={index} 
                  onClick={() => handleRowClick(item.name)}
                  className="hover:bg-blue-50 cursor-pointer transition-colors group"
                >
                  <td className="px-6 py-4 text-center text-gray-400 text-xs">{index + 1}</td>
                  <td className="px-6 py-4 text-gray-600">{item.ngay}</td>
                  <td className="px-6 py-4 text-gray-700">{item.ho_ten}</td>
                  <td className="px-6 py-4">
                    <div className="font-semibold text-gray-800 group-hover:text-blue-700">
                      {item.chu_de}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center font-bold text-blue-600">
                    {item.giam_time || 0}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span 
                      onClick={(e) => handleOpenUpgrade(e, item)}
                      className="text-blue-600 hover:text-blue-800 underline font-semibold transition-colors"
                    >
                      Chọn
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="6" className="text-center py-20 text-gray-400">Không tìm thấy dữ liệu.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* HIỂN THỊ MODAL CHI TIẾT KAIZEN */}
      {showModal && (
        <ChitietKz 
          name={selectedKzName} 
          onClose={() => setShowModal(false)} 
        />
      )}

      {/* 🟢 MODAL ÁP DỤNG CẢI TIẾN HẠNG MỤC MỚI */}
      {showUpgradeModal && selectedForUpgrade && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-200">
            
            {/* Header Modal */}
            <div className="bg-blue-800 p-4 flex justify-between items-center shrink-0">
              <h2 className="text-white font-bold text-lg">Áp Dụng Cải Tiến Hạng Mục</h2>
              <button onClick={() => setShowUpgradeModal(false)} className="text-white hover:text-red-300 text-2xl">&times;</button>
            </div>

            {/* Body Modal */}
            <div className="p-6 flex-1 overflow-y-auto space-y-5 bg-slate-50/50">
              
              {/* Hiển thị read-only Chủ đề */}
              <div className="bg-white p-4 border rounded-xl shadow-sm">
                <label className="text-[10px] font-bold text-gray-400 uppercase">Chủ đề Kaizen đang chọn</label>
                <div className="text-blue-900 font-bold mt-1 text-lg">{selectedForUpgrade.chu_de}</div>
              </div>

              {/* Nhập Hạng Mục & Dropdown Gợi Ý */}
              <div className="bg-white p-4 border rounded-xl shadow-sm relative z-50">
                <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Hạng mục áp dụng <span className="text-red-500">*</span></label>
                <div className="relative">
                  <input 
                    type="text"
                    placeholder="Gõ mã hoặc tên hạng mục..."
                    value={upgradeData.hang_muc}
                    onChange={(e) => handleHangMucInput(e.target.value)}
                    onFocus={() => {
                      setShowHmDropdown(true);
                      if (!upgradeData.hang_muc) setFilteredHm(masterHangMuc);
                    }}
                    onBlur={() => setTimeout(() => setShowHmDropdown(false), 200)}
                    className="w-full border-2 border-gray-200 rounded-lg p-2.5 outline-none focus:border-blue-500 font-semibold"
                  />
                  {showHmDropdown && filteredHm.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border shadow-2xl rounded-lg max-h-48 overflow-y-auto z-[60]">
                      {filteredHm.map((hm, idx) => (
                        <div 
                          key={idx} 
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleSelectHangMuc(hm.hang_muc);
                          }}
                          className="p-3 border-b hover:bg-blue-50 cursor-pointer text-sm font-bold text-blue-800"
                        >
                          {hm.hang_muc}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Bảng nhân viên */}
              <div className="bg-white border rounded-xl shadow-sm overflow-hidden z-10 relative">
                <div className="bg-gray-100 p-3 border-b flex justify-between items-center">
                  <h3 className="font-bold text-sm text-gray-700">Danh sách nhân viên áp dụng</h3>
                  <button 
                    onClick={handleAddNvToUpgrade}
                    className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-blue-700 transition-colors"
                  >
                    + Thêm Dòng
                  </button>
                </div>
                
                <div className="p-3">
                  {upgradeData.bang_nv.length === 0 ? (
                    <div className="text-center text-gray-400 italic text-sm py-4">Chưa có nhân viên nào. Hãy chọn Hạng Mục để tải tự động hoặc bấm "+ Thêm dòng".</div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-[700px]">
                        <thead>
                          <tr className="text-[10px] text-gray-500 uppercase border-b">
                            <th className="pb-2 w-1/5">Mã NV</th>
                            <th className="pb-2 w-1/4">Tên NV</th>
                            <th className="pb-2 w-1/5">Bộ phận</th>
                            <th className="pb-2 text-center w-24">Time (st)</th>
                            <th className="pb-2 text-center w-24">Time (ed)</th>
                            <th className="pb-2 text-center w-10">Xóa</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {upgradeData.bang_nv.map((row, idx) => (
                            <tr key={idx}>
                              {/* 🟢 CÁC Ô NÀY ĐÃ ĐƯỢC CHUYỂN SANG READ-ONLY & ĐỔI STYLE MÀU XÁM */}
                              <td className="py-2 pr-2">
                                <input 
                                  value={row.ma_nv} readOnly
                                  onChange={(e) => handleChangeUpgradeNv(idx, 'ma_nv', e.target.value)}
                                  placeholder="Mã..." 
                                  className="w-full border-none bg-gray-50 text-gray-500 p-2 text-xs outline-none font-bold uppercase cursor-not-allowed rounded"
                                />
                              </td>
                              <td className="py-2 pr-2">
                                <input 
                                  value={row.ten_nv} readOnly
                                  onChange={(e) => handleChangeUpgradeNv(idx, 'ten_nv', e.target.value)}
                                  placeholder="Tên..." 
                                  className="w-full border-none bg-gray-50 text-gray-500 p-2 text-xs outline-none font-semibold cursor-not-allowed rounded"
                                />
                              </td>
                              <td className="py-2 pr-2">
                                <input 
                                  value={row.bo_phan} readOnly
                                  onChange={(e) => handleChangeUpgradeNv(idx, 'bo_phan', e.target.value)}
                                  placeholder="Bộ phận..." 
                                  className="w-full border-none bg-gray-50 text-gray-500 p-2 text-xs outline-none font-semibold uppercase cursor-not-allowed rounded"
                                />
                              </td>
                              <td className="py-2 pr-2">
                                <input 
                                  type="number"
                                  value={row.time_st} readOnly
                                  onChange={(e) => handleChangeUpgradeNv(idx, 'time_st', e.target.value)}
                                  placeholder="0" 
                                  className="w-full border-none bg-gray-50 text-gray-500 p-2 text-xs outline-none text-center font-bold cursor-not-allowed rounded"
                                />
                              </td>
                              {/* 🟢 Ô DUY NHẤT CHO PHÉP NHẬP LIỆU LÀ TIME_ED */}
                              <td className="py-2 pr-2">
                                <input 
                                  type="number"
                                  value={row.time_ed} 
                                  onChange={(e) => handleChangeUpgradeNv(idx, 'time_ed', e.target.value)}
                                  placeholder="0" 
                                  className="w-full border border-blue-200 bg-blue-50/50 p-2 text-xs outline-none focus:border-blue-500 text-center text-blue-700 font-bold rounded"
                                />
                              </td>
                              <td className="py-2 text-center">
                                <button onClick={() => handleRemoveNvFromUpgrade(idx)} className="text-red-500 font-bold hover:bg-red-50 w-6 h-6 rounded">&times;</button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Footer Modal */}
            <div className="p-4 bg-gray-50 border-t flex gap-3 shrink-0">
              <button 
                onClick={() => setShowUpgradeModal(false)}
                className="flex-1 bg-white border border-gray-300 py-3 rounded-xl font-bold text-gray-600 hover:bg-gray-100"
              >
                HỦY
              </button>
              <button 
                onClick={handleSubmitUpgrade}
                disabled={isSubmitting}
                className="flex-[2] bg-blue-600 text-white py-3 rounded-xl font-black shadow-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {isSubmitting ? "ĐANG GỬI..." : "LƯU HẠNG MỤC CẢI TIẾN"}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default CaiTien5S;