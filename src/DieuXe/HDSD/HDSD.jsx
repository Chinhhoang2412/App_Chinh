import React from "react";
import {
  FileText,
  Clock3,
  CheckCircle2,
  Truck,
  PlayCircle,
  Flag,
  ClipboardList,
} from "lucide-react";

const steps = [
  {
    title: "Tạo yêu cầu",
    icon: <FileText size={26} />,
    color: "bg-blue-500",
    content: [
      "Người đăng ký tạo yêu cầu điều xe.",
      "Nhập đầy đủ thông tin lộ trình, thời gian sử dụng xe.",
      "Khai báo người đi công tác/tham gia chuyến xe.",
      "Sau khi gửi yêu cầu, hệ thống sẽ chuyển sang trạng thái Chờ duyệt.",
    ],
  },
  {
    title: "Chờ duyệt",
    icon: <Clock3 size={26} />,
    color: "bg-yellow-500",
    content: [
      "Trưởng phòng/Phó phòng tiến hành duyệt yêu cầu.",
      "Hệ thống mặc định hiển thị yêu cầu theo bộ phận của người dùng.",
      "Có thể chọn bộ phận khác để hỗ trợ duyệt chéo.",
      "Hỗ trợ tích chọn nhiều dòng để duyệt hàng loạt.",
      "Sau khi duyệt thành công, đơn sẽ chuyển sang tab Đã duyệt.",
    ],
  },
  {
    title: "Đã duyệt",
    icon: <CheckCircle2 size={26} />,
    color: "bg-green-500",
    content: [
      "Phòng HCNS thực hiện điều xe.",
      "Có thể gom nhiều yêu cầu vào cùng một chuyến xe.",
      "Hoặc tạo riêng từng chuyến xe độc lập.",
      "Chọn tài xế, nhân viên đi cùng và xe phù hợp.",
      "Có thể gán vào chuyến xe đã tồn tại.",
    ],
  },
  {
    title: "Bắt đầu",
    icon: <PlayCircle size={26} />,
    color: "bg-indigo-500",
    content: [
      "Tài xế sử dụng giao diện điện thoại để thao tác.",
      "Xem thông tin chuyến xe và danh sách người tham gia.",
      "Nhập công tơ mét đầu chuyến.",
      "Chụp ảnh công tơ mét đầu.",
      "Bấm Bắt đầu để chuyển trạng thái sang tab Kết thúc.",
    ],
  },
  {
    title: "Kết thúc",
    icon: <Flag size={26} />,
    color: "bg-red-500",
    content: [
      "Tài xế cập nhật thông tin sau khi hoàn thành chuyến đi.",
      "Nhập các chi phí phát sinh trên đường.",
      "Chụp ảnh hóa đơn/chứng từ nếu có.",
      "Nhập công tơ mét cuối chuyến.",
      "Sau khi xác nhận hoàn thành, dữ liệu sẽ chuyển sang tab Hoàn thành.",
    ],
  },
  {
    title: "Hoàn thành",
    icon: <ClipboardList size={26} />,
    color: "bg-gray-700",
    content: [
      "Hiển thị toàn bộ danh sách chuyến xe đã hoàn thành.",
      "Theo dõi lịch sử điều xe.",
      "Kiểm tra tài xế, lộ trình, chi phí và thời gian sử dụng.",
      "Phục vụ tra cứu và báo cáo thống kê.",
    ],
  },
];

const HDSD = () => {
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      {/* Header */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="bg-white rounded-3xl shadow-lg p-8 border">
          <h1 className="text-4xl font-bold text-gray-800 mb-3">
            HƯỚNG DẪN SỬ DỤNG HỆ THỐNG ĐIỀU XE
          </h1>

          <p className="text-gray-600 text-lg leading-8">
            Hệ thống Điều Xe giúp quản lý toàn bộ quy trình đăng ký,
            phê duyệt, điều phối xe và theo dõi chuyến đi một cách tập trung,
            minh bạch và thuận tiện trên cả máy tính lẫn điện thoại.
          </p>
        </div>
      </div>

      {/* Flow */}
      <div className="max-w-6xl mx-auto grid gap-6">
        {steps.map((item, index) => (
          <div
            key={index}
            className="bg-white rounded-3xl shadow-md hover:shadow-xl transition-all duration-300 border overflow-hidden"
          >
            <div className="flex flex-col lg:flex-row">
              {/* Left */}
              <div
                className={`${item.color} text-white lg:w-72 p-6 flex flex-col justify-center items-center`}
              >
                <div className="mb-4 bg-white/20 p-4 rounded-2xl">
                  {item.icon}
                </div>

                <div className="text-center">
                  <p className="text-sm opacity-80 mb-2">
                    BƯỚC {index + 1}
                  </p>

                  <h2 className="text-2xl font-bold">{item.title}</h2>
                </div>
              </div>

              {/* Right */}
              <div className="flex-1 p-6">
                <ul className="space-y-4">
                  {item.content.map((text, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 text-gray-700"
                    >
                      <div
                        className={`min-w-2 h-2 rounded-full mt-3 ${item.color}`}
                      ></div>

                      <span className="leading-7 text-[16px]">{text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="max-w-6xl mx-auto mt-8">
        <div className="bg-white rounded-3xl shadow-md p-6 border">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Lưu ý khi sử dụng
          </h2>

          <div className="grid md:grid-cols-2 gap-4 text-gray-700">
            <div className="bg-gray-50 rounded-2xl p-4">
              ✔ Người dùng cần nhập đầy đủ thông tin trước khi gửi yêu cầu.
            </div>

            <div className="bg-gray-50 rounded-2xl p-4">
              ✔ Tài xế cần cập nhật công tơ mét và hình ảnh chính xác.
            </div>

            <div className="bg-gray-50 rounded-2xl p-4">
              ✔ Có thể duyệt nhiều yêu cầu cùng lúc để tiết kiệm thời gian.
            </div>

            <div className="bg-gray-50 rounded-2xl p-4">
              ✔ Toàn bộ dữ liệu chuyến xe được lưu để phục vụ tra cứu và báo cáo.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HDSD;