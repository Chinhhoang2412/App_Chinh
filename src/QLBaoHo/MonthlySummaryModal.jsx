import React from "react";

export default function MonthlySummaryModal({ open, month, summaryRows = [], loading, onClose }) {
  if (!open) return null;

  // Tính tổng số lượng
  const totalQuantity = summaryRows.reduce((sum, row) => sum + (Number(row.so_luong) || 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        
        {/* Header */}
        <div className="flex flex-col gap-3 border-b p-5 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Tổng hợp BHLĐ cần chuẩn bị - Tháng {month}</h2>
            <p className="mt-1 text-sm text-slate-500">
              Bảng này đã được tự động gom nhóm để bạn báo xưởng may hoặc xuất kho mua hàng.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Đóng
          </button>
        </div>

        {/* Nội dung */}
        <div className="space-y-4 overflow-auto p-5 bg-slate-50/50">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-500">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent mb-4"></div>
              <span className="text-sm font-medium">Đang tổng hợp dữ liệu từ hệ thống...</span>
            </div>
          ) : (
            <>
              {/* Thống kê nhanh */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50 border border-emerald-100 p-4 text-sm font-medium text-emerald-800">
                <span>Có <strong className="text-emerald-900">{summaryRows.length}</strong> phân loại hạng mục cần cấp</span>
                <span>Tổng vật tư chuẩn bị: <strong className="text-lg text-emerald-900">{totalQuantity}</strong></span>
              </div>

              {/* Bảng dữ liệu */}
              <div className="max-h-[480px] overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                  <thead className="sticky top-0 z-10 bg-slate-100 text-slate-600 shadow-sm">
                    <tr>
                      <th className="border-b border-slate-200 px-4 py-3 text-center font-semibold w-16">STT</th>
                      <th className="border-b border-slate-200 px-4 py-3 font-semibold">Hạng mục BHLĐ</th>
                      <th className="border-b border-slate-200 px-4 py-3 font-semibold">Size / Chi tiết</th>
                      <th className="border-b border-slate-200 px-4 py-3 font-semibold text-right">Số lượng</th>
                      <th className="border-b border-slate-200 px-4 py-3 font-semibold w-24">Đơn vị</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summaryRows.map((row, index) => (
                      <tr key={index} className="hover:bg-emerald-50/50 transition-colors">
                        <td className="border-b border-slate-100 px-4 py-3 text-center text-slate-500">{index + 1}</td>
                        <td className="border-b border-slate-100 px-4 py-3 font-semibold text-slate-800">{row.hang_muc}</td>
                        <td className="border-b border-slate-100 px-4 py-3">
                          {/* Đỏ rực lên nếu hệ thống báo chưa cập nhật size */}
                          {row.chi_tiet?.includes("Chưa có size") ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700 border border-red-200">
                              ⚠️ {row.chi_tiet}
                            </span>
                          ) : (
                            <span className="text-slate-600">{row.chi_tiet}</span>
                          )}
                        </td>
                        <td className="border-b border-slate-100 px-4 py-3 text-right text-base font-bold text-emerald-600">
                          {row.so_luong}
                        </td>
                        <td className="border-b border-slate-100 px-4 py-3 text-slate-500">{row.don_vi}</td>
                      </tr>
                    ))}

                    {summaryRows.length === 0 && (
                      <tr>
                        <td colSpan="5" className="px-4 py-16 text-center text-slate-500">
                          <div className="text-lg mb-1">🎉</div>
                          Không có BHLĐ nào đến hạn cấp trong tháng này.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t bg-white p-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-800 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-700 transition-colors"
          >
            Đã xem xong
          </button>
        </div>
      </div>
    </div>
  );
}