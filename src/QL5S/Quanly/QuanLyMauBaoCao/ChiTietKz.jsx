import { useState, useEffect } from "react";
import Zoom from "react-medium-image-zoom";
import "react-medium-image-zoom/dist/styles.css";

const ChitietKz = ({ name, onClose }) => {
  const [data, setData] = useState(null);

  const fetchData = async () => {
    try {
      const response = await fetch(
        `https://apps.htmp.vn:444/api/resource/Kaizen/${name}`,
        {
          method: "GET",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        }
      );
      const result = await response.json();
      setData(result.data);
    } catch (error) {
      console.error("Lỗi khi lấy dữ liệu:", error);
    }
  };

  useEffect(() => {
    if (name) fetchData();
  }, [name]);

  const formatCurrency = (value) => {
    if (!value) return "0";
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white p-4 rounded-lg max-w-7xl w-full relative overflow-y-auto max-h-[90vh]">
        <button
          className="absolute top-2 right-2 text-xl z-50 font-bold text-gray-500 hover:text-black"
          onClick={onClose}
        >
          ✖
        </button>

        {/* --- Phần 1: Thông tin & Nội dung --- */}
        <div className="relative border rounded-lg p-4 mb-8 mt-4">
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white px-4 text-lg font-semibold text-gray-700">
            Thông tin & nội dung cải tiến
          </div>
          <div className="px-2 mb-4">
            <strong className="text-2xl font-semibold text-red-600">
              Chủ đề: {data?.chu_de}
            </strong>
          </div>
          <div className="grid grid-cols-5 gap-y-2 p-2 text-sm">
            <div><strong>Ngày:</strong> {data?.ngay}</div>
            <div><strong>Họ tên:</strong> {data?.ho_ten}</div>
            <div><strong>Bộ phận:</strong> {data?.bo_phan}</div>
            <div><strong>Vị trí:</strong> {data?.vi_tri}</div>
            <div><strong>Mã khuôn:</strong> {data?.ma_khuon}</div>
            <div><strong>Mã NV:</strong> {data?.ma_nv}</div>
            <div><strong>Chức danh:</strong> {data?.chuc_danh}</div>
            <div><strong>Phòng ban:</strong> {data?.phong_ban}</div>
            <div><strong>Nhân rộng:</strong> {data?.nhan_rong}</div>
            <div><strong>Mã SP/Mã NVL:</strong> {data?.ma_sp}</div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6">
            {/* Trước cải tiến */}
            <div className="border rounded-md p-4 relative">
              <div className="absolute -top-3 left-4 bg-white px-2 font-semibold text-gray-700">
                Trước cải tiến
              </div>
              <div className="text-center">
                {data?.anh_truoc ? (
                  <Zoom>
                    <img
                      src={`https://apps.htmp.vn:445${data?.anh_truoc}`}
                      className="h-48 mx-auto object-contain mb-2"
                      alt="Ảnh trước"
                    />
                  </Zoom>
                ) : (
                  <div className="h-48 flex items-center justify-center border border-dashed text-gray-400 italic">
                    Không có ảnh trước
                  </div>
                )}
              </div>
              <div className="mt-4">
                <strong className="underline">Vấn đề:</strong>
                <p className="whitespace-pre-line text-sm mt-1">{data?.van_de}</p>
              </div>
            </div>

            {/* Sau cải tiến */}
            <div className="border rounded-md p-4 relative">
              <div className="absolute -top-3 left-4 bg-white px-2 font-semibold text-gray-700">
                Sau cải tiến
              </div>
              <div className="text-center">
                {data?.anh_sau ? (
                  <Zoom>
                    <img
                      src={`https://apps.htmp.vn:445${data?.anh_sau}`}
                      className="h-48 mx-auto object-contain mb-2"
                      alt="Ảnh sau"
                    />
                  </Zoom>
                ) : (
                  <div className="h-48 flex items-center justify-center border border-dashed text-gray-400 italic">
                    Không có ảnh sau
                  </div>
                )}
              </div>
              <div className="mt-4">
                <strong className="underline">Giải pháp:</strong>
                <p className="whitespace-pre-line text-sm mt-1">{data?.giai_phap}</p>
              </div>
            </div>
          </div>
          <div className="mt-4 px-2">
            <strong className="underline">Hạng mục:</strong> {data?.hieu_qua}
          </div>
        </div>

        {/* --- Phần 2: Lợi ích --- */}
        <div className="relative border rounded-lg p-4 mb-8">
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white px-4 text-lg font-semibold text-gray-700">
            Lợi ích
          </div>
          <div className="grid grid-cols-4 gap-4 mb-4 text-sm">
            <div><strong className="underline">Giảm nhân sự:</strong> {data?.giam_nhan_su}</div>
            <div><strong className="underline">Giảm chi phí (vnđ):</strong> {formatCurrency(data?.giam_chi_phi)}</div>
            <div><strong className="underline">Giảm thời gian (h):</strong> {data?.giam_time}</div>
            <div><strong className="underline">Giảm diện tích (m2):</strong> {data?.giam_dien_tich}</div>
            <div className="col-span-3">
              <strong className="underline">Lợi ích khác:</strong>
              <p className="whitespace-pre-line text-sm">{data?.loi_ich}</p>
            </div>
            <div><strong className="underline">Chi phí đầu tư:</strong> {formatCurrency(data?.dau_tu)}</div>
          </div>
        </div>

        {/* --- Phần 3: Kết quả phê duyệt --- */}
        <div className="relative border rounded-lg p-4">
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white px-4 text-lg font-semibold text-gray-700">
            Kết quả đánh giá
          </div>
          <div className="grid grid-cols-6 gap-2 mt-4 text-sm border-b pb-4">
            <div>Ý tưởng: {data?.y_tuong}</div>
            <div>Chi phí: {data?.chi_phi}</div>
            <div>Nhân sự: {data?.nhan_su}</div>
            <div>Sáng tạo: {data?.sang_tao}</div>
            <div>Nỗ lực: {data?.no_luc}</div>
            <div>Phạm vi: {data?.pham_vi}</div>
          </div>

          <div className="grid grid-cols-4 text-blue-600 font-bold mt-4">
            <div>Trưởng BP check: {data?.truong_bp_check}</div>
            <div>Tổng điểm: {data?.total}</div>
            <div>Rank: {data?.rank}</div>
            <div>
              <div className="text-gray-700 font-normal text-xs uppercase">Người phê duyệt:</div>
              <div className="text-blue-700">{data?.approver || "N/A"}</div>
              {data?.rs && (
                <div className="text-blue-800 mt-1 italic font-semibold">
                  RS: {data.rs}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChitietKz;