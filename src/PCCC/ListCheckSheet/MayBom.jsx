import React from 'react';
// Import các tiện ích cần thiết cho việc render bảng con ds_vd
import { PlaceholderImage, getFileUrl } from './commonUtils'; 

// --- I. SCHEMA CHI TIẾT (detailSchema) cho Máy Bơm PCCC ---

// Do doctype này có nhiều trường thông tin chung, chúng ta sẽ định nghĩa chúng đầu tiên
export const detailSchema = [
    { fieldname: 'bp_kt', label: 'Bộ phận kiểm tra', fieldtype: 'Heading', skipRender: true }, 
    
    // HÀNG 1: Mã NV / Người kiểm tra / Bộ phận được kiểm tra / Ngày
    { fieldname: 'ma_nv', label: 'Mã nhân viên kiểm tra', fieldtype: 'Link', span: 1, linkDoctype: 'HCNS - QL Nhan su' },
    { fieldname: 'người_kiểm_tra', label: 'Người kiểm tra', fieldtype: 'Data', span: 1 },
    { fieldname: 'bp', label: 'Bộ phận được kiểm tra', fieldtype: 'Link', span: 1, linkDoctype: 'HCNS - Bo phan' },
    { fieldname: 'date', label: 'Ngày', fieldtype: 'Date', span: 1 },
    
    // HÀNG 2: NG / OK / Số VĐ (Dùng chung 3 cột cuối)
    { fieldname: 'ng', label: 'Số lượng NG', fieldtype: 'Int', span: 1 },
    { fieldname: 'ok', label: 'Số lượng OK', fieldtype: 'Int', span: 1 },
    { fieldname: 'van_de', label: 'Số vấn đề', fieldtype: 'Int', span: 1 },
    
    // Reset dòng và bắt đầu danh sách kiểm tra
    { fieldname: 'section_break_ehdy', fieldtype: 'Section Break', label: 'Danh sách kiểm tra Máy Bơm PCCC' },
    
    // CỘT 1 (Phần đầu)
    { fieldname: '1a', label: 'Nguồn điện cấp cho tủ điều khiển ổn định', fieldtype: 'Heading' },
    { fieldname: '1b', label: 'Điện áp ổn định, không ngắt nguồn', fieldtype: 'Check' },
    { fieldname: '2a', label: 'Công tắc, đèn báo, tín hiệu tủ điều khiển hoạt động bình thường', fieldtype: 'Heading' },
    { fieldname: '2b', label: 'Các đèn báo sáng đúng trạng thái, không lỗi tín hiệu', fieldtype: 'Check' },
    { fieldname: '3a', label: 'Áp lực đồng hồ đo trên đường ống đạt mức quy định', fieldtype: 'Heading' },
    { fieldname: '3b', label: 'Áp lực theo thiết kế (thường 6–10 bar tùy hệ thống)', fieldtype: 'Check' },
    { fieldname: '4a', label: 'Máy bơm chính hoạt động ổn định (test định kỳ)', fieldtype: 'Heading' },
    { fieldname: '4b', label: 'Khởi động tốt, không rung, không rò rỉ', fieldtype: 'Check' },
    { fieldname: '5a', label: 'Máy bơm dự phòng hoạt động tốt khi chuyển đổi tự động', fieldtype: 'Heading' },
    { fieldname: '5b', label: 'Tự động chuyển đổi khi bơm chính ngắt', fieldtype: 'Check' },
    { fieldname: '6a', label: 'Bơm diesel (nếu có) dễ khởi động, hoạt động ổn định', fieldtype: 'Heading' },
    { fieldname: '6b', label: 'Khởi động nhanh, không khói đen quá mức', fieldtype: 'Check' },
    { fieldname: '7a', label: 'Mực dầu, nước làm mát và ắc quy của động cơ diesel còn đủ', fieldtype: 'Heading' },
    { fieldname: '7b', label: 'Dầu đủ vạch, nước làm mát đúng mức, ắc quy sạc đầy', fieldtype: 'Check' },
    { fieldname: '8a', label: 'Không có hiện tượng rò rỉ nước, dầu, rung lắc bất thường', fieldtype: 'Heading' },
    { fieldname: '8b', label: 'Không có dấu hiệu rò rỉ hoặc hư hỏng vật lý', fieldtype: 'Check' },
    
    { fieldname: 'column_break_dkwa', fieldtype: 'Column Break' }, // NGẮT CỘT
    
    // CỘT 2 (Phần sau)
    { fieldname: '9a', label: 'Van chặn, van một chiều hoạt động đúng, không kẹt', fieldtype: 'Heading' },
    { fieldname: '9b', label: 'Mở/đóng trơn tru, không bị cứng hay nghẹt', fieldtype: 'Check' },
    { fieldname: '10a', label: 'Ống dẫn nước không nứt, gãy, gỉ sét hay nghẹt cặn', fieldtype: 'Heading' },
    { fieldname: '10b', label: 'Ống thông suốt, không xuống cấp', fieldtype: 'Check' },
    { fieldname: '11a', label: 'Hệ thống báo động khi bơm chạy hoạt động bình thường', fieldtype: 'Heading' },
    { fieldname: '11b', label: 'Chuông/báo động kích hoạt khi bơm chạy', fieldtype: 'Check' },
    { fieldname: '12a', label: 'Ngoại quan', fieldtype: 'Heading' },
    { fieldname: '12b', label: 'Không méo, vỡ bất thường, dây điện không rách hở', fieldtype: 'Check' },
    { fieldname: '13a', label: 'Có dán PIC SĐT', fieldtype: 'Heading' },
    { fieldname: '13b', label: 'Update mới đọc rõ', fieldtype: 'Check' },
    { fieldname: '14a', label: 'Có check sheet theo dõi hàng ngày', fieldtype: 'Heading' },
    { fieldname: '14b', label: 'Ghi chép đầy đủ , Có chữ ký người kiểm tra và người quản lý', fieldtype: 'Check' },
    
    // BẢNG VẤN ĐỀ (Chiếm hết chiều rộng)
    { fieldname: 'section_break_rpxk', fieldtype: 'Section Break' },
    { fieldname: 'ds_vd', label: 'Danh sách vấn đề', fieldtype: 'Table' },
];


