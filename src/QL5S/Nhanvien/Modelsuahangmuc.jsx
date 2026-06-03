import React from 'react';

const Modelsuahangmuc = ({
  isOpen,
  onClose,
  editingTimes,
  setEditingTimes,
  onSave,
  isSavingTime
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-end md:items-center justify-center p-0 md:p-4 transition-opacity">
      <div className="bg-white w-full md:max-w-lg rounded-t-[32px] md:rounded-[32px] p-6 md:p-8 animate-in slide-in-from-bottom md:zoom-in-95 duration-300 shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header Modal */}
        <div className="flex justify-between items-center mb-6 shrink-0">
          <div>
            <h3 className="font-black text-xl text-slate-800 uppercase tracking-tight">Sửa hạng mục</h3>
            <p className="text-xs text-slate-400 mt-1 font-bold uppercase tracking-widest">Cập nhật thời gian kiểm tra</p>
          </div>
          <button 
            onClick={onClose} 
            className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 font-bold text-xl hover:bg-slate-200 transition-colors"
          >
            &times;
          </button>
        </div>
        
        {/* Nội dung danh sách hạng mục */}
        <div className="overflow-y-auto space-y-3 px-1 pb-4 flex-1 custom-scrollbar">
          {editingTimes.map((item, idx) => (
            <div key={idx} className="flex justify-between items-center bg-slate-50 p-3 rounded-2xl border border-slate-100">
              <p className="text-xs font-bold text-slate-700 flex-1 pr-2 truncate">
                {idx + 1}. {item.hang_muc}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <input 
                  type="number" 
                  min="0" 
                  value={item.thoi_gian} 
                  onChange={(e) => { 
                    const newEditingTimes = [...editingTimes]; 
                    newEditingTimes[idx].thoi_gian = parseInt(e.target.value) || 0; 
                    setEditingTimes(newEditingTimes); 
                  }} 
                  className="w-16 p-2 rounded-xl text-center text-xs font-black text-blue-600 border border-slate-200 outline-none focus:border-blue-400 bg-white" 
                />
                <span className="text-[10px] font-bold text-slate-400 uppercase">giây</span>
              </div>
            </div>
          ))}
        </div>

        {/* Nút hành động */}
        <div className="flex gap-3 mt-4 shrink-0 pt-4 border-t border-slate-100">
          <button 
            onClick={onClose} 
            className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-colors"
          >
            Hủy Bỏ
          </button>
          <button 
            onClick={onSave} 
            disabled={isSavingTime} 
            className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl font-black text-xs shadow-xl shadow-blue-200 uppercase tracking-widest hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {isSavingTime ? "ĐANG LƯU..." : "LƯU CẬP NHẬT"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modelsuahangmuc;