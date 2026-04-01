import React from 'react';
import { PlaceholderImage, getFileUrl } from './commonUtils'; 

export const detailSchema = [
    // --- THÔNG TIN CHUNG ---
    { fieldname: 'bp_kt', label: 'Bộ phận kiểm tra : Phòng cải tiến', fieldtype: 'Heading', skipRender: true },
    
    { fieldname: 'ma_nv', label: 'Mã nhân viên đánh giá', fieldtype: 'Link', span: 1 },
    { fieldname: 'ten_nv', label: 'Người đánh giá', fieldtype: 'Data', span: 1 },
    { fieldname: 'ma_nv2', label: 'Mã PIC bộ phận', fieldtype: 'Link', span: 1 },
    { fieldname: 'ok', label: 'Số lượng OK', fieldtype: 'Int', span: 1 },
    { fieldname: 'bo_phan', label: 'Bộ phận được kiểm tra', fieldtype: 'Link', span: 1 },
    { fieldname: 'ng', label: 'Số lượng NG', fieldtype: 'Int', span: 1 },
    { fieldname: 'date', label: 'Ngày', fieldtype: 'Date', span: 1 },
    { fieldname: 'van_de', label: 'Số vấn đề', fieldtype: 'Int', span: 1 },

    // --- CHECKLIST ---
    { fieldname: 'section_break_ehdy', fieldtype: 'Section Break', label: 'Nội dung kiểm tra' },

    // Cột Trái
    { fieldname: '1a', label: 'Khu vực hàn – mài có biển cảnh báo nguy hiểm và cấm lửa rõ ràng', fieldtype: 'Heading' },
    { fieldname: '1b', label: 'Biển tam giác vàng, chữ đỏ, dễ thấy', fieldtype: 'Check' },

    { fieldname: '2a', label: 'Ngăn cách khu vực hàn với khu vực xung quanh bằng vách chịu lửa hoặc rèm chống cháy', fieldtype: 'Heading' },
    { fieldname: '2b', label: 'Có vách chắn chịu nhiệt, không xuyên lửa', fieldtype: 'Check' },

    { fieldname: '3a', label: 'Có bình chữa cháy CO₂ hoặc bình bột gần khu vực hàn (trong bán kính 5m)', fieldtype: 'Heading' },
    { fieldname: '3b', label: 'Bình đặt dễ thao tác, không bị che chắn', fieldtype: 'Check' },

    { fieldname: '4a', label: 'Bình chữa cháy được kiểm định, còn hạn sử dụng', fieldtype: 'Heading' },
    { fieldname: '4b', label: 'Tem còn hạn, kim đồng hồ bình ở vùng xanh', fieldtype: 'Check' },

    { fieldname: '5a', label: 'Thiết bị hàn điện, mài góc được kiểm tra điện trở cách điện và nối đất', fieldtype: 'Heading' },
    { fieldname: '5b', label: 'Cách điện >1 MΩ, có nối đất rõ ràng', fieldtype: 'Check' },

    { fieldname: '6a', label: 'Dây điện, phích cắm, đầu nối không hở lõi, không chảy nhựa', fieldtype: 'Heading' },
    { fieldname: '6b', label: 'Không nứt, không nối tạm, không cháy sém', fieldtype: 'Check' },

    { fieldname: '7a', label: 'Không có vật dễ cháy gần khu vực làm việc: giấy, vải, dung môi, carton', fieldtype: 'Heading' },
    { fieldname: '7b', label: 'Không thấy vật dễ cháy trong bán kính 5-8m', fieldtype: 'Check' },

    { fieldname: '8a', label: 'Có khay hứng tia lửa, tấm chắn tia lửa mài đầy đủ', fieldtype: 'Heading' },
    { fieldname: '8b', label: 'Có khay hoặc rèm chắn lửa và phoi', fieldtype: 'Check' },

    // Cột Phải
    { fieldname: 'column_break_dkwa', fieldtype: 'Column Break' },

    { fieldname: '9a', label: 'Công nhân sử dụng đầy đủ PPE: kính hàn, găng tay, ủng cách điện', fieldtype: 'Heading' },
    { fieldname: '9b', label: 'Mang đầy đủ đồ bảo hộ đúng quy định', fieldtype: 'Check' },

    { fieldname: '10a', label: 'Không để thiết bị hoạt động không người giám sát', fieldtype: 'Heading' },
    { fieldname: '10b', label: 'Không bỏ thiết bị khi đang chạy', fieldtype: 'Check' },

    { fieldname: '11a', label: 'Có quạt thông gió hoặc hút khói tại vị trí hàn', fieldtype: 'Heading' },
    { fieldname: '11b', label: 'Có quạt hút hoặc gió thổi ngang', fieldtype: 'Check' },

    { fieldname: '12a', label: 'Khu vực làm việc không tồn đọng kim loại nóng, phoi mạt', fieldtype: 'Heading' },
    { fieldname: '12b', label: 'Dọn dẹp sạch kim loại nóng sau mỗi ca', fieldtype: 'Check' },

    { fieldname: '13a', label: 'Không di chuyển thiết bị sinh nhiệt ra khu vục khác', fieldtype: 'Heading' },
    { fieldname: '13b', label: 'Không di chuyển ra khu vực khác mà không xin phép quản lý và ban an toàn', fieldtype: 'Check' },

    { fieldname: '14a', label: 'Ngoại quan', fieldtype: 'Heading' },
    { fieldname: '14b', label: 'Không méo, vỡ bất thường, dây điện không rách hở', fieldtype: 'Check' },

    { fieldname: '15a', label: 'Có check sheet theo dõi hàng ngày', fieldtype: 'Heading' },
    { fieldname: '15b', label: 'Ghi chép đầy đủ , Có chữ ký người kiểm tra và người quản lý', fieldtype: 'Check' },

    // --- BẢNG VẤN ĐỀ ---
    { fieldname: 'section_break_rpxk', fieldtype: 'Section Break' },
    { fieldname: 'ds_vd', label: 'Bảng vấn đề', fieldtype: 'Table' },
];

