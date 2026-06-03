import React, { useState, useEffect, useMemo } from "react";

// Cache để lưu trữ danh sách, tránh gọi API nhiều lần không cần thiết
let employeeListCache = null;
let trainingProgramsCache = null;

const API_TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

// --- HELPER FUNCTIONS ---

// Hàm helper để chuyển đổi ngày 'YYYY-MM-DD' hoặc 'DD-MM-YYYY' sang dạng Date để so sánh
const parseDateToSort = (dateString) => {
    if (!dateString) return null;
    // Kiểm tra định dạng YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        const [year, month, day] = dateString.split('-');
        // new Date(year, monthIndex, day) - month is 0-indexed
        return new Date(year, month - 1, day);
    }
    // Kiểm tra định dạng DD-MM-YYYY
    if (/^\d{2}-\d{2}-\d{4}$/.test(dateString)) {
        const [day, month, year] = dateString.split('-');
        return new Date(year, month - 1, day);
    }
    console.warn("Invalid date format for sorting:", dateString);
    return null; // Trả về null nếu định dạng không đúng
};

// Hàm format ngày hiển thị (DD-MM-YYYY)
const formatDateDisplay = (dateStr) => {
    if (!dateStr) return "-"; // Trả về '-' nếu không có ngày
     // Nếu đầu vào là YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
         const [year, month, day] = dateStr.split("-");
         return `${day}-${month}-${year}`;
    }
    // Nếu đầu vào đã là DD-MM-YYYY hoặc định dạng khác
    return dateStr;
}

