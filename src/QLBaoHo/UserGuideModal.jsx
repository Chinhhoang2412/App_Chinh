import React from 'react';

export default function UserGuideModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            📖 Hướng dẫn thao tác - Quản lý BHLĐ
          </h2>
          <button 
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors"
          >
            ✕ Đóng
          </button>
        </div>

        {/* Nội dung Hướng dẫn (Cuộn được) */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50 text-slate-700 leading-relaxed">
          
          {/* Việc 1 */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-3 text-lg font-bold text-blue-700 flex items-center gap-2">
              📌 Việc 1: Nhập thông tin Size cho nhân viên
            </h3>
            <ul className="list-inside list-disc space-y-2 ml-2">
              <li>Tải file Excel (.xlsx) danh sách size từ Google Form về máy tính.</li>
              <li>Bấm nút <strong>Import size từ Google Form</strong> và chọn file vừa tải.</li>
              <li>Hệ thống sẽ tự động ghép Size và Loại giày cứng lại với nhau (Ví dụ: Size 40 + XP = <code>Size 40 (XP)</code>).</li>
              <li>Nếu có nhân viên điền nhiều lần, phần mềm tự lấy dòng điền mới nhất.</li>
              <li><span className="text-amber-600 font-medium">Lưu ý:</span> Những ai điền Mã NV nhưng bỏ trống toàn bộ các cột size sẽ bị hệ thống cản lại và hiện dòng cảnh báo màu vàng ở góc trên.</li>
            </ul>
          </section>

          {/* Việc 2 */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-3 text-lg font-bold text-emerald-700 flex items-center gap-2">
              📌 Việc 2: Chốt số lượng và Cấp phát hàng tháng
            </h3>
            <ul className="list-inside list-disc space-y-3 ml-2">
              <li>
                Bấm <strong>Cập nhật từ HCNS:</strong> Để đồng bộ nhân viên mới vào, nhân viên đã nghỉ, và để hệ thống tự động tính ngày hết thử việc.
              </li>
              <li>
                Bấm <strong>Xem tổng hợp báo may:</strong> Để xem bảng gom nhóm số lượng BHLĐ cần chuẩn bị trong tháng. Những người thiếu size sẽ bị bôi đỏ <code>⚠️ Chưa có size</code>.
              </li>
              <li>
                Bấm <strong>Cấp phát hàng loạt toàn bộ tháng:</strong> Để xuất phiếu tự động cho toàn bộ nhân viên. 
                <div className="mt-1 ml-6 pl-4 border-l-2 border-slate-200 text-sm">
                  - Ai đủ thông tin sẽ được cấp ngay.<br/>
                  - Ai khuyết size sẽ bị chặn lại và hiện <strong>Bảng cảnh báo màu Đỏ</strong> để HR đi nhắc nhở.
                </div>
              </li>
              <li>
                Bấm <strong>Hoàn tác đợt vừa cấp:</strong> (Tùy chọn) Chỉ dùng khi bạn thao tác nhầm và muốn thu hồi lại toàn bộ các phiếu vừa tự động cấp phát.
              </li>
            </ul>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Việc 3 */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-lg font-bold text-amber-600 flex items-center gap-2">
                📌 Việc 3: Cấp phát lẻ (Tab Định kỳ)
              </h3>
              <ul className="list-inside list-disc space-y-2 ml-2">
                <li>Sử dụng tab này để xem chi tiết những ai <strong>đến hạn nhận đồ</strong> trong tháng.</li>
                <li>Click vào tên một người, hệ thống sẽ tự động đề xuất món đồ họ được nhận (chuẩn theo Bộ phận, Chức danh, Giới tính).</li>
                <li>Kéo xuống phía dưới để xem toàn bộ nhật ký (lịch sử) nhận đồ BHLĐ từ trước đến nay của nhân viên đó.</li>
              </ul>
            </section>

            {/* Việc 4 */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-lg font-bold text-purple-700 flex items-center gap-2">
                📌 Việc 4: Xử lý rách, hỏng, mất đồ (Tab Phát sinh)
              </h3>
              <ul className="list-inside list-disc space-y-2 ml-2">
                <li>Chuyển sang tab này để tìm kiếm và cấp phát bù đồ cho bất kỳ ai trong nhà máy.</li>
                <li><strong>Cơ chế tính lịch cấp đồ sắp tới:</strong></li>
                <li className="list-none ml-4 text-sm">
                  - Cấp đồ <strong>Tái sử dụng</strong>: Lịch định kỳ kỳ sau không bị ảnh hưởng.
                </li>
                <li className="list-none ml-4 text-sm">
                  - Cấp đồ <strong>Mới tinh</strong>: Sẽ thay thế luôn đợt định kỳ sắp tới. Tuy nhiên, hệ thống <strong>vẫn giữ nguyên mốc chu kỳ gốc</strong> (tính theo ngày cũ) chứ không thiết lập mốc mới từ ngày phát sinh.
                </li>
              </ul>
            </section>
          </div>

        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 bg-white px-6 py-4 flex justify-end">
          <button 
            onClick={onClose}
            className="rounded-xl bg-slate-800 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-700 transition-colors"
          >
            Đã nắm rõ thao tác
          </button>
        </div>
      </div>
    </div>
  );
}