import React from "react";

const HDSD = () => {
  return (
    <div className="p-6 space-y-6 text-gray-800 leading-relaxed">
      <h1 className="text-2xl font-bold text-blue-700">
        🧭 Hướng Dẫn Sử Dụng Phần Mềm Đơn Xin Nghỉ
      </h1>

      <section>
        <h2 className="text-xl font-semibold text-blue-600 mt-4">
          🎯 1. Giới thiệu
        </h2>
        <p>
          Phần mềm <b>Đơn Xin Nghỉ</b> giúp mỗi nhân viên có thể chủ động tạo,
          theo dõi và quản lý đơn nghỉ của chính mình. Hệ thống hỗ trợ quy trình
          duyệt theo cấp bậc quản lý, đảm bảo tính minh bạch và đúng quy trình.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-blue-600 mt-4">
          📝 2. Tạo đơn xin nghỉ
        </h2>
        <ol className="list-decimal ml-6 space-y-2">
          <li>
            Tại màn hình <b>Đơn xin nghỉ</b>, bấm nút <b>“Tạo đơn mới”</b>.
          </li>
          <li>
            Nhập đầy đủ các thông tin:
            <ul className="list-disc ml-6">
              <li>Loại nghỉ (nghỉ phép, nghỉ bệnh, nghỉ việc riêng...)</li>
              <li>Thời gian bắt đầu và kết thúc</li>
              <li>Lý do nghỉ</li>
            </ul>
          </li>
          <li>
            (Tuỳ chọn) Nếu có chứng từ liên quan như <b>giấy ra viện</b> hoặc{" "}
            <b>ảnh xác nhận</b>, chọn <b>“Tải lên ảnh/file”</b> để đính kèm.
          </li>
          <li>Bấm <b>Gửi đơn</b> để hoàn tất. Đơn sẽ được gửi lên hệ thống.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-blue-600 mt-4">
          🔄 3. Luồng phê duyệt
        </h2>
        <p>
          Sau khi đơn được gửi, hệ thống sẽ tự động xác định cấp quản lý phù
          hợp theo quy trình:
        </p>

        <ol className="list-decimal ml-6 space-y-2">
          <li>
            <b>QL Trực Tiếp</b> (Tổ trưởng, Tổ phó, Trưởng ca, NV hỗ trợ QL, NV
            cấp cao) sẽ duyệt đầu tiên.
          </li>
          <li>
            Sau khi QL Trực Tiếp duyệt, đơn chuyển sang{" "}
            <b>QL Bộ Phận</b> (Giám sát, Giám sát cấp cao).
          </li>
          <li>
            Cuối cùng, <b>QL Phòng</b> (Phó phòng, Trưởng phòng, Trưởng phòng
            cấp cao) sẽ duyệt và hoàn tất quy trình.
          </li>
        </ol>

        <p className="mt-3">
          👉 Khi một cấp quản lý duyệt xong, hệ thống sẽ tự động cập nhật trạng
          thái và chuyển đơn sang cấp tiếp theo.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-blue-600 mt-4">
          ⚙️ 4. Trường hợp đặc biệt
        </h2>
        <ul className="list-disc ml-6 space-y-2">
          <li>
            Nếu <b>thiếu QL Trực Tiếp hoặc QL Bộ Phận</b> (ví dụ nghỉ, chuyển
            công tác), <b>QL Phòng</b> có thể <b>duyệt thay</b>. Hệ thống sẽ tự
            cập nhật lại trạng thái đơn.
          </li>
          <li>
            Mỗi cấp quản lý có thể <b>lọc danh sách đơn</b> theo phòng ban, hoặc
            chọn <b>phòng ban khác</b> để hỗ trợ duyệt hộ.
          </li>
          <li>
            Nhân viên chỉ nhìn thấy <b>đơn của chính mình</b>; quản lý sẽ thấy
            đơn của cấp dưới trong phạm vi phụ trách.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-blue-600 mt-4">
          🔍 5. Bộ lọc & tìm kiếm
        </h2>
        <p>
          Ở góc trên cùng của màn hình danh sách, có các <b>bộ lọc</b> giúp bạn
          dễ dàng tìm kiếm đơn theo:
        </p>
        <ul className="list-disc ml-6">
          <li>Trạng thái (Chờ duyệt, Đã duyệt, Từ chối...)</li>
          <li>Phòng ban</li>
          <li>Chức vụ</li>
          <li>Thời gian tạo đơn</li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-blue-600 mt-4">
          📎 6. Thêm ảnh hoặc file minh chứng
        </h2>
        <p>
          Ở mỗi đơn, bạn có thể đính kèm hình ảnh hoặc tệp tin liên quan như:
        </p>
        <ul className="list-disc ml-6">
          <li>Giấy xác nhận y tế</li>
          <li>Hình ảnh thực tế (nếu cần)</li>
        </ul>
        <p>Ảnh và file sẽ hiển thị ngay bên dưới đơn sau khi tải lên.</p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-blue-600 mt-4">
          ✅ 7. Theo dõi và quản lý đơn
        </h2>
        <p>
          Nhân viên có thể xem lại toàn bộ đơn đã tạo trong tab{" "}
          <b>“Cá nhân”</b>. Tại đây hiển thị:
        </p>
        <ul className="list-disc ml-6">
          <li>Danh sách đơn, chỉnh sửa đơn nếu chưa duyệt</li>
          <li>Trạng thái phê duyệt hiện tại</li>
          <li>Người duyệt gần nhất</li>
          <li>Cập nhật giấy tờ kèm theo</li>
        </ul>
        <p>
          Khi đơn được duyệt hoặc từ chối, hệ thống sẽ hiển thị trạng thái tương
          ứng.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-blue-600 mt-4">
          💡 8. Lưu ý chung
        </h2>
        <ul className="list-disc ml-6 space-y-1">
          <li>
            Mỗi nhân viên chỉ được tạo và chỉnh sửa đơn của chính mình, không
            can thiệp được đơn của người khác.
          </li>
          <li>
            Quản lý chỉ được duyệt các đơn thuộc quyền quản lý của mình hoặc
            được phân quyền duyệt hộ.
          </li>
          <li>Vui lòng nhập đầy đủ lý do nghỉ để đảm bảo phê duyệt nhanh.</li>
        </ul>
      </section>

      {/* <section>
        <h2 className="text-xl font-semibold text-blue-600 mt-4">
          🖼️ 9. Hình minh hoạ
        </h2>
        <p>
          (Bạn có thể chụp và chèn ảnh minh hoạ tại đây, ví dụ:
          <b>“Ảnh giao diện tạo đơn”</b>, <b>“Ảnh màn hình duyệt đơn”</b>, v.v.)
        </p>
      </section> */}

      <footer className="pt-4 text-sm text-gray-500 border-t">
        ©{new Date().getFullYear()} - Hệ thống Quản lý đơn xin nghỉ nội bộ
        HTMP
      </footer>
    </div>
  );
};

export default HDSD;