// --- COMPONENT CHÍNH ---
export default function KhoaHocYeuCau({ maNv, lichSuHocTap, onStatsUpdate }) {
    const [employeeInfo, setEmployeeInfo] = useState(null);
    const [requiredCourses, setRequiredCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch thông tin nhân viên và khóa học yêu cầu
    useEffect(() => {
        if (!maNv) {
            setEmployeeInfo(null);
            setRequiredCourses([]);
            setError("");
            // Báo cáo số liệu rỗng lên cha khi không có nhân viên
            if (typeof onStatsUpdate === 'function') {
                onStatsUpdate({ completed: 0, total: 0 });
            }
            return;
        }

        const findData = async () => {
            setLoading(true);
            setError("");
            try {
                // Fetch employee list (using cache)
                let allEmployees = employeeListCache;
                if (!allEmployees) {
                    // *** LƯU Ý: Sửa lại URL API nếu cần ***
                    const empRes = await fetch("https://ungdung.htmp.vn/api/dsnvall/");
                    if (!empRes.ok) throw new Error("Lỗi khi tải danh sách nhân viên.");
                    allEmployees = await empRes.json();
                    employeeListCache = allEmployees;
                }
                const currentEmployee = allEmployees.find((nv) => nv.manv === maNv);

                if (currentEmployee) {
                    setEmployeeInfo(currentEmployee);

                    // Fetch training programs (using cache)
                    let allPrograms = trainingProgramsCache;
                    if (!allPrograms) {
                        const programRes = await fetch(
                            `http://apps.htmp.vn:8000/api/resource/Bang%20chuong%20trinh%20hoc%20theo%20cap%20bac?fields=["chuc_danh","ma_kh","ten_kh"]&limit=500`,
                            { headers: { Authorization: API_TOKEN } }
                        );
                        if (!programRes.ok) throw new Error("Không thể tải chương trình học.");
                        const programJson = await programRes.json();
                        allPrograms = programJson.data || [];
                        trainingProgramsCache = allPrograms;
                    }
                    // Đảm bảo tên trường chức danh khớp (ví dụ: 'chucdanh' hoặc 'chuc_danh')
                    const employeeDesignation = currentEmployee.chucdanh || currentEmployee.chuc_danh;
                    const matchedCourses = allPrograms.filter(
                        (program) => program.chuc_danh === employeeDesignation
                    );
                    setRequiredCourses(matchedCourses);

                } else {
                    setError(`Không tìm thấy thông tin cho mã nhân viên: ${maNv}`);
                    setRequiredCourses([]); // Đảm bảo reset khi không tìm thấy
                }
            } catch (err) {
                console.error("Lỗi khi fetch dữ liệu:", err);
                setError("Không thể kết nối đến server hoặc có lỗi xảy ra.");
            } finally {
                setLoading(false);
            }
        };

        findData();
    }, [maNv, onStatsUpdate]); // Thêm onStatsUpdate vào dependency array

    // --- ✨ CẬP NHẬT useMemo ĐỂ TÍNH NGÀY ĐÁNH GIÁ ✨ ---
    const displayCourses = useMemo(() => {
        if (requiredCourses.length === 0) {
            return [];
        }

        return requiredCourses.map(course => {
            // Lọc ra các lần học đã Hoàn thành của khóa này
            const completedEntries = (lichSuHocTap || []).filter(
                historyItem =>
                    historyItem.ma_kh === course.ma_kh &&
                    historyItem.trang_thai === 'Hoàn thành'
            );

            // Nếu có lần học hoàn thành
            if (completedEntries.length > 0) {
                // Sắp xếp để tìm lần học gần nhất dựa vào ngày cuối cùng
                completedEntries.sort((a, b) => {
                     const getLastDate = (lop) => {
                         if (!lop.ngay_hoc || lop.ngay_hoc.length === 0) return new Date(0);
                         const lastSession = lop.ngay_hoc[lop.ngay_hoc.length - 1];
                         // Dùng ngày + giờ kết thúc (nếu có) để so sánh chính xác hơn
                         // Sử dụng parseDateToSort để xử lý định dạng YYYY-MM-DD
                         return parseDateToSort(lastSession.date + 'T' + (lastSession.gio_kt || '23:59:59')) || new Date(0);
                     };
                    return getLastDate(b) - getLastDate(a); // Giảm dần -> Gần nhất lên đầu
                });

                const mostRecentEntry = completedEntries[0]; // Lấy lần hoàn thành gần nhất
                let evaluationDate = "-"; // Ngày đánh giá mặc định

                // Áp dụng logic ngày đánh giá mới
                const ngayHocArray = mostRecentEntry.ngay_hoc;
                if (ngayHocArray && ngayHocArray.length > 0) {
                    // Kiểm tra so_buoi có tồn tại và là số hợp lệ không
                    const numberOfSessions = parseInt(mostRecentEntry.so_buoi, 10);
                    if (!isNaN(numberOfSessions)) {
                        if (numberOfSessions === 1) {
                             // Lấy ngày buổi đầu (và duy nhất)
                             evaluationDate = formatDateDisplay(ngayHocArray[0]?.date);
                        } else if (numberOfSessions > 1) {
                             // Lấy ngày buổi cuối cùng
                             evaluationDate = formatDateDisplay(ngayHocArray[ngayHocArray.length - 1]?.date);
                        }
                    } else {
                        // Nếu so_buoi không hợp lệ, thử dựa vào độ dài mảng ngay_hoc
                        if(ngayHocArray.length === 1){
                             evaluationDate = formatDateDisplay(ngayHocArray[0]?.date);
                        } else if (ngayHocArray.length > 1){
                             evaluationDate = formatDateDisplay(ngayHocArray[ngayHocArray.length - 1]?.date);
                        }
                    }
                }

                return {
                    ...course,
                    ket_qua: mostRecentEntry.ket_qua,
                    ngay_danh_gia: evaluationDate, // Gán ngày đã tính toán
                };
            }

            // Kiểm tra xem có đang học dở không
            const inProgressEntry = (lichSuHocTap || []).find(
                historyItem =>
                    historyItem.ma_kh === course.ma_kh &&
                    (historyItem.trang_thai === 'Chờ nhập điểm' || historyItem.trang_thai === 'Chưa hoàn thành' || historyItem.trang_thai === 'Chờ xác nhận') // Các trạng thái đang diễn ra
            );

            if (inProgressEntry) {
                return { ...course, ket_qua: "Đang học", ngay_danh_gia: "-" };
            }

            // Nếu không hoàn thành, không đang học -> Chưa học
            return { ...course, ket_qua: "Chưa học", ngay_danh_gia: "-" };
        });
    }, [requiredCourses, lichSuHocTap]);
    // --- KẾT THÚC CẬP NHẬT useMemo ---


    useEffect(() => {
        // Cập nhật thống kê lên component cha
        if (typeof onStatsUpdate === 'function') {
            const total = displayCourses.length;
            // Chỉ tính những khóa có kết quả là "OK" (Đạt)
            const completed = displayCourses.filter(course => course.ket_qua === 'OK').length;

            onStatsUpdate({ completed, total });
        }
    }, [displayCourses, onStatsUpdate]);

    const renderContent = () => {
        if (loading) {
            return <p className="text-gray-500 italic text-sm">Đang tải thông tin...</p>;
        }
        if (error) {
            return <p className="text-red-600 italic text-sm">{error}</p>;
        }
        if (!employeeInfo) {
            // Không hiển thị gì nếu chưa có thông tin NV (component cha sẽ hiển thị thông báo)
            return null;
        }
        if (requiredCourses.length === 0 && !loading) { // Thêm check !loading
            return <p className="italic text-gray-500 text-sm">Chức danh này không có khóa học nào được yêu cầu.</p>;
        }

        return (
            <div className="max-h-[240px] overflow-y-auto border rounded-md">
                <table className="w-full border-collapse text-left text-sm">
                    <thead className="sticky top-[-1px] bg-blue-100 z-10">
                        <tr className="bg-blue-100 text-gray-700"> {/* Thêm text-gray-700 */}
                            <th className="border p-2 w-16 text-center">STT</th>
                            <th className="border p-2">Tên khóa học</th>
                            <th className="border p-2 text-center">Kết quả</th>
                            <th className="border p-2 text-center">Ngày đánh giá</th>
                        </tr>
                    </thead>
                    <tbody>
                        {displayCourses.map((course, index) => (
                            <tr key={course.ma_kh || index} className="hover:bg-gray-50">
                                <td className="border p-2 text-center">{index + 1}</td>
                                <td className="border p-2">{course.ten_kh}</td>
                                <td className="border p-2 text-center">
                                    {
                                        course.ket_qua === 'OK' ? (
                                            <span className="font-bold text-green-500">OK</span>
                                        ) : course.ket_qua === 'NG' ? (
                                            <span className="font-bold text-red-500">NG</span>
                                        ) : (
                                            // Hiển thị trạng thái khác nếu có (Đang học, Chưa học)
                                            <span className="text-gray-500 italic">{course.ket_qua}</span>
                                        )
                                    }
                                </td>
                                <td className="border p-2 text-center">{course.ngay_danh_gia}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

    return (
        <div className="w-full lg:w-[70%] p-4">
            <h3 className="text-lg font-semibold text-gray-700 mb-3">Khóa học yêu cầu</h3>
            {renderContent()}
        </div>
    );
}