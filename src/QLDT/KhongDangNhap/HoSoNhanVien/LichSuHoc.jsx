import React, { useEffect, useState, useCallback, useMemo } from "react"; // Thêm useMemo
import { useNavigate } from "react-router-dom";
import KhoaHocYeuCau from "./KhoaHocYeuCau";

const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";
const API_BASE_URL = 'http://apps.htmp.vn:8000/api/resource'; // Thêm Base URL

// --- HELPER FUNCTIONS ---
const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split("-");
    return `${day}-${month}-${year}`;
};

const formatTime = (timeStr) => {
    if (!timeStr) return "";
    const [hour, minute] = timeStr.split(":");
    return `${hour}:${minute}`;
};

// --- HELPER COMPONENTS ---

// --- ✨ NEW ✨: Modal hiển thị chi tiết lớp học ---
const ClassDetailModal = ({ classDetail, nvResult, onClose, isLoading }) => {
    if (!classDetail && !isLoading) return null; // Ẩn modal nếu không có dữ liệu và không loading

    // Render bảng lịch học
    const renderScheduleTable = () => {
        if (!classDetail?.ngay_hoc || classDetail.ngay_hoc.length === 0) {
            return <p className="text-center text-gray-500 py-4">Chưa có lịch học chi tiết.</p>;
        }
        return (
            <div className="mb-6 rounded-lg overflow-hidden border max-h-48 overflow-y-auto"> {/* Giới hạn chiều cao */}
                <table className="w-full text-sm text-left text-gray-600">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-100 sticky top-0">
                        <tr>
                            <th scope="col" className="px-4 py-2">STT</th>
                            <th scope="col" className="px-4 py-2">Ngày học</th>
                            <th scope="col" className="px-4 py-2">Phòng học</th>
                            <th scope="col" className="px-4 py-2">Giờ bắt đầu</th>
                            <th scope="col" className="px-4 py-2">Giờ kết thúc</th>
                        </tr>
                    </thead>
                    <tbody>
                        {classDetail.ngay_hoc.map((buoi, index) => (
                            <tr key={index} className="bg-white border-b hover:bg-gray-50">
                                <td className="px-4 py-2 font-medium text-gray-900">{index + 1}</td>
                                <td className="px-4 py-2">{formatDate(buoi.date)}</td>
                                <td className="px-4 py-2">{buoi.phong_hoc}</td>
                                <td className="px-4 py-2 font-mono">{formatTime(buoi.gio_bd)}</td>
                                <td className="px-4 py-2 font-mono">{formatTime(buoi.gio_kt)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

     // Render thông tin kết quả của nhân viên
    const renderNvResult = () => {
        if (!nvResult) {
             return <p className="text-center text-gray-500 py-4">Không tìm thấy kết quả của nhân viên này.</p>;
        }
        return (
             <div className="rounded-lg overflow-hidden border">
                 <table className="w-full text-sm text-left text-gray-600">
                     <thead className="text-xs text-gray-700 uppercase bg-gray-100">
                         <tr>
                             <th scope="col" className="px-6 py-3">Điểm Lý thuyết</th>
                             <th scope="col" className="px-6 py-3">Điểm Thực hành</th>
                             <th scope="col" className="px-6 py-3">Kết quả</th>
                         </tr>
                     </thead>
                     <tbody>
                         <tr className="bg-white">
                             <td className="px-6 py-4 text-center">{nvResult.diem_lt ?? 'N/A'}</td>
                             <td className="px-6 py-4 text-center">{nvResult.diem_th ?? 'N/A'}</td>
                             <td className="px-6 py-4 text-center font-semibold">
                                 <span className={`${nvResult.ket_qua === 'OK' ? 'text-green-600' : nvResult.ket_qua === 'NG' ? 'text-red-600' : 'text-gray-600'}`}>
                                     {nvResult.ket_qua || 'N/A'}
                                 </span>
                             </td>
                         </tr>
                     </tbody>
                 </table>
             </div>
        );
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-xl p-6 max-w-4xl w-full max-h-[90vh] flex flex-col"> {/* Giảm max-w */}
                <div className="flex justify-between items-center mb-4 pb-4 border-b">
                    <h2 className="text-xl font-bold text-gray-800">Chi Tiết Lớp Học: {classDetail?.name || "Đang tải..."}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-3xl font-light">&times;</button>
                </div>
                <div className="flex-grow overflow-y-auto pr-2">
                    {isLoading ? (
                        <div className="flex justify-center items-center h-48">
                           <svg className="animate-spin h-8 w-8 text-blue-600" /* ... SVG ... */ ></svg>
                        </div>
                    ) : classDetail ? (
                        <>
                            <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                                <p><strong>Khóa học:</strong> {classDetail.ten_kh}</p>
                                <p><strong>Giảng viên:</strong> {classDetail.ten_gv}</p>
                                <p><strong>Số buổi:</strong> {classDetail.so_buoi}</p>
                                <p><strong>Trạng thái lớp:</strong> {classDetail.trang_thai}</p>
                            </div>

                            <h3 className="text-md font-semibold text-gray-700 mb-2 mt-4">Lịch học chi tiết</h3>
                            {renderScheduleTable()}

                            <h3 className="text-md font-semibold text-gray-700 mb-2 mt-6">Kết quả của bạn</h3>
                            {renderNvResult()}
                        </>
                    ) : (
                         <p className="text-center text-red-500 py-8">Không thể tải chi tiết lớp học.</p>
                    )}
                </div>
                 <div className="flex justify-end pt-4 mt-4 border-t flex-shrink-0">
                   <button onClick={onClose} className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded">Đóng</button>
                 </div>
            </div>
        </div>
    );
};
// --- ✨ KẾT THÚC MODAL MỚI ✨ ---


export default function LichSuHoc({ nvData, onClose }) {
    const navigate = useNavigate();
    const [lichSu, setLichSu] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [completionStats, setCompletionStats] = useState({ completed: 0, total: 0 });

    // State cho modal chi tiết
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [selectedClassForModal, setSelectedClassForModal] = useState(null); // Lưu trữ dữ liệu chi tiết đầy đủ
    const [selectedNvResult, setSelectedNvResult] = useState(null); // Lưu kết quả của NV trong lớp đó
    const [isDetailLoading, setIsDetailLoading] = useState(false);

    const handleStatsUpdate = useCallback((stats) => {
        setCompletionStats(prevStats => {
            if (prevStats.completed !== stats.completed || prevStats.total !== stats.total) {
                return stats;
            }
            return prevStats;
        });
    }, []);

    useEffect(() => {
        setLichSu([]);
        setCompletionStats({ completed: 0, total: 0 });
    }, [nvData?.name]);

    // --- CẬP NHẬT fetchDATA ---
    useEffect(() => {
        if (!nvData?.name) return;

        const fetchData = async () => {
            setLoading(true);
            setError("");
            try {
                // Bước 1: Lấy danh sách tất cả lớp học (chỉ cần name) - Vẫn giữ N+1 nhưng lấy ít dữ liệu hơn
                const listRes = await fetch( `${API_BASE_URL}/Bang%20lop%20hoc?fields=["name"]&limit=500`, { headers: { Authorization: TOKEN } } );
                if (!listRes.ok) throw new Error("Không thể tải danh sách lớp học.");
                const listJson = await listRes.json();
                const allClassNames = (listJson.data || []).map(cls => cls.name);

                // Bước 2: Fetch chi tiết cho từng lớp và lọc client-side (vẫn là N+1)
                const fetchPromises = allClassNames.map(className =>
                    fetch(`${API_BASE_URL}/Bang%20lop%20hoc/${encodeURIComponent(className)}`, { headers: { Authorization: TOKEN } })
                        .then(res => res.ok ? res.json() : Promise.resolve(null)) // Trả về null nếu lỗi
                        .catch(err => { console.error(`Error fetching ${className}:`, err); return null; }) // Log lỗi và trả về null
                );

                const results = await Promise.all(fetchPromises);
                const matchedClasses = [];

                results.forEach(result => {
                    if (result?.data) {
                        const classDetail = result.data;
                        // *** THÊM LOG NGAY ĐÂY ĐỂ KIỂM TRA ***
                    console.log(`Kiểm tra classDetail cho lớp ${classDetail.name}:`, classDetail);
                    // *** 👆👆👆 ***
                        const dsNv = classDetail.ds_nv || [];
                        const foundNv = dsNv.find((nv) => nv.ma_nv === nvData.name);

                        if (foundNv) {
                            matchedClasses.push({
                                // Chỉ lưu các thông tin cần cho bảng chính + thông tin của NV
                                name: classDetail.name,
                                ma_kh: classDetail.ma_kh,
                                ten_kh: classDetail.ten_kh,
                                ten_gv: classDetail.ten_gv,
                                so_buoi: classDetail.so_buoi, // Trường mới
                                ngay_hoc: classDetail.ngay_hoc || [],
                                diem_lt: foundNv.diem_lt,
                                diem_th: foundNv.diem_th,
                                ket_qua: foundNv.ket_qua,
                                trang_thai: classDetail.trang_thai, // Trạng thái của lớp
                                // Không lưu ngay_hoc vào đây để tránh dữ liệu lớn
                            });
                        }
                    }
                });

                // Sắp xếp lịch sử theo name (hoặc bạn có thể sắp xếp theo trường khác nếu muốn)
                matchedClasses.sort((a, b) => (b.name < a.name ? 1 : -1));

                setLichSu(matchedClasses);

            } catch (err) {
                console.error(err);
                setError("Lỗi khi tải lịch sử học.");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [nvData]); // Phụ thuộc vào nvData
    // --- KẾT THÚC CẬP NHẬT ---

    // Hàm mở modal chi tiết
    const handleOpenDetailModal = async (lop) => {
        setIsDetailModalOpen(true);
        setIsDetailLoading(true);
        setSelectedNvResult({ // Lấy kết quả NV từ dữ liệu đã fetch
             diem_lt: lop.diem_lt,
             diem_th: lop.diem_th,
             ket_qua: lop.ket_qua
        });
        setSelectedClassForModal(null); // Reset dữ liệu cũ

        // Fetch lại chi tiết để lấy ngay_hoc đầy đủ
         try {
            const detailRes = await fetch(
               `${API_BASE_URL}/Bang%20lop%20hoc/${encodeURIComponent(lop.name)}`,
               { headers: { Authorization: TOKEN } }
            );
            if (!detailRes.ok) throw new Error("Không thể tải chi tiết lớp.");
            const detailJson = await detailRes.json();
            setSelectedClassForModal(detailJson.data); // Lưu dữ liệu chi tiết đầy đủ
         } catch(err) {
              console.error("Lỗi khi fetch chi tiết cho modal:", err);
              setSelectedClassForModal(null); // Đặt lại nếu lỗi
         } finally {
             setIsDetailLoading(false);
         }
    };

    // Hàm đóng modal chi tiết
    const handleCloseDetailModal = () => {
        setIsDetailModalOpen(false);
        setSelectedClassForModal(null);
        setSelectedNvResult(null);
    };

    if (!nvData) { /* ... No nvData UI ... */ }

    return (
        <div className="flex flex-col h-full p-4 bg-white">
            {/* --- A: Khối trên (Thông tin NV + KhoaHocYeuCau) --- */}
            <div className="flex flex-col lg:flex-row h-auto lg:h-[50%] border-b border-gray-300 pb-4">
                 {/* A1: Avatar + Thông tin */}
                 <div className="w-full lg:w-[30%] flex items-center space-x-6 p-4 border-b lg:border-b-0 lg:border-r border-gray-200">
                      {/* ... Avatar + Info JSX ... */}
                       <img src="/avatar.jpg" alt="Avatar" className="w-32 h-32 rounded-full border shadow"/>
                       <div className="text-gray-800 text-base space-y-1">
                          <p><strong>Họ và tên:</strong> {nvData.ho_va_ten || "Chưa có"}</p>
                          <p><strong>Mã nhân viên:</strong> {nvData.name}</p>
                          <p><strong>Phòng ban:</strong> {nvData.bo_phan || "Chưa có"}</p>
                          <p><strong>Chức danh:</strong> {nvData.chuc_danh || "Chưa có"}</p>
                          <p><strong>Tỷ lệ hoàn thành:</strong> {` ${completionStats.completed}/${completionStats.total} `}</p>
                       </div>
                 </div>
                 {/* A2: Component con */}
                 <KhoaHocYeuCau
                      maNv={nvData.name}
                      lichSuHocTap={lichSu}
                      onStatsUpdate={handleStatsUpdate}
                 />
            </div>

            {/* --- B: Khối dưới (Lịch sử học tập) --- */}
            <div className="flex-grow p-4 mt-4"> {/* Thêm mt-4 */}
                <h2 className="text-lg font-semibold text-gray-700 mb-3">Lịch sử học tập</h2>
                {loading && <p className="text-blue-500">Đang tải dữ liệu...</p>}
                {error && <p className="text-red-500">{error}</p>}
                {!loading && !error && lichSu.length === 0 && ( <p className="text-gray-500 italic">Nhân viên chưa tham gia lớp học nào.</p> )}

                {lichSu.length > 0 && (
                    <div className="max-h-[calc(50vh-80px)] overflow-y-auto border rounded-md"> {/* Điều chỉnh max-h */}
                        <table className="w-full border-separate border-spacing-0 text-sm">
                            <thead className="sticky top-0 bg-blue-100 z-10">
                                {/* --- CẬP NHẬT THEAD BẢNG LỊCH SỬ --- */}
                                <tr className="text-gray-700">
                                    <th className="border px-2 py-1 text-center w-10">STT</th>
                                    <th className="border px-2 py-1 text-left">Mã Lớp</th>
                                    <th className="border px-2 py-1 text-left">Khóa học</th>
                                    <th className="border px-2 py-1 text-left">Giảng viên</th>
                                    <th className="border px-2 py-1 text-center w-20">Số Buổi</th> {/* Thêm cột Số Buổi */}
                                    <th className="border px-2 py-1 text-center">Điểm LT</th>
                                    <th className="border px-2 py-1 text-center">Điểm TH</th>
                                    <th className="border px-2 py-1 text-center">Kết quả</th>
                                    <th className="border px-2 py-1 text-center">Trạng thái lớp</th>
                                    <th className="border px-2 py-1 text-center w-20">Chi Tiết</th> {/* Thêm cột Xem */}
                                </tr>
                                {/* --- KẾT THÚC CẬP NHẬT --- */}
                            </thead>
                            <tbody>
                                {lichSu.map((lop, idx) => (
                                    <tr key={lop.name || idx} className="hover:bg-gray-100">
                                        <td className="border px-2 py-1 text-center">{idx + 1}</td>
                                        <td className="border px-2 py-1">{lop.name}</td>
                                        <td className="border px-2 py-1">{lop.ten_kh}</td>
                                        <td className="border px-2 py-1">{lop.ten_gv}</td>
                                        {/* --- CẬP NHẬT TBODY --- */}
                                        <td className="border px-2 py-1 text-center">{lop.so_buoi}</td> {/* Hiển thị số buổi */}
                                        <td className="border px-2 py-1 text-center">{lop.trang_thai === "Chờ nhập điểm" ? "" : lop.diem_lt ?? ''}</td>
                                        <td className="border px-2 py-1 text-center">{lop.trang_thai === "Chờ nhập điểm" ? "" : lop.diem_th ?? ''}</td>
                                        <td className="border px-2 py-1 text-center">
                                            {(lop.trang_thai === "Chờ xác nhận" || lop.trang_thai === "Chờ nhập điểm") ? "" : (
                                                lop.ket_qua === 'OK' ? <span className="font-bold text-green-500">OK</span>
                                                : lop.ket_qua === 'NG' ? <span className="font-bold text-red-500">NG</span>
                                                : lop.ket_qua
                                            )}
                                        </td>
                                        <td className="border px-2 py-1 text-center">{lop.trang_thai}</td>
                                        <td className="border px-2 py-1 text-center">
                                            <button
                                                onClick={() => handleOpenDetailModal(lop)}
                                                className="text-blue-600 hover:text-blue-800 underline text-xs"
                                            >
                                                Xem
                                            </button>
                                        </td>
                                        {/* --- KẾT THÚC CẬP NHẬT --- */}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

             {/* Render Modal Chi Tiết */}
             {isDetailModalOpen && (
                 <ClassDetailModal
                      classDetail={selectedClassForModal}
                      nvResult={selectedNvResult}
                      onClose={handleCloseDetailModal}
                      isLoading={isDetailLoading}
                 />
             )}
        </div>
    );
}