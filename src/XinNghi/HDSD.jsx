import React from "react";
import {
  BookOpen,
  FilePlus2,
  GitBranch,
  Settings2,
  Search,
  Paperclip,
  ClipboardCheck,
  Lightbulb,
} from "lucide-react";

const CardSection = ({ icon: Icon, title, children }) => {
  return (
    <section className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300">
      <div className="flex items-center gap-3 bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-4">
        <div className="bg-white/20 p-2 rounded-xl">
          <Icon className="text-white" size={22} />
        </div>

        <h2 className="text-lg md:text-xl font-bold text-white">{title}</h2>
      </div>

      <div className="p-5 text-gray-700 leading-relaxed space-y-3">
        {children}
      </div>
    </section>
  );
};

const HDSD = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="bg-gradient-to-r from-red-500 to-cyan-500 rounded-3xl shadow-lg p-8 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-60 h-60 bg-white/10 rounded-full blur-3xl"></div>

          <div className="relative z-10">
            <div className="flex items-center gap-4">
              <div className="bg-white/20 p-4 rounded-2xl">
                <BookOpen size={36} />
              </div>

              <div>
                <h1 className="text-3xl md:text-4xl font-bold">
                  Hướng Dẫn Sử Dụng
                </h1>

                <p className="text-blue-100 mt-2 text-sm md:text-base">
                  Hệ thống Quản lý Đơn Xin Nghỉ nội bộ HTMP
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/20">
                <div className="text-2xl font-bold">01</div>
                <div className="text-sm text-blue-100">
                  Tạo & gửi đơn nhanh chóng
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/20">
                <div className="text-2xl font-bold">02</div>
                <div className="text-sm text-blue-100">
                  Duyệt theo cấp quản lý
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/20">
                <div className="text-2xl font-bold">03</div>
                <div className="text-sm text-blue-100">
                  Theo dõi trạng thái realtime
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 1 */}
        <CardSection icon={BookOpen} title="1. Giới thiệu hệ thống">
          <p>
            Phần mềm <b>Đơn Xin Nghỉ</b> hỗ trợ nhân viên tạo, theo dõi và quản
            lý đơn nghỉ trực tuyến một cách nhanh chóng.
          </p>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <p className="text-sm text-blue-800">
              ✔️ Hệ thống tự động luân chuyển đơn theo đúng cấp quản lý, đảm bảo
              minh bạch và đúng quy trình nội bộ.
            </p>
          </div>
        </CardSection>

        {/* 2 */}
        <CardSection icon={FilePlus2} title="2. Tạo đơn xin nghỉ">
          <ol className="space-y-4">
            {[
              "Bấm nút “Thêm mới” tại màn hình Đơn xin nghỉ.",
              "Nhập loại nghỉ, thời gian nghỉ và lý do.",
              "Có thể tải lên ảnh hoặc file minh chứng.",
              "Bấm “Gửi đơn” để hoàn tất.",
            ].map((item, index) => (
              <li
                key={index}
                className="flex gap-4 items-start bg-gray-50 rounded-xl p-4"
              >
                <div className="h-9 rounded-full p-2 bg-blue-600 text-white flex items-center justify-center font-bold">
                  {index + 1}
                </div>

                <div>{item}</div>
              </li>
            ))}
          </ol>
        </CardSection>

        {/* 3 */}
        <CardSection icon={GitBranch} title="3. Luồng phê duyệt">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
              <div className="font-bold text-blue-700 mb-2">QL Trực Tiếp</div>

              <p className="text-sm text-gray-700">
                Tổ trưởng, Tổ phó, Trưởng ca, NV hỗ trợ quản lý...
              </p>
            </div>

            <div className="rounded-2xl border border-cyan-200 bg-cyan-50 p-5">
              <div className="font-bold text-cyan-700 mb-2">QL Bộ Phận</div>

              <p className="text-sm text-gray-700">
                Giám sát, Giám sát cấp cao...
              </p>
            </div>

            <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-5">
              <div className="font-bold text-indigo-700 mb-2">QL Phòng</div>

              <p className="text-sm text-gray-700">
                Phó phòng, Trưởng phòng, TP cấp cao...
              </p>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mt-4">
            👉 Sau mỗi bước duyệt, hệ thống sẽ tự động cập nhật trạng thái và
            chuyển sang cấp tiếp theo.
          </div>
        </CardSection>

        {/* 4 */}
        <CardSection icon={Settings2} title="4. Trường hợp đặc biệt">
          <ul className="space-y-3">
            {[
              "QL Phòng có thể duyệt thay khi thiếu cấp quản lý.",
              "Quản lý có thể lọc hoặc chọn phòng ban khác để hỗ trợ duyệt.",
              "Nhân viên chỉ xem được đơn của chính mình.",
            ].map((item, index) => (
              <li
                key={index}
                className="flex items-start gap-3 bg-gray-50 rounded-xl p-4"
              >
                <div className="w-2 h-2 rounded-full bg-blue-600 mt-2"></div>

                <span>{item}</span>
              </li>
            ))}
          </ul>
        </CardSection>

        {/* 5 */}
        <CardSection icon={Search} title="5. Bộ lọc & tìm kiếm">
          <div className="grid md:grid-cols-2 gap-4">
            {[
              "Trạng thái đơn",
              "Phòng ban",
              "Chức vụ",
              "Thời gian tạo đơn",
            ].map((item, index) => (
              <div
                key={index}
                className="border rounded-2xl p-4 bg-gray-50 hover:bg-blue-50 transition"
              >
                🔎 {item}
              </div>
            ))}
          </div>
        </CardSection>

        {/* 6 */}
        <CardSection icon={Paperclip} title="6. Đính kèm file minh chứng">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-2xl p-5 border">
              <div className="font-semibold mb-2">📄 Giấy xác nhận y tế</div>

              <p className="text-sm text-gray-600">
                Tải lên giấy xác nhận hoặc giấy ra viện nếu cần.
              </p>
            </div>

            <div className="bg-gray-50 rounded-2xl p-5 border">
              <div className="font-semibold mb-2">🖼️ Hình ảnh minh chứng</div>

              <p className="text-sm text-gray-600">
                Hỗ trợ tải ảnh thực tế hoặc tài liệu liên quan.
              </p>
            </div>
          </div>
        </CardSection>

        {/* 7 */}
        <CardSection icon={ClipboardCheck} title="7. Theo dõi & quản lý đơn">
          <ul className="grid md:grid-cols-2 gap-4">
            {[
              "Xem toàn bộ đơn cá nhân",
              "Theo dõi trạng thái duyệt",
              "Biết người duyệt gần nhất",
              "Cập nhật file đính kèm",
            ].map((item, index) => (
              <li
                key={index}
                className="bg-green-50 border border-green-200 rounded-2xl p-4"
              >
                ✅ {item}
              </li>
            ))}
          </ul>
        </CardSection>

        {/* 9 */}
        <CardSection icon={Lightbulb} title="8. Một số lưu ý quan trọng">
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
              <div className="font-semibold text-blue-700 mb-1">
                📌 Quy tắc tính ngày nghỉ
              </div>

              <ul className="list-disc ml-5 space-y-1 text-sm">
                <li>Hệ thống tự động tính tổng ngày nghỉ.</li>
                <li>Nghỉ nửa ngày sẽ được tính 0.5 ngày.</li>
                <li>Ca đêm sẽ tự động trừ 1 ngày theo quy định.</li>
                <li>
                  Nếu nghỉ nhiều khoảng thời gian, vui lòng tạo nhiều dòng riêng
                  biệt.
                </li>
              </ul>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
              <div className="font-semibold text-red-700 mb-1">
                ❌ Không được tạo ngày nghỉ trùng
              </div>

              <p className="text-sm text-gray-700">
                Hệ thống sẽ tự động kiểm tra ngày nghỉ bị trùng lặp. Nếu có ngày
                bị trùng, đơn sẽ không thể gửi.
              </p>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4">
              <div className="font-semibold text-yellow-700 mb-1">
                ⏰ Thời hạn duyệt đơn
              </div>

              <p className="text-sm text-gray-700">
                Các đơn quá hạn nhiều ngày có thể cần HCNS hỗ trợ xử lý. Quản lý
                nên duyệt đơn sớm để tránh ảnh hưởng chấm công.
              </p>
            </div>

            <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4">
              <div className="font-semibold text-indigo-700 mb-1">
                🔄 Luồng duyệt tự động
              </div>

              <p className="text-sm text-gray-700">
                Sau khi được duyệt, hệ thống sẽ tự chuyển trạng thái sang cấp
                quản lý tiếp theo. Người dùng không cần gửi lại đơn nhiều lần.
              </p>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-2xl p-4">
              <div className="font-semibold text-green-700 mb-1">
                ✅ Khuyến nghị khi tạo đơn
              </div>

              <ul className="list-disc ml-5 space-y-1 text-sm">
                <li>Nhập đầy đủ lý do nghỉ để được duyệt nhanh hơn.</li>
                <li>Kiểm tra kỹ ngày nghỉ trước khi gửi.</li>
                <li>Nếu nghỉ nửa buổi, nên tạo riêng từng dòng.</li>
                <li>Điền thông tin bàn giao công việc rõ ràng.</li>
              </ul>
            </div>
          </div>
        </CardSection>

        {/* FOOTER */}
        <footer className="text-center text-sm text-gray-500 border-t pt-6">
          © {new Date().getFullYear()} - Hệ thống Quản lý Đơn Xin Nghỉ nội bộ
          HTMP
        </footer>
      </div>
    </div>
  );
};

export default HDSD;
