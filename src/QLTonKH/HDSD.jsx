import React from "react";

const HDSD = () => {
  return (
    <div className="p-4 space-y-4">
      <h2 className="text-xl font-bold">
        HƯỚNG DẪN SỬ DỤNG PHẦN MỀM QUẢN LÝ TỒN – NHẬP XUẤT
      </h2>

      <div className="space-y-2">
        <h3 className="font-semibold">1. Chọn khoảng thời gian</h3>
        <p>
          - Khi cần lấy dữ liệu <b>chính xác của tháng nào</b>, vui lòng chọn
          <b> ngày bắt đầu là mùng 1 của tháng đó</b>.
        </p>
        <p>
          - <b>Không được chọn ngày khác trong cùng tháng</b> (ví dụ: mùng 2, mùng
          5...) làm ngày bắt đầu.
        </p>
        <p className="text-red-600">
          👉 Nếu chọn sai ngày bắt đầu, hệ thống sẽ{" "}
          <b>bỏ qua dữ liệu nhập xuất trước ngày được chọn</b>, dẫn đến kết quả{" "}
          <b>tồn, nhập, xuất của tháng đó không chính xác</b>.
        </p>
      </div>

      <div className="space-y-2">
        <h3 className="font-semibold">
          2. Tab Nhập xuất
        </h3>
        <p>
          - Người dùng <b>chọn Khách hàng</b> cần theo dõi.
        </p>
        <p>
          - Hệ thống sẽ hiển thị <b>danh sách nhập – xuất vật tư theo từng ngày</b>
          trong khoảng thời gian <b>Từ ngày – Đến ngày</b> đã chọn.
        </p>
        <p>
          - Dữ liệu bao gồm đầy đủ <b>ngày phát sinh, mã vật tư, số lượng nhập,
          số lượng xuất</b>.
        </p>
      </div>

      <div className="space-y-2">
        <h3 className="font-semibold">
          3. Tab Tồn cuối
        </h3>
        <p>
          - Hiển thị <b>tất cả tồn kho tại các khách hàng</b>.
        </p>
        <p>
          - Dữ liệu bao gồm:
          <ul className="list-disc list-inside ml-4">
            <li>Tồn đầu</li>
            <li>Tổng nhập</li>
            <li>Tổng xuất</li>
            <li>Tồn cuối</li>
          </ul>
        </p>
        <p>
          - <b>Mỗi tháng Kho sẽ cập nhật tồn đầu vào ngày mùng 1 của tháng đó</b>.
        </p>
        <p className="text-red-600">
          👉 Ví dụ:
        </p>
        <ul className="list-disc list-inside ml-4 text-red-600">
          <li>
            Chọn <b>Từ ngày 01/11 đến 30/12</b> → hệ thống sẽ lấy{" "}
            <b>tồn đầu của tháng 11</b>.
          </li>
          <li>
            Chọn <b>Từ ngày 01/12</b> → hệ thống sẽ hiển thị{" "}
            <b>tồn của tháng 12</b>.
          </li>
        </ul>
      </div>

      <div className="space-y-2">
        <h3 className="font-semibold">
          4. Nút Xuất Tồn – Nhập xuất (Dành cho Sale)
        </h3>
        <p>
          - Nút này dùng cho <b>Sale</b> để xuất báo cáo tổng hợp.
        </p>
        <p>
          - File xuất ra bao gồm:
          <ul className="list-disc list-inside ml-4">
            <li>Dữ liệu tồn cuối</li>
            <li>Dữ liệu nhập xuất</li>
            <li>Dữ liệu ở <b>cả 2 tab</b> trong hệ thống</li>
          </ul>
        </p>
        <p className="text-red-600">
          👉 Cần đảm bảo <b>đã có dữ liệu ở cả 2 tab</b> để báo cáo đầy đủ.
        </p>
      </div>

      <div className="space-y-2">
        <h3 className="font-semibold">5. Nút xuất KHSX</h3>
        <p>
          - Dành cho <b>KHSX</b>.
        </p>
        <p>
          - Dùng để xuất <b>tồn cuối theo từng ngày</b> tại thời điểm được chọn.
        </p>
        <p>
          - Hệ thống sẽ lấy tồn theo <b>khoảng Từ ngày – Đến ngày</b>.
        </p>
      </div>

      <div className="space-y-2">
        <h3 className="font-semibold">6. Tab điều chỉnh (2in1)</h3>
        <p>
          - Dùng để kiểm tra các vật tư đã được <b>điều chỉnh</b> khi đối chiếu với
          khách hàng.
        </p>
        <p>
          - Cho phép kiểm tra <b>tồn của từng mã vật tư</b> tại tất cả khách hàng
          (chỉ kiểm tra từng mã).
        </p>
      </div>
    </div>
  );
};

export default HDSD; 
