import React, { useState } from 'react';

const ModalExportExcel = ({ data, onClose }) => {
  // Hàm lấy ngày định dạng YYYY-MM-DD chuẩn theo giờ local (tránh lỗi lệch múi giờ UTC)
  const getFormattedDate = (date) => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  // Tính toán ngày hôm nay và ngày hôm qua
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  // Thiết lập state mặc định
  const [range, setRange] = useState({
    start: getFormattedDate(yesterday), // Ngày hôm trước
    end: getFormattedDate(today)        // Ngày hôm nay
  });

  const handleExport = () => {
    // 1. Xác định mốc thời gian tuyệt đối (8h sáng)
    const startTime = new Date(`${range.start}T08:00:00`).getTime();
    const endTime = new Date(`${range.end}T08:00:00`).getTime();

    if (endTime <= startTime) {
      alert("Ngày kết thúc phải lớn hơn ngày bắt đầu!");
      return;
    }

    // 2. Lọc và Cắt dữ liệu (Clip Logic)
    const exportData = data.reduce((acc, item) => {
      const giodung = new Date(item.giodung).getTime();
      const giochay = new Date(item.giochay).getTime();

      // Kiểm tra xem bản ghi có giao thoa với khoảng [Start - End] không
      // Điều kiện: Thời gian dừng phải trước mốc Kết thúc VÀ Thời gian chạy phải sau mốc Bắt đầu
      if (giodung < endTime && giochay > startTime) {
        
        // Thực hiện "Cắt" (Clip)
        const finalGiodung = Math.max(giodung, startTime);
        const finalGiochay = Math.min(giochay, endTime);
        const finalDuration = Math.floor((finalGiochay - finalGiodung) / (1000 * 60));

        if (finalDuration > 0) {
          acc.push({
            ...item,
            giodung_excel: new Date(finalGiodung).toLocaleString('vi-VN'),
            giochay_excel: new Date(finalGiochay).toLocaleString('vi-VN'),
            thoi_gian_excel: finalDuration
          });
        }
      }
      return acc;
    }, []);

    if (exportData.length === 0) {
      alert("Không có dữ liệu trong khoảng phiên này!");
      return;
    }

    // 3. Chuyển đổi sang CSV (Hỗ trợ tiếng Việt có dấu cho Excel)
    const header = "STT,Ngay,May Duc,Ma Hang,Gio Dung,Gio Chay,Phut Dung,Ma Loi,Ten Loi,Ma NV,Ten NV\n";
    const rows = exportData.map((item, idx) => {
      return `${idx + 1},${item.ngay},${item.may_duc},${item.mahang},${item.giodung_excel},${item.giochay_excel},${item.thoi_gian_excel},${item.ma_loi},"${item.ten_loi}",${item.ma_nv},"${item.ten_nhan_vien}"`;
    }).join("\n");

    const csvContent = "\uFEFF" + header + rows; // \uFEFF giúp Excel hiểu UTF-8
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Bao_Cao_Dung_May_${range.start}_to_${range.end}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in duration-200">
        <div className="p-4 border-b bg-green-600 text-white flex justify-between items-center">
          <h3 className="font-bold">Xuất dữ liệu Excel (Phiên 8h)</h3>
          <button onClick={onClose} className="text-white text-2xl">&times;</button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Từ ngày (8h sáng)</label>
            <input type="date" className="w-full p-2 border rounded-lg" value={range.start} onChange={e => setRange({...range, start: e.target.value})} />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Đến ngày (8h sáng)</label>
            <input type="date" className="w-full p-2 border rounded-lg" value={range.end} onChange={e => setRange({...range, end: e.target.value})} />
          </div>
          <button onClick={handleExport} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl shadow-lg transition-all active:scale-95">
            XUẤT FILE (.CSV)
          </button>
          <p className="text-[10px] text-gray-400 text-center italic">Lưu ý: Hệ thống tự động cắt dữ liệu khớp ca 8:00 sáng.</p>
        </div>
      </div>
    </div>
  );
};

export default ModalExportExcel;