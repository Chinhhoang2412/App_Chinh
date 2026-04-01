import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import KhoaHocYeuCau from "./KhoaHocYeuCau";

const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";
const API_BASE_URL = 'https://apps.htmp.vn:444/api/resource';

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
    if (!classDetail && !isLoading) return null;

    const renderScheduleTable = () => {
        if (!classDetail?.ngay_hoc || classDetail.ngay_hoc.length === 0) {
            return <p className="text-center text-gray-500 py-4">Chưa có lịch học chi tiết.</p>;
        }
        return (
            <div className="mb-6 rounded-lg overflow-hidden border max-h-48 overflow-y-auto">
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

        // --- BẮT ĐẦU LOGIC MỚI ---
        // Điều kiện để hiển thị điểm: TT Học viên là "Tham gia" VÀ Trạng thái lớp là "Hoàn thành"
        const classStatus = classDetail?.trang_thai;
        const studentStatus = nvResult.trang_thai_hoc_vien;
        const showScores = studentStatus === "Tham gia" && classStatus === "Hoàn thành";
        // --- KẾT THÚC LOGIC MỚI ---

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
                            {/* Áp dụng logic `showScores` */}
                            <td className="px-6 py-4 text-center">{showScores ? (nvResult.diem_lt ?? '') : ''}</td>
                            <td className="px-6 py-4 text-center">{showScores ? (nvResult.diem_th ?? '') : ''}</td>
                            <td className="px-6 py-4 text-center font-semibold">
                                {showScores ? (
                                    nvResult.ket_qua === 'OK' ? <span className="text-green-600">OK</span> :
                                    nvResult.ket_qua === 'NG' ? <span className="text-red-600">NG</span> :
                                    (nvResult.ket_qua ?? '')
                                ) : ''}
                            </td>
                         </tr>
                     </tbody>
                 </table>
             </div>
        );
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-xl p-6 max-w-4xl w-full max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center mb-4 pb-4 border-b">
                    <h2 className="text-xl font-bold text-gray-800">Chi Tiết Lớp Học: {classDetail?.name || "Đang tải..."}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-3xl font-light">&times;</button>
                </div>
                <div className="flex-grow overflow-y-auto pr-2">
                    {isLoading ? (
                        <div className="flex justify-center items-center h-48">
                           <svg className="animate-spin h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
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

    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [selectedClassForModal, setSelectedClassForModal] = useState(null);
    const [selectedNvResult, setSelectedNvResult] = useState(null);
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

    useEffect(() => {
        if (!nvData?.name) return;

        const fetchData = async () => {
            setLoading(true);
            setError("");
            try {
                const listRes = await fetch( `${API_BASE_URL}/Bang%20lop%20hoc?fields=["name"]&limit=500`, { headers: { Authorization: TOKEN } } );
                if (!listRes.ok) throw new Error("Không thể tải danh sách lớp học.");
                const listJson = await listRes.json();
                const allClassNames = (listJson.data || []).map(cls => cls.name);

                const fetchPromises = allClassNames.map(className =>
                    fetch(`${API_BASE_URL}/Bang%20lop%20hoc/${encodeURIComponent(className)}`, { headers: { Authorization: TOKEN } })
                        .then(res => res.ok ? res.json() : Promise.resolve(null))
                        .catch(err => { console.error(`Error fetching ${className}:`, err); return null; })
                );

                const results = await Promise.all(fetchPromises);
                const matchedClasses = [];

                results.forEach(result => {
                    if (result?.data) {
                        const classDetail = result.data;
                        const dsNv = classDetail.ds_nv || [];
                        const foundNv = dsNv.find((nv) => nv.ma_nv === nvData.name);

                        if (foundNv) {
                            matchedClasses.push({
                                name: classDetail.name,
                                ma_kh: classDetail.ma_kh,
                                ten_kh: classDetail.ten_kh,
                                ten_gv: classDetail.ten_gv,
                                so_buoi: classDetail.so_buoi,
                                ngay_hoc: classDetail.ngay_hoc || [],
                                diem_lt: foundNv.diem_lt,
                                diem_th: foundNv.diem_th,
                                ket_qua: foundNv.ket_qua,
                                trang_thai_hoc_vien: foundNv.trang_thai, // Đây là TT Học viên
                                trang_thai: classDetail.trang_thai, // Đây là Trạng thái lớp
                            });
                        }
                    }
                });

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
    }, [nvData?.name]);

    // Hàm mở modal chi tiết
    const handleOpenDetailModal = async (lop) => {
        setIsDetailModalOpen(true);
        setIsDetailLoading(true);
        
        // --- SỬA LOGIC ---
        // Gửi cả trang_thai_hoc_vien vào modal
        setSelectedNvResult({ 
             diem_lt: lop.diem_lt,
             diem_th: lop.diem_th,
             ket_qua: lop.ket_qua,
             trang_thai_hoc_vien: lop.trang_thai_hoc_vien // <-- Thêm dòng này
        });
        // --- KẾT THÚC SỬA ---

        setSelectedClassForModal(null); 

         try {
             const detailRes = await fetch(
                `${API_BASE_URL}/Bang%20lop%20hoc/${encodeURIComponent(lop.name)}`,
                { headers: { Authorization: TOKEN } }
             );
             if (!detailRes.ok) throw new Error("Không thể tải chi tiết lớp.");
             const detailJson = await detailRes.json();
             setSelectedClassForModal(detailJson.data);
         } catch(err) {
              console.error("Lỗi khi fetch chi tiết cho modal:", err);
              setSelectedClassForModal(null);
         } finally {
              setIsDetailLoading(false);
         }
    };

    const handleCloseDetailModal = () => {
        setIsDetailModalOpen(false);
        setSelectedClassForModal(null);
        setSelectedNvResult(null);
    };

    const soLopHoanThanh = useMemo(() => {
        return lichSu.filter(lop => lop.trang_thai === "Hoàn thành").length;
    }, [lichSu]);

    if (!nvData) { /* ... No nvData UI ... */ }

    return (
        <div className="flex flex-col h-full p-4 bg-white">
            {/* --- A: Khối trên (Thông tin NV + KhoaHocYeuCau) --- */}
            <div className="flex flex-col lg:flex-row h-auto lg:h-[50%] border-b border-gray-300 pb-4">
                 {/* A1: Avatar + Thông tin */}
                 <div className="w-full lg:w-[30%] flex items-center space-x-6 p-4 border-b lg:border-b-0 lg:border-r border-gray-200">
                     <img src="/avatar.jpg" alt="Avatar" className="w-32 h-32 rounded-full border shadow"/>
                     <div className="text-gray-800 text-base space-y-1">
                         <p><strong>Họ và tên:</strong> {nvData.ho_va_ten || "Chưa có"}</p>
                         <p><strong>Mã nhân viên:</strong> {nvData.name}</p>
                         <p><strong>Phòng ban:</strong> {nvData.bo_phan || "Chưa có"}</p>
                         <p><strong>Chức danh:</strong> {nvData.chuc_danh || "Chưa có"}</p>
                         <p><strong>Tỷ lệ hoàn thành:</strong> {` ${completionStats.completed}/${completionStats.total} `}</p>
                         <p><strong>Số lớp hoàn thành:</strong> {soLopHoanThanh}</p>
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
            <div className="flex-grow p-4 mt-4">
                <h2 className="text-lg font-semibold text-gray-700 mb-3">Lịch sử học tập</h2>
                {loading && <p className="text-blue-500">Đang tải dữ liệu...</p>}
                {error && <p className="text-red-500">{error}</p>}
                {!loading && !error && lichSu.length === 0 && ( <p className="text-gray-500 italic">Nhân viên chưa tham gia lớp học nào.</p> )}

                {lichSu.length > 0 && (
                    <div className="max-h-[calc(50vh-80px)] overflow-y-auto border rounded-md">
                        <table className="w-full border-separate border-spacing-0 text-sm">
                            <thead className="sticky top-0 bg-blue-100 z-10">
                                <tr className="text-gray-700">
                                    <th className="border px-2 py-1 text-center w-10">STT</th>
                                    <th className="border px-2 py-1 text-left">Mã Lớp</th>
                                    <th className="border px-2 py-1 text-left">Khóa học</th>
                                    <th className="border px-2 py-1 text-left">Giảng viên</th>
                                    <th className="border px-2 py-1 text-center w-20">Số Buổi</th>
                                    <th className="border px-2 py-1 text-center">Điểm LT</th>
                                    <th className="border px-2 py-1 text-center">Điểm TH</th>
                                    <th className="border px-2 py-1 text-center">Kết quả</th>
                                    <th className="border px-2 py-1 text-center">TT Học viên</th>
                                    <th className="border px-2 py-1 text-center">Trạng thái lớp</th>
                                    <th className="border px-2 py-1 text-center w-20">Chi Tiết</th>
                                </tr>
                            </thead>
                            <tbody>
                                {lichSu.map((lop, idx) => {
                                    // --- BẮT ĐẦU LOGIC MỚI ---
                                    // Điều kiện để hiển thị điểm: TT Học viên là "Tham gia" VÀ Trạng thái lớp là "Hoàn thành"
                                    const showScores = lop.trang_thai_hoc_vien === "Tham gia" && lop.trang_thai === "Hoàn thành";
                                    // --- KẾT THÚC LOGIC MỚI ---

                                    return (
                                        <tr key={lop.name || idx} className="hover:bg-gray-100">
                                            <td className="border px-2 py-1 text-center">{idx + 1}</td>
                                            <td className="border px-2 py-1">{lop.name}</td>
                                            <td className="border px-2 py-1">{lop.ten_kh}</td>
                                            <td className="border px-2 py-1">{lop.ten_gv}</td>
                                            <td className="border px-2 py-1 text-center">{lop.so_buoi}</td>
                                            
                                            {/* Áp dụng logic `showScores` */}
                                            <td className="border px-2 py-1 text-center">{showScores ? (lop.diem_lt ?? '') : ''}</td>
                                            <td className="border px-2 py-1 text-center">{showScores ? (lop.diem_th ?? '') : ''}</td>
                                            <td className="border px-2 py-1 text-center">
                                                {showScores ? (
                                                    lop.ket_qua === 'OK' ? <span className="font-bold text-green-500">OK</span> :
                                                    lop.ket_qua === 'NG' ? <span className="font-bold text-red-500">NG</span> :
                                                    (lop.ket_qua ?? '')
                                                ) : ''}
                                            </td>

                                            <td className="border px-2 py-1 text-center">{lop.trang_thai_hoc_vien ?? ''}</td>
                                            <td className="border px-2 py-1 text-center">{lop.trang_thai}</td>
                                            <td className="border px-2 py-1 text-center">
                                                <button
                                                    onClick={() => handleOpenDetailModal(lop)}
                                                    className="text-blue-600 hover:text-blue-800 underline text-xs"
                                                >
                                                    Xem
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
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