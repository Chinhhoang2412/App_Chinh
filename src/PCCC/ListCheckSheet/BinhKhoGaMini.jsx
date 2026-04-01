import React from 'react';
// Trong BinhKhoGaMini.jsx (Giả sử commonUtils.js nằm cùng cấp với BinhKhoGaMini.jsx)
import { PlaceholderImage, getFileUrl } from './commonUtils'; 

export const detailSchema = [
    { fieldname: 'cai_tien', label: 'Bộ phận kiểm tra', fieldtype: 'Heading', skipRender: true }, 
    { fieldname: 'bo_phan', label: 'Bộ phận được kiểm tra', fieldtype: 'Link', span: 1 },
    { fieldname: 'date', label: 'Ngày', fieldtype: 'Date', span: 1 },
    { fieldname: 'ok', label: 'Số lượng OK', fieldtype: 'Int', span: 1 },
    { fieldname: 'ng', label: 'Số lượng NG', fieldtype: 'Data', span: 1 },
    { fieldname: 'van_de', label: 'Số vấn đề', fieldtype: 'Int', span: 1 },
    { fieldname: 'ten_nv', label: 'Người kiểm tra', fieldtype: 'Data', span: 1 },
    { fieldname: 'section_break_lyil', fieldtype: 'Section Break', label: 'Danh sách kiểm tra' },
    { fieldname: '1a', label: 'Thiết bị sạch sẽ, không bám nhựa/dầu mỡ', fieldtype: 'Heading' },
    { fieldname: '1b', label: 'Không bẩn, không dính vật liệu dễ cháy', fieldtype: 'Check' },
    { fieldname: '2a', label: 'Kiểm tra bình gaz', fieldtype: 'Heading' },
    { fieldname: '2b', label: 'Không méo, bẹp, sứt, vỡ, hở.', fieldtype: 'Check' },
    { fieldname: '14a', label: 'Đầu phát nhiệt (vòi nóng) không cong, nứt, hở lửa', fieldtype: 'Heading' },
    { fieldname: '14b', label: 'Nguyên vẹn, không rò nhiệt', fieldtype: 'Check' },
    { fieldname: '3a', label: 'Công tắc hoạt động bình thường', fieldtype: 'Heading' },
    { fieldname: '3b', label: 'Bật/tắt mượt, không kẹt.', fieldtype: 'Check' },
    { fieldname: '4a', label: 'Kết nối bình và đầu sinh nhiệt không', fieldtype: 'Heading' },
    { fieldname: '4b', label: 'Kín không hở gaz, chắc chắn', fieldtype: 'Check' },
    { fieldname: '5a', label: 'Có vị trí đặt thiết bị sau khi sử dụng (đế chống nóng hoặc giá treo)', fieldtype: 'Heading' },
    { fieldname: '5b', label: 'Không đặt trên nền/bao bì và đồ dễ cháy', fieldtype: 'Check' },
        { fieldname: 'column_break_slwj', fieldtype: 'Column Break' },
    { fieldname: '6a', label: 'Không có vật dễ cháy trong phạm vi 1m xung quanh khi vận hành', fieldtype: 'Heading' },
    { fieldname: '6b', label: 'Không có bao nylon, giẻ lau, cồn...', fieldtype: 'Check' },
    { fieldname: '7a', label: 'Người sử dụng đã được huấn luyện an toàn thiết bị nhiệt', fieldtype: 'Heading' },
    { fieldname: '7b', label: 'Có trong danh sách đào tạo', fieldtype: 'Check' },
    { fieldname: '9a', label: 'Mang theo bình chữa cháy', fieldtype: 'Heading' },
    { fieldname: '9b', label: 'Bình CO₂ hoặc ABC, còn hạn dùng', fieldtype: 'Check' },
    { fieldname: '8a', label: 'Trang bị đầy đủ PPE: găng chịu nhiệt, kính bảo hộ', fieldtype: 'Heading' },
    { fieldname: '8b', label: 'Đủ & đúng loại PPE', fieldtype: 'Check' },
    { fieldname: '10a', label: 'Sau khi dùng: tháo rời bình và đầu sinh nhiệt', fieldtype: 'Heading' },
    { fieldname: '10b', label: 'Không để nóng, không cắm điện khi cất', fieldtype: 'Check' },
    { fieldname: '11a', label: 'Có quản lý bình gaz bằng check sheet cấp phát', fieldtype: 'Heading' },
    { fieldname: '11b', label: 'Có ghi chép xuất nhập tồn Min Max', fieldtype: 'Check' },
    { fieldname: '12a', label: 'Hướng dẫn sử dụng', fieldtype: 'Heading' },
    { fieldname: '12b', label: 'Có đầy đủ HDCV và có điểm chú ý an toàn, PCCC.', fieldtype: 'Check' },
    { fieldname: '13', label: 'Có check sheet theo dõi hàng ngày', fieldtype: 'Heading' },
    { fieldname: '13b', label: 'Ghi chép đầy đủ , Có chữ ký người kiểm tra và người quản lý', fieldtype: 'Check' },
    { fieldname: 'section_break_gspg', fieldtype: 'Section Break' },
    { fieldname: 'ds_vd', label: 'Danh sách vấn đề', fieldtype: 'Table' },
];

// COMPONENT HIỂN THỊ CHI TIẾT BẢNG CON (ds_vd)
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
            // Sử dụng getFileUrl và PlaceholderImage đã được import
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
            
            {/* 5 Cột chính, dùng grid-cols-5 */}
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