// --- II. RENDER BẢNG CON (ds_vd) ---

// Component hiển thị chi tiết bảng con (ds_vd)
// **LƯU Ý: Tái sử dụng logic từ BinhKhoGaMini.jsx vì bạn muốn cùng cấu trúc bảng**
export const renderIssueTableDetails = (data) => {
    // Định nghĩa schema cho bảng con (ds_vd)
    const issueDetailSchema = [
        { fieldname: 'hiện_trạng_vấn_đề', label: 'Hiện trạng vấn đề', fieldtype: 'Small Text', col: 1, row: 1 },
        { fieldname: 'pl', label: 'Phân loại vấn đề', fieldtype: 'Select', col: 1, row: 2 },
        { fieldname: 'anh_1', label: 'Ảnh hiện trạng', fieldtype: 'Attach', col: 2, row: 1, rowSpan: 2 },
        { fieldname: 'biện_pháp_khắc_phục', label: 'Biện pháp khắc phục', fieldtype: 'Small Text', col: 3, row: 1 },
        { fieldname: 'trach_nhiem', label: 'Trách nhiệm PIC', fieldtype: 'Link', col: 3, row: 2 },
        { fieldname: 'han_dinh', label: 'Hạn định', fieldtype: 'Data', col: 4, row: 1 },
        { fieldname: 'tien_do', label: 'Tiến độ', fieldtype: 'Select', col: 4, row: 2 },
        { fieldname: 'anh_2', label: 'Ảnh sau khắc phục', fieldtype: 'Attach Image', col: 5, row: 1, rowSpan: 2 },
    ];

    const columnsData = Array(5).fill(0).map(() => []);

    issueDetailSchema.forEach(field => {
        if (field.col) {
            columnsData[field.col - 1].push(field);
        }
    });

    const renderFieldContent = (field, value) => {
        const isImage = field.fieldtype === 'Attach' || field.fieldtype === 'Attach Image';
        
        if (isImage && value) {
            // Sử dụng getFileUrl và PlaceholderImage đã được import từ commonUtils
            return (
                <PlaceholderImage 
                    src={getFileUrl(value)} 
                    alt={field.label} 
                    className="max-h-36 w-auto rounded border border-gray-200 shadow-sm mx-auto"
                />
            );
        }
        if (!value) return <span className="text-gray-500 italic">N/A</span>;
        
        return <span className="whitespace-pre-wrap font-medium">{value}</span>;
    };

    return (
        <div className="border border-red-300 rounded-lg p-3 mt-3 bg-white shadow-md">
            <div className="grid grid-cols-5 gap-1 border border-gray-300">
                {/* Header Cột */}
                <div className="col-span-1 p-2 text-center text-xs font-bold text-red-800 bg-red-100 border-r">Vấn đề / Phân loại</div>
                <div className="col-span-1 p-2 text-center text-xs font-bold text-red-800 bg-red-100 border-r">Ảnh Hiện Trạng</div>
                <div className="col-span-1 p-2 text-center text-xs font-bold text-red-800 bg-red-100 border-r">Khắc Phục / PIC</div>
                <div className="col-span-1 p-2 text-center text-xs font-bold text-red-800 bg-red-100 border-r">Hạn định / Tiến độ</div>
                <div className="col-span-1 p-2 text-center text-xs font-bold text-red-800 bg-red-100">Ảnh Sau Khắc Phục</div>

                {/* Nội dung 5 Cột, 2 Hàng */}
                {columnsData.map((col, colIndex) => (
                    <div key={`col-data-${colIndex}`} className="col-span-1 border-r last:border-r-0 flex flex-col justify-stretch">
                        
                        {/* HÀNG 1 */}
                        <div className="p-2 border-b border-gray-200 min-h-[50%] flex flex-col justify-center">
                            {col.filter(f => f.row === 1).map(field => (
                                <div key={field.fieldname} className={`text-center ${field.rowSpan === 2 ? 'row-span-2' : ''}`}>
                                    <p className="text-xs font-medium text-gray-600 mb-1">{field.label}</p>
                                    {renderFieldContent(field, data[field.fieldname])}
                                </div>
                            ))}
                        </div>

                        {/* HÀNG 2 (Chỉ render nếu không có rowSpan: 2) */}
                        {col.find(f => f.rowSpan === 2) ? null : (
                            <div className="p-2 min-h-[50%] flex flex-col justify-center">
                                {col.filter(f => f.row === 2).map(field => (
                                    <div key={field.fieldname} className="text-center">
                                        <p className="text-xs font-medium text-gray-600 mb-1">{field.label}</p>
                                        {renderFieldContent(field, data[field.fieldname])}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};