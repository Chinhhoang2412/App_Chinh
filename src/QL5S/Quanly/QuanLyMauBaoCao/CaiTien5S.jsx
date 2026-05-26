import React from 'react';
import ChitietKz from './ChiTietKz'; 
import { useCaiTien5sModel, ADMIN_ID, ADMIN_DEPARTMENTS } from './ModelCaiTien5s';

const CaiTien5S = () => {
  // Lấy toàn bộ data và logic từ Model Hook
  const {
    data, loading, currentUserMaNv, currentDept, setCurrentDept,
    selectedKzName, showModal, setShowModal,
    showUpgradeModal, setShowUpgradeModal, selectedForUpgrade,
    upgradeData, isSubmitting,
    filteredHm, showHmDropdown, setShowHmDropdown, setFilteredHm, masterHangMuc,
    fromDate, setFromDate, toDate, setToDate,
    tongThoiGianToanBo, soGiayGiam, tongTgSauGiam, // Các state thời gian mới
    handleRowClick, handleOpenUpgrade, handleHangMucInput, handleSelectHangMuc,
    handleAddNvToUpgrade, handleRemoveNvFromUpgrade, handleChangeUpgradeNv, handleSubmitUpgrade
  } = useCaiTien5sModel();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden relative font-sans">
      {/* HEADER & FILTER */}
      <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-blue-800 uppercase tracking-tight">Cải Tiến 5S</h2>
          
          {currentUserMaNv === ADMIN_ID ? (
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest">Admin Xem BP:</span>
              <select 
                value={currentDept} 
                onChange={(e) => setCurrentDept(e.target.value)}
                className="border border-orange-300 bg-orange-50 text-orange-700 rounded px-2 py-1 text-xs font-black uppercase outline-none cursor-pointer focus:ring-2 focus:ring-orange-400 transition-shadow"
              >
                {ADMIN_DEPARTMENTS.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
          ) : (
            <p className="text-[11px] font-bold text-slate-500 mt-1 uppercase">Bộ phận: <span className="text-blue-600">{currentDept || "..."}</span></p>
          )}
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

      {loading && data.length > 0 && (
          <div className="text-center text-[10px] text-orange-500 uppercase tracking-widest font-bold py-2 bg-orange-50 animate-pulse">Đang cập nhật danh sách Kaizen...</div>
      )}

      {/* TABLE CHÍNH */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-600 text-[11px] uppercase tracking-wider font-bold">
              <th className="px-6 py-4 border-b text-center">STT</th>
              <th className="px-6 py-4 border-b">Ngày</th>
              <th className="px-6 py-4 border-b">Họ tên</th>
              <th className="px-6 py-4 border-b">Chủ đề</th>
              <th className="px-6 py-4 border-b text-center">Giảm Time (giây)</th>
              <th className="px-6 py-4 border-b text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody className="text-sm divide-y divide-gray-100">
            {loading && data.length === 0 ? (
              <tr><td colSpan="6" className="text-center py-10 font-bold text-slate-400 animate-pulse uppercase text-xs">Đang tải...</td></tr>
            ) : data.length > 0 ? (
              data.map((item, index) => (
                <tr 
                  key={index} 
                  onClick={() => handleRowClick(item.name)}
                  className="hover:bg-blue-50 cursor-pointer transition-colors group"
                >
                  <td className="px-6 py-4 text-center font-bold text-slate-400 text-xs">{index + 1}</td>
                  <td className="px-6 py-4 text-slate-600 font-mono text-xs">{item.ngay}</td>
                  <td className="px-6 py-4 text-slate-700 font-bold">{item.ho_ten}</td>
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-800 group-hover:text-blue-700 transition-colors">
                      {item.chu_de}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center font-black text-green-600">
                    {item.giam_time || 0}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button 
                      onClick={(e) => handleOpenUpgrade(e, item)}
                      className="bg-blue-100 text-blue-700 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-blue-600 hover:text-white shadow-sm transition-all"
                    >
                      ÁP DỤNG
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="6" className="text-center py-16 text-slate-400 font-bold">Không tìm thấy Kaizen nào cho bộ phận này.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* HIỂN THỊ MODAL CHI TIẾT KAIZEN */}
      {showModal && (
        <ChitietKz name={selectedKzName} onClose={() => setShowModal(false)} />
      )}

      {/* MODAL ÁP DỤNG CẢI TIẾN HẠNG MỤC MỚI */}
      {showUpgradeModal && selectedForUpgrade && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-200">
            
            <div className="bg-blue-800 p-4 flex justify-between items-center shrink-0">
              <h2 className="text-white font-bold text-lg uppercase tracking-tight">Áp Dụng Cải Tiến Hạng Mục</h2>
              <button onClick={() => setShowUpgradeModal(false)} className="text-white hover:text-red-300 text-2xl leading-none">&times;</button>
            </div>

            <div className="p-6 flex-1 overflow-y-auto space-y-5 bg-slate-50/50">
              
              <div className="bg-white p-4 border rounded-xl shadow-sm">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Chủ đề Kaizen đang chọn</label>
                <div className="text-blue-900 font-black mt-1 text-lg">{selectedForUpgrade.chu_de}</div>
              </div>

              {/* BẢNG HIỂN THỊ THỐNG KÊ THỜI GIAN */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-white p-4 border border-slate-200 rounded-xl shadow-sm text-center">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">TG Toàn Bộ BP (s)</div>
                  <div className="text-xl font-black text-slate-700 mt-1">{tongThoiGianToanBo}</div>
                </div>
                <div className="bg-green-50 p-4 border border-green-200 rounded-xl shadow-sm text-center">
                  <div className="text-[10px] font-bold text-green-600 uppercase">Số Giây Giảm (s)</div>
                  <div className="text-xl font-black text-green-700 mt-1">{soGiayGiam}</div>
                </div>
                <div className="bg-blue-50 p-4 border border-blue-200 rounded-xl shadow-sm text-center">
                  <div className="text-[10px] font-bold text-blue-600 uppercase">TG Sau Giảm (s)</div>
                  <div className="text-xl font-black text-blue-700 mt-1">{tongTgSauGiam}</div>
                </div>
              </div>

              <div className="bg-white p-4 border rounded-xl shadow-sm relative z-50">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Hạng mục áp dụng <span className="text-red-500">*</span></label>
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
                    className="w-full border-2 border-slate-200 rounded-lg p-2.5 outline-none focus:border-blue-500 font-bold text-slate-700"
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

              <div className="bg-white border rounded-xl shadow-sm overflow-hidden z-10 relative">
                <div className="bg-slate-100 p-3 border-b flex justify-between items-center">
                  <h3 className="font-bold text-sm text-slate-700 uppercase tracking-tight">Danh sách nhân viên áp dụng</h3>
                  <button 
                    onClick={handleAddNvToUpgrade}
                    className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-blue-700 shadow transition-colors"
                  >
                    + Thêm Dòng
                  </button>
                </div>
                
                <div className="p-3">
                  {upgradeData.bang_nv.length === 0 ? (
                    <div className="text-center text-slate-400 italic text-sm py-6 font-medium bg-slate-50 rounded-lg border border-dashed border-slate-200">
                      Chưa có nhân viên nào. Hãy chọn Hạng Mục để tải tự động hoặc bấm "+ Thêm dòng".
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-[700px]">
                        <thead>
                          <tr className="text-[10px] text-slate-500 uppercase font-black border-b">
                            <th className="pb-2 w-1/5">Mã NV</th>
                            <th className="pb-2 w-1/4">Tên NV</th>
                            <th className="pb-2 w-1/5">Bộ phận</th>
                            <th className="pb-2 text-center w-24">T.Gian Cũ (s)</th>
                            <th className="pb-2 text-center w-24 text-blue-600">T.Gian Mới (s)</th>
                            <th className="pb-2 text-center w-10">Xóa</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {upgradeData.bang_nv.map((row, idx) => (
                            <tr key={idx} className="hover:bg-slate-50">
                              <td className="py-2 pr-2">
                                <input 
                                  value={row.ma_nv} readOnly
                                  onChange={(e) => handleChangeUpgradeNv(idx, 'ma_nv', e.target.value)}
                                  placeholder="Mã..." 
                                  className="w-full border-none bg-slate-100 text-slate-600 p-2 text-xs outline-none font-bold uppercase cursor-not-allowed rounded"
                                />
                              </td>
                              <td className="py-2 pr-2">
                                <input 
                                  value={row.ten_nv} readOnly
                                  onChange={(e) => handleChangeUpgradeNv(idx, 'ten_nv', e.target.value)}
                                  placeholder="Tên..." 
                                  className="w-full border-none bg-slate-100 text-slate-600 p-2 text-xs outline-none font-bold cursor-not-allowed rounded"
                                />
                              </td>
                              <td className="py-2 pr-2">
                                <input 
                                  value={row.bo_phan} readOnly
                                  onChange={(e) => handleChangeUpgradeNv(idx, 'bo_phan', e.target.value)}
                                  placeholder="Bộ phận..." 
                                  className="w-full border-none bg-slate-100 text-slate-600 p-2 text-xs outline-none font-bold uppercase cursor-not-allowed rounded"
                                />
                              </td>
                              <td className="py-2 pr-2">
                                <input 
                                  type="number"
                                  value={row.time_st} readOnly
                                  onChange={(e) => handleChangeUpgradeNv(idx, 'time_st', e.target.value)}
                                  placeholder="0" 
                                  className="w-full border-none bg-slate-100 text-slate-600 p-2 text-xs outline-none text-center font-bold cursor-not-allowed rounded"
                                />
                              </td>
                              <td className="py-2 pr-2 relative">
                                <input 
                                  type="number"
                                  value={row.time_ed} 
                                  onChange={(e) => handleChangeUpgradeNv(idx, 'time_ed', e.target.value)}
                                  placeholder="0" 
                                  className="w-full border-2 border-blue-300 bg-blue-50 p-2 text-xs outline-none focus:border-blue-600 focus:bg-white text-center text-blue-700 font-black rounded shadow-inner"
                                />
                              </td>
                              <td className="py-2 text-center">
                                <button onClick={() => handleRemoveNvFromUpgrade(idx)} className="text-red-500 font-bold hover:bg-red-100 w-7 h-7 rounded transition-colors">&times;</button>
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

            <div className="p-4 bg-slate-100 border-t flex gap-3 shrink-0">
              <button 
                onClick={() => setShowUpgradeModal(false)}
                className="flex-1 bg-white border border-slate-300 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                HỦY BỎ
              </button>
              <button 
                onClick={handleSubmitUpgrade}
                disabled={isSubmitting}
                className="flex-[2] bg-blue-600 text-white py-3 rounded-xl font-black shadow-lg hover:bg-blue-700 disabled:opacity-50 transition-all"
              >
                {isSubmitting ? "ĐANG LƯU DỮ LIỆU..." : "LƯU KẾT QUẢ CẢI TIẾN"}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default CaiTien5S;