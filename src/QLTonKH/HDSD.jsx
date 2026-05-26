import React from "react";
import {
  Package,
  Boxes,
  RefreshCcw,
  BarChart3,
  AlertTriangle,
  FileSpreadsheet,
} from "lucide-react";

const Card = ({ icon, title, color, children }) => {
  return (
    <div className="bg-white rounded-3xl shadow-lg border overflow-hidden">
      <div className={`${color} text-white p-5 flex items-center gap-4`}>
        <div className="bg-white/20 p-3 rounded-2xl">{icon}</div>

        <div>
          <h2 className="text-2xl font-bold">{title}</h2>
        </div>
      </div>

      <div className="p-6 space-y-4 text-gray-700 leading-8">
        {children}
      </div>
    </div>
  );
};

const Note = ({ children }) => {
  return (
    <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl text-red-700">
      {children}
    </div>
  );
};

const Info = ({ children }) => {
  return (
    <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-xl text-blue-700">
      {children}
    </div>
  );
};

const HDSD = () => {
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-3xl p-8 shadow-xl">
          <h1 className="text-4xl font-bold mb-4">
            HƯỚNG DẪN SỬ DỤNG PHẦN MỀM QUẢN LÝ TỒN – NHẬP XUẤT
          </h1>

          <p className="text-lg leading-8 text-white/90">
            Hệ thống dùng để theo dõi dữ liệu nhập xuất, tồn kho, điều chỉnh và
            tổng hợp dữ liệu theo tháng. Người dùng cần chọn đúng tab phù hợp
            với mục đích sử dụng để tránh thiếu dữ liệu hoặc tải quá nhiều dữ
            liệu vượt giới hạn hệ thống.
          </p>
        </div>

        {/* Lưu ý chung */}
        <div className="bg-yellow-50 border-2 border-yellow-300 rounded-3xl p-6 shadow">
          <div className="flex items-center gap-3 mb-4">
            <AlertTriangle className="text-yellow-600" size={30} />

            <h2 className="text-2xl font-bold text-yellow-700">
              LƯU Ý QUAN TRỌNG
            </h2>
          </div>

          <div className="space-y-3 text-gray-700 leading-8">
            <p>
              - Hệ thống chỉ hiển thị tối đa khoảng <b>1000 dòng dữ liệu</b>.
            </p>

            <p>
              - Không nên xem dữ liệu chi tiết quá dài (6 tháng, 1 năm...) vì
              dữ liệu quá lớn sẽ dễ bị thiếu hoặc mất dữ liệu.
            </p>

            <p>
              - Khi cần xem dữ liệu chi tiết theo ngày, chỉ nên xem khoảng{" "}
              <b>1 - 2 tháng</b>.
            </p>

            <p>
              - Nếu muốn xem dữ liệu cả năm, nên tải{" "}
              <b>theo từng tháng riêng</b>.
            </p>

            <div className="bg-red-100 text-red-700 rounded-2xl p-4 mt-4">
              👉 Ví dụ:
              <ul className="list-disc ml-6 mt-2 space-y-2">
                <li>
                  Xem dữ liệu 6 tháng → nên tải thành <b>6 file</b>.
                </li>

                <li>
                  Xem dữ liệu 1 năm → nên tải thành <b>12 file theo tháng</b>.
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Tab nhập xuất */}
        <Card
          title="TAB NHẬP XUẤT"
          color="bg-blue-600"
          icon={<Package size={28} />}
        >
          <p>
            - Dùng để xem <b>dữ liệu nhập xuất chi tiết hằng ngày</b>.
          </p>

          <p>
            - Có thể chọn <b>1 hoặc nhiều khách hàng</b>.
          </p>

          <p>
            - Hệ thống sẽ hiển thị đầy đủ:
          </p>

          <ul className="list-disc ml-6 space-y-2">
            <li>Ngày phát sinh</li>
            <li>Mã hàng</li>
            <li>Số lượng nhập</li>
            <li>Số lượng xuất</li>
            <li>Khách hàng</li>
          </ul>

          <Note>
            ⚠ Chỉ nên xem dữ liệu trong khoảng <b>1 - 2 tháng</b>.
            <br />
            Nếu chọn quá dài, hệ thống có thể bị thiếu dữ liệu do giới hạn số
            dòng hiển thị.
          </Note>

          <Info>
            👉 Nếu cần xem dữ liệu cả năm, vui lòng tải từng tháng riêng để đảm
            bảo đầy đủ dữ liệu.
          </Info>
        </Card>

        {/* Tab tồn cuối */}
        <Card
          title="TAB TỒN CUỐI"
          color="bg-green-600"
          icon={<Boxes size={28} />}
        >
          <p>
            - Dùng để xem <b>dữ liệu tồn kho theo từng tháng</b>.
          </p>

          <p>
            - Mỗi tháng bộ phận Kho sẽ cập nhật dữ liệu tồn kho{" "}
            <b>1 lần</b>.
          </p>

          <p>
            - Chọn tháng nào → hệ thống sẽ hiển thị tồn của tháng đó.
          </p>

          <p>- Hệ thống hỗ trợ:</p>

          <ul className="list-disc ml-6 space-y-2">
            <li>Xuất Excel</li>
            <li>Xuất KHSX</li>
          </ul>

          <Info>
            👉 Tab này dùng để xem dữ liệu tổng tồn theo tháng, không phải dữ
            liệu nhập xuất chi tiết từng ngày.
          </Info>
        </Card>

        {/* Xuất tồn nhập xuất */}
        <Card
          title="CHỨC NĂNG XUẤT TỒN – NHẬP XUẤT"
          color="bg-purple-600"
          icon={<FileSpreadsheet size={28} />}
        >
          <p>
            - Chức năng này chỉ sử dụng được khi:
          </p>

          <ul className="list-disc ml-6 space-y-2">
            <li>Đã mở tab Nhập xuất và có dữ liệu</li>
            <li>Đã mở tab Tồn cuối và có dữ liệu</li>
          </ul>

          <p>
            - Sau khi có dữ liệu ở cả 2 tab, hệ thống mới cho phép bấm nút{" "}
            <b>Xuất tồn – nhập xuất</b>.
          </p>

          <p>
            - File xuất ra sẽ bao gồm:
          </p>

          <ul className="list-disc ml-6 space-y-2">
            <li>Dữ liệu tồn cuối</li>
            <li>Dữ liệu nhập xuất</li>
          </ul>

          <Note>
            ⚠ Chỉ nên xuất dữ liệu chi tiết trong khoảng <b>1 - 2 tháng</b>.
          </Note>

          <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-xl text-orange-700">
            👉 Nếu muốn tải dữ liệu 6 tháng hoặc 1 năm:
            <ul className="list-disc ml-6 mt-2 space-y-2">
              <li>6 tháng → tải 6 file theo từng tháng</li>
              <li>1 năm → tải 12 file theo từng tháng</li>
            </ul>
          </div>
        </Card>
        
        {/* Điều chỉnh */}
        <Card
          title="TAB ĐIỀU CHỈNH (2IN1)"
          color="bg-red-600"
          icon={<RefreshCcw size={28} />}
        >
          <div className="space-y-5">
            <div>
              <h3 className="text-xl font-bold text-red-600 mb-2">
                1. Xem điều chỉnh
              </h3>

              <p>
                - Khi kiểm kê thực tế có chênh lệch hoặc thất thoát, bộ phận Kho
                sẽ thực hiện điều chỉnh dữ liệu.
              </p>

              <p>
                - Các dữ liệu điều chỉnh sẽ được hiển thị tại đây.
              </p>

              <p>
                - Có thể lọc theo:
              </p>

              <ul className="list-disc ml-6 mt-2 space-y-2">
                <li>Mã hàng</li>
                <li>Khách hàng</li>
              </ul>
            </div>

            <div className="border-t pt-5">
              <h3 className="text-xl font-bold text-red-600 mb-2">
                2. Check mã hàng
              </h3>

              <p>
                - Dùng để kiểm tra <b>1 mã hàng</b> trong khoảng thời gian từ
                ngày – đến ngày.
              </p>

              <p>
                - Hệ thống sẽ tự động tìm mã hàng đó ở{" "}
                <b>tất cả khách hàng</b>.
              </p>

              <p>
                - Giúp kiểm tra lịch sử nhập xuất của mã hàng trên toàn hệ
                thống.
              </p>
            </div>
          </div>
        </Card>

        {/* Tổng nhập xuất */}
        <Card
          title="TAB TỔNG NHẬP XUẤT"
          color="bg-indigo-600"
          icon={<BarChart3 size={28} />}
        >
          <p>
            - Dùng để xem <b>dữ liệu tổng hợp theo tháng</b>.
          </p>

          <p>
            - Có thể chọn <b>1 hoặc nhiều khách hàng</b>.
          </p>

          <p>
            - Hệ thống sẽ tự động tính toán:
          </p>

          <ul className="list-disc ml-6 space-y-2">
            <li>Tổng nhập</li>
            <li>Tổng xuất</li>
            <li>Dữ liệu theo từng tháng</li>
          </ul>

          <p>
            - Tab này có thể xem dữ liệu trong thời gian dài như:
          </p>

          <ul className="list-disc ml-6 space-y-2">
            <li>6 tháng</li>
            <li>1 năm</li>
          </ul>

          <Info>
            👉 Nếu cần xem dữ liệu chi tiết từng ngày → sử dụng tab{" "}
            <b>Nhập xuất</b>.
          </Info>

          <Note>
            ⚠ Không thể xem dữ liệu chi tiết từng ngày trong cả 1 năm vì dữ
            liệu quá lớn.
          </Note>

          <div className="bg-indigo-50 border-l-4 border-indigo-500 p-4 rounded-xl text-indigo-700">
            👉 Muốn xem dữ liệu chi tiết cả năm → cần tải theo từng tháng để hệ
            thống trả về đầy đủ dữ liệu.
          </div>
        </Card>
      </div>
    </div>
  );
};

export default HDSD;