export const renderIssueTableDetails = (data) => {
    // Logic render giống các file khác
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
    issueDetailSchema.forEach(field => { if (field.col) columnsData[field.col - 1].push(field); });

    const renderFieldContent = (field, value) => {
        const isImage = field.fieldtype === 'Attach' || field.fieldtype === 'Attach Image';
        if (isImage && value) {
            return <PlaceholderImage src={getFileUrl(value)} alt={field.label} className="max-h-36 w-auto rounded border border-gray-200 shadow-sm mx-auto" />;
        }
        if (!value) return <span className="text-gray-500 italic">N/A</span>;
        return <span className="whitespace-pre-wrap font-medium">{value}</span>;
    };

    return (
        <div className="border border-red-300 rounded-lg p-3 mt-3 bg-white shadow-md">
            <div className="grid grid-cols-5 gap-1 border border-gray-300">
                <div className="col-span-1 p-2 text-center text-xs font-bold text-red-800 bg-red-100 border-r">Vấn đề / Phân loại</div>
                <div className="col-span-1 p-2 text-center text-xs font-bold text-red-800 bg-red-100 border-r">Ảnh Hiện Trạng</div>
                <div className="col-span-1 p-2 text-center text-xs font-bold text-red-800 bg-red-100 border-r">Khắc Phục / PIC</div>
                <div className="col-span-1 p-2 text-center text-xs font-bold text-red-800 bg-red-100 border-r">Hạn định / Tiến độ</div>
                <div className="col-span-1 p-2 text-center text-xs font-bold text-red-800 bg-red-100">Ảnh Sau Khắc Phục</div>
                {columnsData.map((col, colIndex) => (
                    <div key={`col-data-${colIndex}`} className="col-span-1 border-r last:border-r-0 flex flex-col justify-stretch">
                        <div className="p-2 border-b border-gray-200 min-h-[50%] flex flex-col justify-center">
                            {col.filter(f => f.row === 1).map(field => (
                                <div key={field.fieldname} className={`text-center ${field.rowSpan === 2 ? 'row-span-2' : ''}`}>
                                    <p className="text-xs font-medium text-gray-600 mb-1">{field.label}</p>
                                    {renderFieldContent(field, data[field.fieldname])}
                                </div>
                            ))}
                        </div>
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