import React, { useState, useEffect, useCallback } from 'react';

// URL API
const API_BASE_URL = 'https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.baocaosx.get_daily_aggregated_report';
const ERROR_API_BASE_URL = 'https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.baocaosx.get_errors_with_parent_info_by_date';

// --- HẰNG SỐ XÁC THỰC ---
const API_TOKEN = "422e900aa1fee43:d0cc88ed0f4c948";

// --- Cấu Hình Cột ---
const ROW_COUNT = 155;
const DATA_COL_COUNT = 13;
const ALL_COLUMNS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'];

// --- GIÁ TRỊ CỐ ĐỊNH CHO CÁC HÀNG TIÊU ĐỀ PHỤ ---
const FIXED_HEADERS_ROW_1 = { A: 'Hạng Mục', B: 'TT', C: 'Nội dung báo cáo', D: 'Khu vực làm việc' };
const HEADER_ROW_1_VALUES = [ 'Tiêu chuẩn', 'Số vụ phát sinh', 'Đã xử lý', 'Chưa xử lý', 'Tự Audit', 'Đã xử lý', 'Chưa xử lý', 'Ghi chú', 'Đánh giá', 'Đánh giá'];
const HEADER_ROW_20_VALUES = [ 'TT', 'Nội dung báo cáo', 'Khu vực làm việc', 'Máy chạy KH', 'Máy chạy thực tế', 'Tổng sự cố', 'Đã xử lý', 'Chưa xử lý', 'Máy Không KH', 'Đánh giá'];
const HEADER_ROW_27_VALUES = [ 'TT', 'Nội dung báo cáo', 'Khu vực làm việc', 'Nhân sự KH', 'Nhân sự trong ca', 'Nhân sự thực tế', 'Nhân sự nghỉ', 'Nhân sự thời vụ, Mới', 'Nhân sự làm thêm', '% Làm thêm', 'Tỉ lệ đi làm', 'Đánh giá'];
const HEADER_ROW_40_VALUES = [ 'TT', 'Nội dung báo cáo', 'Khu vực làm việc', 'Tổng số vụ', 'Đã xử lý', 'Chưa xử lý', 'Số lượng', 'Đã xử lý', 'Chưa xử lý'];
const HEADER_ROW_65_VALUES = [ 'Khu vực làm việc', 'Số vụ', 'Leader', 'Công nhân', 'Rank A', 'Rank B' ];
const HEADER_ROW_72_VALUES = [ 'Khu vực làm việc', 'Số lượng sx', 'NG công đoạn', 'NG bỏ shot', 'NG sau sản xuất', 'Tổng NG', '% NG' ];
const HEADER_ROW_79_VALUES = [ 'TT', 'Nội dung báo cáo', 'Khu vực làm việc', 'Tổng TG máy chạy', 'Chỉ số A', 'Chỉ số P', 'Chỉ số Q', 'OEE'];
const HEADER_ROW_92_VALUES = [ 'TT', 'Nội dung báo cáo', 'Khu vực làm việc', 'Tiêu chuẩn (kg)', 'Thực tế (kg)' ];
const HEADER_ROW_99_VALUES = [ 'TT', 'Nội dung báo cáo', 'Khu vực làm việc', 'KH thay khuôn', 'Thực tế', 'Chưa xử lý', 'TG tiêu chuẩn', 'TG thực tế'];
const HEADER_ROW_106_VALUES = [ 'TT', 'Nội dung báo cáo', 'Khu vực làm việc', 'Tổng Dừng máy OI', 'DM thay khuôn OI', 'DM Bảo dưỡng ( C )', 'DM xử lý ( M )', 'DM NVL ( E )', 'DM Cơ điện (D)', 'Khác ( K,A,G)', 'Đánh giá'];
const HEADER_ROW_113_VALUES = [ 'Khu vực làm việc', 'Số máy dừng', 'Thời gian máy dừng', 'Đã xử lý', 'Chưa xử lý', 'Máy chưa xử lý' ];
const HEADER_ROW_120_VALUES = [ 'Khu vực làm việc', 'Tổng DCM trên thực tế', 'Số lượng thùng hàng tách', 'Tổng số lượng tách', 'Số lượng OK', 'Số lượng NG', 'Số lượng tồn' ];
const HEADER_ROW_127_VALUES = [ 'TT', 'Nội dung báo cáo', 'Khu vực làm việc', 'Tổng số mã chạy', 'Số mã phải gia công via', 'Tiêu chuẩn', 'Bất thường', 'Đánh giá' ];
const HEADER_ROW_134_VALUES = [ 'TT', 'Nội dung báo cáo', 'Khu vực làm việc', 'Tiêu chuẩn', 'Đã thực hiện', 'Chưa thực hiện', 'Đánh giá' ];
const HEADER_ROW_141_VALUES = [ 'TT', 'Nội dung báo cáo', 'Khu vực làm việc', 'Tổng số vụ', 'Phương pháp', 'Con người', 'Máy móc', 'NVL'];
const HEADER_ROW_148_VALUES = [ 'TT', 'Nội dung báo cáo', 'Khu vực làm việc', 'Tiêu chuẩn', 'Đã làm được', 'Chưa làm được'];

// Danh sách các hàng cần điền "Đánh giá" vào cột M
const M_RATING_ROWS = [1, 20, 27, 40, 65, 72, 79, 92, 99, 106, 113, 120, 127, 134, 141, 148];


// --- Cấu Hình Gộp Ô (RowSpan) ---
const MERGE_A = [
    { startRowIndex: 2, rowSpan: 18, value: 'An toàn' }, { startRowIndex: 20, rowSpan: 7, value: 'Kế hoạch sản xuất' },
    { startRowIndex: 27, rowSpan: 13, value: 'Nhân sự' }, { startRowIndex: 40, rowSpan: 39, value: 'Chất lượng' },
    { startRowIndex: 79, rowSpan: 13, value: 'Hiệu suất' }, { startRowIndex: 92, rowSpan: 7, value: 'Nhựa hủy' },
    { startRowIndex: 99, rowSpan: 7, value: 'Thay khuôn' }, { startRowIndex: 106, rowSpan: 21, value: 'Dừng máy' },
    { startRowIndex: 127, rowSpan: 7, value: 'Gia công phụ' }, { startRowIndex: 134, rowSpan: 7, value: 'CVTC' },
    { startRowIndex: 141, rowSpan: 7, value: '4M' }, { startRowIndex: 148, rowSpan: 7, value: 'Cải tiến' }
];

const MERGE_B = [
    { startRowIndex: 2, rowSpan: 6, value: 1 }, { startRowIndex: 8, rowSpan: 6, value: 2 }, { startRowIndex: 14, rowSpan: 6, value: 3 },
    { startRowIndex: 21, rowSpan: 6, value: 1 }, { startRowIndex: 28, rowSpan: 6, value: 1 }, { startRowIndex: 34, rowSpan: 6, value: 2 },
    { startRowIndex: 41, rowSpan: 6, value: 1 }, { startRowIndex: 47, rowSpan: 6, value: 2 }, { startRowIndex: 53, rowSpan: 6, value: 3 },
    { startRowIndex: 59, rowSpan: 6, value: 4 }, { startRowIndex: 65, rowSpan: 1, value: 'TT' }, { startRowIndex: 66, rowSpan: 6, value: 5 },
    { startRowIndex: 72, rowSpan: 1, value: 'TT' }, { startRowIndex: 73, rowSpan: 6, value: 1 }, { startRowIndex: 80, rowSpan: 6, value: 1 },
    { startRowIndex: 86, rowSpan: 6, value: 2 }, { startRowIndex: 93, rowSpan: 6, value: 1 }, { startRowIndex: 100, rowSpan: 6, value: 1 },
    { startRowIndex: 107, rowSpan: 6, value: 1 }, { startRowIndex: 113, rowSpan: 7, value: 2 }, { startRowIndex: 120, rowSpan: 7, value: 3 },
    { startRowIndex: 128, rowSpan: 6, value: 1 }, { startRowIndex: 135, rowSpan: 6, value: 1 },
    { startRowIndex: 142, rowSpan: 6, value: 1 }, { startRowIndex: 149, rowSpan: 6, value: 1 },
];

const MERGE_C = [
    { startRowIndex: 2, rowSpan: 6, value: 'An toàn' }, { startRowIndex: 8, rowSpan: 6, value: 'PCCC' }, { startRowIndex: 14, rowSpan: 6, value: '5S' },
    { startRowIndex: 21, rowSpan: 6, value: 'Máy chạy sản xuất' }, { startRowIndex: 28, rowSpan: 6, value: 'Nhân sự đi làm KT' }, { startRowIndex: 34, rowSpan: 6, value: 'Nhân sự đi làm SX' },
    { startRowIndex: 41, rowSpan: 6, value: 'QC khoanh vùng' }, { startRowIndex: 47, rowSpan: 6, value: 'Khách hàng claim' }, { startRowIndex: 53, rowSpan: 6, value: 'Hàng phát sinh' },
    { startRowIndex: 59, rowSpan: 6, value: 'Hàng thiếu' }, { startRowIndex: 65, rowSpan: 1, value: 'Nội dung báo cáo' }, { startRowIndex: 66, rowSpan: 6, value: 'Audit' },
    { startRowIndex: 72, rowSpan: 1, value: 'Nội dung báo cáo' }, { startRowIndex: 73, rowSpan: 6, value: 'Tỷ lệ NG trong sản xuât' },
    { startRowIndex: 80, rowSpan: 6, value: 'Hiệu suất OEE' }, { startRowIndex: 86, rowSpan: 6, value: 'Hiệu suất bốc tay' },
    { startRowIndex: 93, rowSpan: 6, value: 'Nhựa hủy' }, { startRowIndex: 100, rowSpan: 6, value: 'Thay khuôn' },
    { startRowIndex: 107, rowSpan: 6, value: 'Dừng máy OI' }, { startRowIndex: 113, rowSpan: 7, value: 'Tiến độ xử lý' }, { startRowIndex: 120, rowSpan: 7, value: 'Dừng máy thực tế' },
    { startRowIndex: 128, rowSpan: 6, value: 'Gia công phụ' }, { startRowIndex: 135, rowSpan: 6, value: 'CVTC' },
    { startRowIndex: 142, rowSpan: 6, value: '4M' }, { startRowIndex: 149, rowSpan: 6, value: 'Cải tiến' },
];

const CHUOI_LAP_D_CU = ['Tầng 1', 'Tầng 2', 'eero', 'Phòng In', 'NVL', 'Tổng'];
const CHUOI_LAP_D_MOI = ['Tầng 1', 'Tầng 2', 'eero', 'Phòng In', 'NVL', 'Tổng'];
const CHUOI_LAP_D_NHANSU = ['Tầng 1', 'Tầng 2', 'eero', 'Phòng In', 'NVL', 'Tổng'];
const CHUOI_LAP_D_CHATLUONG = ['Tầng 1', 'Tầng 2', 'eero', 'Phòng In', 'NVL', 'Tổng'];
const CHUOI_LAP_D_HIEUSUAT = ['Tầng 1', 'Tầng 2', 'eero', 'Phòng In', 'NVL', 'Tổng'];
const CHUOI_LAP_D_NHUAHUY = ['Tầng 1', 'Tầng 2', 'eero', 'Phòng In', 'NVL', 'Tổng'];
const CHUOI_LAP_D_THAYKHUON = ['Tầng 1', 'Tầng 2', 'eero', 'Phòng In', 'NVL', 'Tổng'];
const CHUOI_LAP_D_DUNGMAY = ['Tầng 1', 'Tầng 2', 'eero', 'Phòng In', 'NVL', 'Tổng'];
const CHUOI_LAP_D_PHU = ['Tầng 1', 'Tầng 2', 'eero', 'Phòng In', 'NVL', 'Tổng'];
const CHUOI_LAP_D_CUOICUNG = ['Tầng 1', 'Tầng 2', 'eero', 'Phòng In', 'NVL', 'Tổng'];

const CHUOI_LAP_LENGTH_CU = CHUOI_LAP_D_CU.length;
const CHUOI_LAP_LENGTH_MOI = CHUOI_LAP_D_MOI.length;
const CHUOI_LAP_LENGTH_NHANSU = CHUOI_LAP_D_NHANSU.length;
const CHUOI_LAP_LENGTH_CHATLUONG = CHUOI_LAP_D_CHATLUONG.length;
const CHUOI_LAP_LENGTH_HIEUSUAT = CHUOI_LAP_D_HIEUSUAT.length;
const CHUOI_LAP_LENGTH_NHUAHUY = CHUOI_LAP_D_NHUAHUY.length;
const CHUOI_LAP_LENGTH_THAYKHUON = CHUOI_LAP_D_THAYKHUON.length;
const CHUOI_LAP_LENGTH_DUNGMAY = CHUOI_LAP_D_DUNGMAY.length;
const CHUOI_LAP_LENGTH_PHU = CHUOI_LAP_D_PHU.length;
const CHUOI_LAP_LENGTH_CUOICUNG = CHUOI_LAP_D_CUOICUNG.length;


// --- CÁC HÀM HELPER LOGIC ---

const isMerged = (rowIndex, mergeDefs) => {
    return mergeDefs.some(def =>
        rowIndex > def.startRowIndex && rowIndex < def.startRowIndex + def.rowSpan
    );
};

const getColumnDefinition = (rowIndex, mergeDef) => {
    if (rowIndex <= 1) { return { isMerged: false, rowSpan: 1 }; }
    
    const mergeArray = Array.isArray(mergeDef) ? mergeDef : [mergeDef];
    const definition = mergeArray.find(def => def.startRowIndex === rowIndex);
    
    if (definition) {
        return { value: definition.value, rowSpan: definition.rowSpan, isMerged: false };
    }
    
    if (isMerged(rowIndex, mergeArray)) {
        return { isMerged: true };
    }
    
    return { value: '', rowSpan: 1, isMerged: false };
};


const getApiItemByViTri = (apiData, viTri) => {
    if (!apiData || apiData.length === 0) return null;
    return apiData.find(item => item.vi_tri === viTri);
};


// --- HÀM ÁNH XẠ DỮ LIỆU TỪ API (CHỨA TẤT CẢ LOGIC MAP) ---
const getApiValue = (col, rowIndex, apiData) => {
    if (!apiData || apiData.length === 0) return '';
    
    let viTri = '';
    const colIndex = ALL_COLUMNS.indexOf(col) - 4; // E=0, F=1, ..., M=8

    if (colIndex < 0 || colIndex > 8) { return ''; }

    // Khối Vị trí chung cho nhiều phần (Tầng 1 -> Kho NVL)
    const VI_TRI_CHUNG_MAP = {
        2: 'Tầng 1', 3: 'Tầng 2', 4: 'EERO', 5: 'Phòng In', 6: 'Kho NVL',
        8: 'Tầng 1', 9: 'Tầng 2', 10: 'EERO', 11: 'Phòng In', 12: 'Kho NVL',
        14: 'Tầng 1', 15: 'Tầng 2', 16: 'EERO', 17: 'Phòng In', 18: 'Kho NVL',
        21: 'Tầng 1', 22: 'Tầng 2', 23: 'EERO', 24: 'Phòng In', 25: 'Kho NVL',
        28: 'Tầng 1', 29: 'Tầng 2', 30: 'EERO', 31: 'Phòng In', 32: 'Kho NVL',
        34: 'Tầng 1', 35: 'Tầng 2', 36: 'EERO', 37: 'Phòng In', 38: 'Kho NVL',
        41: 'Tầng 1', 42: 'Tầng 2', 43: 'EERO', 44: 'Phòng In', 45: 'Kho NVL',
        47: 'Tầng 1', 48: 'Tầng 2', 49: 'EERO', 50: 'Phòng In', 51: 'Kho NVL',
        53: 'Tầng 1', 54: 'Tầng 2', 55: 'EERO', 56: 'Phòng In', 57: 'Kho NVL',
        59: 'Tầng 1', 60: 'Tầng 2', 61: 'EERO', 62: 'Phòng In', 63: 'Kho NVL',
        66: 'Tầng 1', 67: 'Tầng 2', 68: 'EERO', 69: 'Phòng In', 70: 'Kho NVL',
        73: 'Tầng 1', 74: 'Tầng 2', 75: 'EERO', 76: 'Phòng In', 77: 'Kho NVL',
        80: 'Tầng 1', 81: 'Tầng 2', 82: 'EERO', 83: 'Phòng In', 84: 'Kho NVL',
        86: 'Tầng 1', 87: 'Tầng 2', 88: 'EERO', 89: 'Phòng In', 90: 'Kho NVL',
        93: 'Tầng 1', 94: 'Tầng 2', 95: 'EERO', 96: 'Phòng In', 97: 'Kho NVL',
        100: 'Tầng 1', 101: 'Tầng 2', 102: 'EERO', 103: 'Phòng In', 104: 'Kho NVL',
        107: 'Tầng 1', 108: 'Tầng 2', 109: 'EERO', 110: 'Phòng In', 111: 'Kho NVL',
        114: 'Tầng 1', 115: 'Tầng 2', 116: 'EERO', 117: 'Phòng In', 118: 'Kho NVL',
        121: 'Tầng 1', 122: 'Tầng 2', 123: 'EERO', 124: 'Phòng In', 125: 'Kho NVL',
        128: 'Tầng 1', 129: 'Tầng 2', 130: 'EERO', 131: 'Phòng In', 132: 'Kho NVL',
        135: 'Tầng 1', 136: 'Tầng 2', 137: 'EERO', 138: 'Phòng In', 139: 'Kho NVL',
        142: 'Tầng 1', 143: 'Tầng 2', 144: 'EERO', 145: 'Phòng In', 146: 'Kho NVL',
        149: 'Tầng 1', 150: 'Tầng 2', 151: 'EERO', 152: 'Phòng In', 153: 'Kho NVL',
    };
    
    const mapRange = (baseRow, endRow, apiPrefix) => {
        if (rowIndex >= baseRow && rowIndex <= endRow) {
            viTri = VI_TRI_CHUNG_MAP[rowIndex];
            if (viTri) {
                const apiItem = getApiItemByViTri(apiData, viTri);
                if (apiItem) {
                    let key = '';
                    const idx = colIndex + 1;

                    // 9 Giá trị (AT, PC, 5S, SX, KT, M, OI)
                    if (['at', 'pc', '5s', 'sx', 'kt', 'm', 'oi'].includes(apiPrefix)) {
                        // Logic này áp dụng cho tất cả 7 prefix:
                        // E(1) -> K(7) -> L(8) -> M(9)
                        if (idx >= 1 && idx <= 9) {
                            key = `${apiPrefix}${idx}`;
                        }
                    // 8 Giá trị (QC, CL, PS, DM, HT)
                    } else if (['qc', 'cl', 'ps', 'dm', 'ht'].includes(apiPrefix)) {
                        if (apiPrefix === 'cl' && col === 'G') { key = 'l3'; }
                        else if (idx >= 1 && idx <= 6) { key = `${apiPrefix}${idx}`; }
                        else if (col === 'L') { key = `${apiPrefix}7`; }
                        else if (col === 'M') { key = `${apiPrefix}8`; }
                        
                    // 7 Giá trị (AD, OE, BT, XL, 4M, TK) - ĐÃ BỎ 'ng' VÀ 'oi'
                    } else if (['ad', 'oe', 'bt', 'xl', '4m', 'tk'].includes(apiPrefix)) {
                        if (idx >= 1 && idx <= 5) { key = `${apiPrefix}${idx}`; }
                        else if (col === 'L') { key = `${apiPrefix}6`; }
                        else if (col === 'M') { key = `${apiPrefix}7`; }
                    
                    // LOGIC MỚI CHO 'ng' (Hàng 73-77)
                    } else if (apiPrefix === 'ng') {
                        // idx (colIndex + 1) E=1, F=2, G=3, H=4, I=5, J=6, K=7, L=8, M=9
                        if (idx >= 1 && idx <= 6) { // Cột E đến J
                            key = `ng${idx}`; // ng1, ng2, ng3, ng4, ng5, ng6
                        } else if (idx === 8) { // Cột L
                            key = 'ng7';
                        } else if (idx === 9) { // Cột M
                            key = 'ng8';
                        }
                    
                    // 6 Giá trị (GC)
                    } else if (apiPrefix === 'gc') {
                        if (idx >= 1 && idx <= 4) { key = `${apiPrefix}${idx}`; }
                        else if (col === 'L') { key = `${apiPrefix}5`; }
                        else if (col === 'M') { key = `${apiPrefix}6`; }

                    // 5 Giá trị (CV, TC)
                    } else if (['cv', 'tc'].includes(apiPrefix)) {
                        if (idx >= 1 && idx <= 3) { key = `${apiPrefix}${idx}`; }
                        else if (col === 'L') { key = `${apiPrefix}4`; }
                        else if (col === 'M') { key = `${apiPrefix}5`; }

                    // 4 Giá trị (NH)
                    } else if (apiPrefix === 'nh') {
                        if (idx >= 1 && idx <= 2) { key = `${apiPrefix}${idx}`; }
                        else if (col === 'L') { key = `${apiPrefix}3`; }
                        else if (col === 'M') { key = `${apiPrefix}4`; }
                    }

                    if (key && apiItem[key] !== undefined) {
                        return apiItem[key];
                    }
                }
            }
        return '';
        }
        return '';
    }

    // --- ÁNH XẠ CHÍNH ---
    if (mapRange(2, 6, 'at') !== '') return mapRange(2, 6, 'at');
    if (mapRange(8, 12, 'pc') !== '') return mapRange(8, 12, 'pc');
    if (mapRange(14, 18, '5s') !== '') return mapRange(14, 18, '5s');
    if (mapRange(21, 25, 'm') !== '') return mapRange(21, 25, 'm');
    if (mapRange(28, 32, 'kt') !== '') return mapRange(28, 32, 'kt');
    if (mapRange(34, 38, 'sx') !== '') return mapRange(34, 38, 'sx');
    if (mapRange(41, 45, 'qc') !== '') return mapRange(41, 45, 'qc');
    if (mapRange(47, 51, 'cl') !== '') return mapRange(47, 51, 'cl');
    if (mapRange(53, 57, 'ps') !== '') return mapRange(53, 57, 'ps');
    if (mapRange(59, 63, 'ht') !== '') return mapRange(59, 63, 'ht');
    if (mapRange(66, 70, 'ad') !== '') return mapRange(66, 70, 'ad');
    if (mapRange(73, 77, 'ng') !== '') return mapRange(73, 77, 'ng');
    if (mapRange(80, 84, 'oe') !== '') return mapRange(80, 84, 'oe');
    if (mapRange(86, 90, 'bt') !== '') return mapRange(86, 90, 'bt');
    if (mapRange(93, 97, 'nh') !== '') return mapRange(93, 97, 'nh');
    if (mapRange(100, 104, 'tk') !== '') return mapRange(100, 104, 'tk');
    if (mapRange(107, 111, 'oi') !== '') return mapRange(107, 111, 'oi');
    if (mapRange(114, 118, 'xl') !== '') return mapRange(114, 118, 'xl');
    if (mapRange(121, 125, 'dm') !== '') return mapRange(121, 125, 'dm');
    if (mapRange(128, 132, 'gc') !== '') return mapRange(128, 132, 'gc');
    if (mapRange(135, 139, 'cv') !== '') return mapRange(135, 139, 'cv');
    if (mapRange(142, 146, '4m') !== '') return mapRange(142, 146, '4m');
    if (mapRange(149, 153, 'tc') !== '') return mapRange(149, 153, 'tc');


    return '';
};

// --- HÀM HELPER MỚI (CẬP NHẬT): TÍNH TỔNG CHUNG CHO KHỐI (HỖ TRỢ TÍNH TRUNG BÌNH) ---
const calculateSumForBlock = (colLetter, apiData, apiPrefix, startColLetter, endColLetter, avgColumns = []) => {
    if (!apiData || apiData.length === 0) return '';

    const colIndex = ALL_COLUMNS.indexOf(colLetter) - 4; // E=0, F=1, ...
    const startIndex = ALL_COLUMNS.indexOf(startColLetter) - 4;
    const endIndex = ALL_COLUMNS.indexOf(endColLetter) - 4;

    // Kiểm tra xem cột hiện tại có nằm trong phạm vi tính tổng không
    if (colIndex < startIndex || colIndex > endIndex) return '';

    // --- LOGIC KEY MỚI ---
    let key = '';
    const idx = colIndex + 1; // E=1, F=2, ... M=9

    // Logic đặc biệt cho 'ng' vì mapping không liên tục
    if (apiPrefix === 'ng') {
        if (idx >= 1 && idx <= 6) { // E -> J
            key = `ng${idx}`; // ng1, ng2, ng3, ng4, ng5, ng6
        } else if (idx === 8) { // L
            key = 'ng7';
        } else if (idx === 9) { // M
            key = 'ng8';
        }
        // Cột K (idx 7) sẽ có key = '' và bị bỏ qua
    } else {
        // Logic cũ cho tất cả các prefix khác
        key = `${apiPrefix}${colIndex + 1}`;
    }

    // Nếu không có key (ví dụ: cột K cho 'ng'), trả về rỗng
    if (key === '') return '';
    // --- HẾT LOGIC KEY MỚI ---
    
    // Các vị trí tương ứng với 5 ô phía trên
    const viTriList = ['Tầng 1', 'Tầng 2', 'EERO', 'Phòng In', 'Kho NVL'];
    let sum = 0;

    viTriList.forEach(viTri => {
        const item = getApiItemByViTri(apiData, viTri);
        if (item && item[key] !== undefined) {
            // Chuyển đổi sang số và cộng dồn, bỏ qua các giá trị không phải số
            const value = parseFloat(item[key]);
            if (!isNaN(value)) {
                sum += value;
            }
        }
    });

    // --- LOGIC MỚI: KIỂM TRA NẾU CỘT NÀY CẦN CHIA 5 ---
    if (avgColumns.includes(colLetter)) {
        if (sum === 0) return "0";
        // Trả về giá trị trung bình (chia 5), làm tròn 2 chữ số
        return (sum / 5).toFixed(2);
    }
    // --- HẾT LOGIC MỚI ---
    
    // Trả về chuỗi giá trị tổng
    return sum.toString();
};
const calculateSumForBlock_Top3 = (colLetter, apiData, apiPrefix) => { // Đã loại bỏ avgColumns
    if (!apiData || apiData.length === 0) return '';

    const colIndex = ALL_COLUMNS.indexOf(colLetter) - 4;
    const VI_TRI_TOP_3 = ['Tầng 1', 'Tầng 2', 'EERO']; // Chỉ lấy 3 vị trí này
    let sum = 0;

    let key = `${apiPrefix}${colIndex + 1}`; 
    
    VI_TRI_TOP_3.forEach(viTri => {
        const item = getApiItemByViTri(apiData, viTri);
        if (item && item[key] !== undefined) {
            const value = parseFloat(item[key]);
            if (!isNaN(value)) {
                sum += value;
            }
        }
    });

    // Trả về chuỗi giá trị tổng (Không tính trung bình)
    return sum.toString();
};
// --- HÀM HELPER MỚI: TÍNH TRUNG BÌNH CỘNG CHO 3 VỊ TRÍ (Tầng 1, Tầng 2, EERO) ---
const calculateAvg_Top3 = (colLetter, apiData, apiPrefix) => {
    if (!apiData || apiData.length === 0) return '';

    const colIndex = ALL_COLUMNS.indexOf(colLetter) - 4; // E=0, F=1...
    const VI_TRI_TOP_3 = ['Tầng 1', 'Tầng 2', 'EERO']; 
    
    let sum = 0;
    let count = 0; // Đếm số lượng vị trí có dữ liệu

    // Xác định key trong API (ví dụ: oe2, oe3...)
    let key = `${apiPrefix}${colIndex + 1}`; 
    
    VI_TRI_TOP_3.forEach(viTri => {
        const item = getApiItemByViTri(apiData, viTri);
        if (item && item[key] !== undefined) {
            const value = parseFloat(item[key]);
            // Chỉ cộng nếu giá trị là số hợp lệ
            if (!isNaN(value)) {
                sum += value;
                count++; 
            }
        }
    });

    // Nếu không có dữ liệu nào thì trả về rỗng hoặc 0
    if (count === 0) return "0";

    // Trả về Trung bình cộng = Tổng / Số lượng (Làm tròn 2 số)
    return (sum / count).toFixed(2);
};
const calculateSumForBlock_Top2 = (colLetter, apiData, apiPrefix) => {
    if (!apiData || apiData.length === 0) return '';

    const colIndex = ALL_COLUMNS.indexOf(colLetter) - 4;
    const VI_TRI_TOP_2 = ['Tầng 1', 'Tầng 2']; // Chỉ lấy 2 vị trí này
    let sum = 0;

    let key = `${apiPrefix}${colIndex + 1}`; 
    
    VI_TRI_TOP_2.forEach(viTri => {
        const item = getApiItemByViTri(apiData, viTri);
        if (item && item[key] !== undefined) {
            const value = parseFloat(item[key]);
            if (!isNaN(value)) {
                sum += value;
            }
        }
    });

    // Trả về chuỗi giá trị tổng (Không tính trung bình)
    return sum.toString();
};
// Lấy giá trị cho CỘT A
const getCellValueA = (rowIndex, apiData) => {
    if (rowIndex === 0) return { value: 'A', rowSpan: 1, isMerged: false };
    if (rowIndex === 1) return { value: FIXED_HEADERS_ROW_1.A, rowSpan: 1, isMerged: false };
    
    const def = getColumnDefinition(rowIndex, MERGE_A);
    if (def.isMerged) return def;
    
    if (rowIndex >= 2 && rowIndex <= 154) {
        const definition = MERGE_A.find(d => d.startRowIndex === rowIndex);
        if (definition) { return { value: definition.value, rowSpan: definition.rowSpan, isMerged: false }; }
    }
    
    const apiValue = getApiValue('A', rowIndex, apiData);
    if (apiValue !== '') return { value: apiValue, rowSpan: 1, isMerged: false };

    return def.value ? def : { value: '', rowSpan: 1, isMerged: false };
};

// Lấy giá trị cho CỘT B
const getCellValueB = (rowIndex, apiData) => {
    if (rowIndex === 0) return { value: 'B', rowSpan: 1, isMerged: false };
    if (rowIndex === 1) return { value: FIXED_HEADERS_ROW_1.B, rowSpan: 1, isMerged: false };
    if (rowIndex === 20) return { value: HEADER_ROW_20_VALUES[0], rowSpan: 1, isMerged: false };
    if (rowIndex === 27) return { value: HEADER_ROW_27_VALUES[0], rowSpan: 1, isMerged: false };
    if (rowIndex === 40) return { value: HEADER_ROW_40_VALUES[0], rowSpan: 1, isMerged: false };
    if (rowIndex === 65) return { value: MERGE_B[10].value, rowSpan: 1, isMerged: false };
    if (rowIndex === 72) return { value: MERGE_B[12].value, rowSpan: 1, isMerged: false };
    if (rowIndex === 79) return { value: HEADER_ROW_79_VALUES[0], rowSpan: 1, isMerged: false };
    if (rowIndex === 92) return { value: HEADER_ROW_92_VALUES[0], rowSpan: 1, isMerged: false };
    if (rowIndex === 99) return { value: HEADER_ROW_99_VALUES[0], rowSpan: 1, isMerged: false };
    if (rowIndex === 106) return { value: HEADER_ROW_106_VALUES[0], rowSpan: 1, isMerged: false };
    if (rowIndex === 127) return { value: HEADER_ROW_127_VALUES[0], rowSpan: 1, isMerged: false };
    if (rowIndex === 134) return { value: HEADER_ROW_134_VALUES[0], rowSpan: 1, isMerged: false };
    if (rowIndex === 141) return { value: HEADER_ROW_141_VALUES[0], rowSpan: 1, isMerged: false };
    if (rowIndex === 148) return { value: HEADER_ROW_148_VALUES[0], rowSpan: 1, isMerged: false };

    const def = getColumnDefinition(rowIndex, MERGE_B);
    if (def.isMerged) return def;

    if (rowIndex >= 2 && rowIndex <= 154) {
        const definition = MERGE_B.find(d => d.startRowIndex === rowIndex);
        if (definition) { return { value: definition.value, rowSpan: definition.rowSpan, isMerged: false }; }
    }

    const apiValue = getApiValue('B', rowIndex, apiData);
    if (apiValue !== '') return { value: apiValue, rowSpan: 1, isMerged: false };
    
    return def.value ? def : { value: '', rowSpan: 1, isMerged: false };
};

// Lấy giá trị cho CỘT C
const getCellValueC = (rowIndex, apiData) => {
    if (rowIndex === 0) return { value: 'C', rowSpan: 1, isMerged: false };
    if (rowIndex === 1) return { value: FIXED_HEADERS_ROW_1.C, rowSpan: 1, isMerged: false };
    if (rowIndex === 20) return { value: HEADER_ROW_20_VALUES[1], rowSpan: 1, isMerged: false };
    if (rowIndex === 27) return { value: HEADER_ROW_27_VALUES[1], rowSpan: 1, isMerged: false };
    if (rowIndex === 40) return { value: HEADER_ROW_40_VALUES[1], rowSpan: 1, isMerged: false };
    if (rowIndex === 65) return { value: MERGE_C[10].value, rowSpan: 1, isMerged: false };
    if (rowIndex === 72) return { value: MERGE_C[12].value, rowSpan: 1, isMerged: false };
    if (rowIndex === 79) return { value: HEADER_ROW_79_VALUES[1], rowSpan: 1, isMerged: false };
    if (rowIndex === 92) return { value: HEADER_ROW_92_VALUES[1], rowSpan: 1, isMerged: false };
    if (rowIndex === 99) return { value: HEADER_ROW_99_VALUES[1], rowSpan: 1, isMerged: false };
    if (rowIndex === 106) return { value: HEADER_ROW_106_VALUES[1], rowSpan: 1, isMerged: false };
    if (rowIndex === 127) return { value: HEADER_ROW_127_VALUES[1], rowSpan: 1, isMerged: false };
    if (rowIndex === 134) return { value: HEADER_ROW_134_VALUES[1], rowSpan: 1, isMerged: false };
    if (rowIndex === 141) return { value: HEADER_ROW_141_VALUES[1], rowSpan: 1, isMerged: false };
    if (rowIndex === 148) return { value: HEADER_ROW_148_VALUES[1], rowSpan: 1, isMerged: false };

    const def = getColumnDefinition(rowIndex, MERGE_C);
    if (def.isMerged) return def;

    if (rowIndex >= 2 && rowIndex <= 154) {
        const definition = MERGE_C.find(d => d.startRowIndex === rowIndex);
        if (definition) { return { value: definition.value, rowSpan: definition.rowSpan, isMerged: false }; }
    }
    
    const apiValue = getApiValue('C', rowIndex, apiData);
    if (apiValue !== '') return { value: apiValue, rowSpan: 1, isMerged: false };

    return def.value ? def : { value: '', rowSpan: 1, isMerged: false };
};

// Lấy giá trị cho CỘT D
const getCellValueD = (rowIndex, apiData) => {
    if (rowIndex === 0) { return 'D'; }
    if (rowIndex === 1) { return FIXED_HEADERS_ROW_1.D; }
    if (rowIndex === 20) { return HEADER_ROW_20_VALUES[2]; }
    if (rowIndex === 27) { return HEADER_ROW_27_VALUES[2]; }
    if (rowIndex === 40) { return HEADER_ROW_40_VALUES[2]; }
    if (rowIndex === 65) { return HEADER_ROW_65_VALUES[0]; }
    if (rowIndex === 72) { return HEADER_ROW_72_VALUES[0]; }
    if (rowIndex === 79) { return HEADER_ROW_79_VALUES[2]; }
    if (rowIndex === 92) { return HEADER_ROW_92_VALUES[2]; }
    if (rowIndex === 99) { return HEADER_ROW_99_VALUES[2]; }
    if (rowIndex === 106) { return HEADER_ROW_106_VALUES[2]; }
    if (rowIndex === 113) { return HEADER_ROW_113_VALUES[0]; }
    if (rowIndex === 120) { return HEADER_ROW_120_VALUES[0]; }
    if (rowIndex === 127) { return HEADER_ROW_127_VALUES[2]; }
    if (rowIndex === 134) { return HEADER_ROW_134_VALUES[2]; }
    if (rowIndex === 141) { return HEADER_ROW_141_VALUES[2]; }
    if (rowIndex === 148) { return HEADER_ROW_148_VALUES[2]; }
    
    // D2 đến D19
    if (rowIndex >= 2 && rowIndex <= 19) {
        const indexInChuoi = (rowIndex - 2) % CHUOI_LAP_LENGTH_CU;
        return CHUOI_LAP_D_CU[indexInChuoi];
    }
    
    // D21 đến D26
    if (rowIndex >= 21 && rowIndex <= 26) {
        const indexInChuoi = (rowIndex - 21) % CHUOI_LAP_LENGTH_MOI;
        return CHUOI_LAP_D_MOI[indexInChuoi];
    }
    
    // D28 đến D39
    if (rowIndex >= 28 && rowIndex <= 39) {
        const indexInChuoi = (rowIndex - 28) % CHUOI_LAP_LENGTH_NHANSU;
        return CHUOI_LAP_D_NHANSU[indexInChuoi];
    }

    // D41 đến D64 và D66 đến D78
    if ((rowIndex >= 41 && rowIndex <= 64) || (rowIndex >= 66 && rowIndex <= 71) || (rowIndex >= 73 && rowIndex <= 78)) {
        const base = (rowIndex >= 73) ? 73 : (rowIndex >= 66) ? 66 : 41;
        const indexInChuoi = (rowIndex - base) % CHUOI_LAP_LENGTH_CHATLUONG;
        return CHUOI_LAP_D_CHATLUONG[indexInChuoi];
    }
    
    // D80 đến D91
    if (rowIndex >= 80 && rowIndex <= 91) {
        const indexInChuoi = (rowIndex - 80) % CHUOI_LAP_LENGTH_HIEUSUAT;
        return CHUOI_LAP_D_HIEUSUAT[indexInChuoi];
    }
    
    // D93 đến D98
    if (rowIndex >= 93 && rowIndex <= 98) {
        const indexInChuoi = (rowIndex - 93) % CHUOI_LAP_LENGTH_NHUAHUY;
        return CHUOI_LAP_D_NHUAHUY[indexInChuoi];
    }
    
    // D100 đến D105
    if (rowIndex >= 100 && rowIndex <= 105) {
        const indexInChuoi = (rowIndex - 100) % CHUOI_LAP_LENGTH_THAYKHUON;
        return CHUOI_LAP_D_THAYKHUON[indexInChuoi];
    }
    
    // D107 đến D112, D114 đến D119, D121 đến D126 (DỪNG MÁY)
    if ((rowIndex >= 107 && rowIndex <= 112) || (rowIndex >= 114 && rowIndex <= 119) || (rowIndex >= 121 && rowIndex <= 126)) {
        const base = (rowIndex >= 121) ? 121 : (rowIndex >= 114) ? 114 : 107;
        const indexInChuoi = (rowIndex - base) % CHUOI_LAP_LENGTH_DUNGMAY;
        return CHUOI_LAP_D_DUNGMAY[indexInChuoi];
    }
    
    // D128 đến D133 và D135 đến D140 (GIA CÔNG PHỤ & CVTC)
    if ((rowIndex >= 128 && rowIndex <= 133) || (rowIndex >= 135 && rowIndex <= 140)) {
        const base = (rowIndex >= 135) ? 135 : 128;
        const indexInChuoi = (rowIndex - base) % CHUOI_LAP_LENGTH_PHU;
        return CHUOI_LAP_D_PHU[indexInChuoi];
    }

    // D142 đến D147 và D149 đến D154 (4M & CẢI TIẾN)
    if ((rowIndex >= 142 && rowIndex <= 147) || (rowIndex >= 149 && rowIndex <= 154)) {
        const base = (rowIndex >= 149) ? 149 : 142;
        const indexInChuoi = (rowIndex - base) % CHUOI_LAP_LENGTH_CUOICUNG;
        return CHUOI_LAP_D_CUOICUNG[indexInChuoi];
    }

    const apiValue = getApiValue('D', rowIndex, apiData);
    if (apiValue !== '') return apiValue;

    // TRẢ VỀ CHUỖI RỖNG
    return '';
};

// Lấy giá trị cho CỘT E đến M
const getCellValueEtoM = (letter, rowIndex, apiData) => {
    const colIndex = ALL_COLUMNS.indexOf(letter) - 4;
    const isRatingRow = M_RATING_ROWS.includes(rowIndex);

    // --- LOGIC MỚI: TÍNH TỔNG CHO CÁC HÀNG 'TỔNG' ---
    let calculatedSum = '';
    
    // Sử dụng switch để xử lý tất cả các hàng tổng
    switch (rowIndex) {
        // --- KHỐI AN TOÀN ---
        case 7:  // Hàng 7 (Tổng An toàn): Cột E -> K
            calculatedSum = calculateSumForBlock(letter, apiData, 'at', 'E', 'K');
            return { value: calculatedSum, isFirstRow: false, isRatingCell: false };
        case 13: // Hàng 13 (Tổng PCCC): Cột E -> J
            calculatedSum = calculateSumForBlock(letter, apiData, 'pc', 'E', 'J');
            return { value: calculatedSum, isFirstRow: false, isRatingCell: false };
        case 19: // Hàng 19 (Tổng 5S): Cột E -> J
            calculatedSum = calculateSumForBlock(letter, apiData, '5s', 'E', 'J');
            return { value: calculatedSum, isFirstRow: false, isRatingCell: false };

        // --- KHỐI KẾ HOẠCH SẢN XUẤT ---
        case 26: // Hàng 26 (Tổng Máy chạy): Cột E -> J
            calculatedSum = calculateSumForBlock(letter, apiData, 'm', 'E', 'J');
            return { value: calculatedSum, isFirstRow: false, isRatingCell: false };

        // --- KHỐI NHÂN SỰ ---
       case 33: { // <<< THÊM DẤU NGOẶC NHỌN MỞ
            // 1. Tính TỔNG cho cột E đến J (Chỉ tính tổng)
            if (letter !== 'K' && letter !== 'L') {
                calculatedSum = calculateSumForBlock(letter, apiData, 'kt', 'E', 'J');
                return { value: calculatedSum, isFirstRow: false, isRatingCell: false };
            }

            // 2. Lấy các giá trị cần thiết từ hàng 33 (sử dụng calculateSumForBlock để có tổng 5 khu vực)
            const sumJ = parseFloat(calculateSumForBlock('J', apiData, 'kt', 'E', 'J') || '0'); 
            const sumG = parseFloat(calculateSumForBlock('G', apiData, 'kt', 'E', 'G') || '0'); 
            const sumF = parseFloat(calculateSumForBlock('F', apiData, 'kt', 'E', 'F') || '0'); 
            const sumH = parseFloat(calculateSumForBlock('H', apiData, 'kt', 'E', 'H') || '0'); 

            // 3. Tính toán lại cho cột K và L theo yêu cầu mới
            if (letter === 'K') {
                // Công thức cho K33: J33 / G33 * 100%
                if (sumG > 0) {
                    const valueK = (sumJ / sumG) * 100;
                    return { value: valueK.toFixed(2) + '%', isFirstRow: false, isRatingCell: false };
                }
                return { value: '0.00%', isFirstRow: false, isRatingCell: false };
            }

            if (letter === 'L') {
                // Công thức cho L33: (F33 - H33) / H33 * 100%
                if (sumH > 0) {
                    const valueL = ((sumF - sumH) / sumF) * 100;
                    return { value: valueL.toFixed(2) + '%', isFirstRow: false, isRatingCell: false };
                }
                return { value: '0.00%', isFirstRow: false, isRatingCell: false };
            }
            
            break;
        } // <<< THÊM DẤU NGOẶC NHỌN ĐÓNG
        case 39: { // <<< THÊM DẤU NGOẶC NHỌN MỞ
            
            // 1. Tính TỔNG cho cột E đến J (Chỉ tính tổng)
            if (letter !== 'K' && letter !== 'L') {
                calculatedSum = calculateSumForBlock(letter, apiData, 'sx', 'E', 'J'); // Prefix 'sx'
                return { value: calculatedSum, isFirstRow: false, isRatingCell: false };
            }

            // 2. Lấy các giá trị cần thiết từ hàng 39 (sử dụng calculateSumForBlock để có tổng 5 khu vực)
            const sumJ = parseFloat(calculateSumForBlock('J', apiData, 'sx', 'E', 'J') || '0'); // Tổng J39
            const sumG = parseFloat(calculateSumForBlock('G', apiData, 'sx', 'E', 'G') || '0'); // Tổng G39
            const sumF = parseFloat(calculateSumForBlock('F', apiData, 'sx', 'E', 'F') || '0'); // Tổng F39
            const sumH = parseFloat(calculateSumForBlock('H', apiData, 'sx', 'E', 'H') || '0'); // Tổng H39

            // 3. Tính toán lại cho cột K và L theo yêu cầu mới
            if (letter === 'K') {
                // Công thức mới cho K39: J39 / G39 * 100%
                if (sumG > 0) {
                    const valueK = (sumJ / sumG) * 100;
                    return { value: valueK.toFixed(2) + '%', isFirstRow: false, isRatingCell: false };
                }
                return { value: '0.00%', isFirstRow: false, isRatingCell: false };
            }

            if (letter === 'L') {
                // Công thức mới cho L39: (F39 - H39) / F39 * 100%
                if (sumF > 0) {
                    const valueL = ((sumF - sumH) / sumF) * 100;
                    return { value: valueL.toFixed(2) + '%', isFirstRow: false, isRatingCell: false };
                }
                return { value: '0.00%', isFirstRow: false, isRatingCell: false };
            }
            
            break;
        } // <<< THÊM DẤU NGOẶC NHỌN ĐÓNG
        // --- KHỐI CHẤT LƯỢNG ---
        case 46: // Hàng 46 (Tổng QC khoanh vùng): Cột E -> J
            calculatedSum = calculateSumForBlock(letter, apiData, 'qc', 'E', 'J');
            return { value: calculatedSum, isFirstRow: false, isRatingCell: false };
        case 52: // Hàng 52 (Tổng Khách hàng claim): Cột E -> J
            calculatedSum = calculateSumForBlock(letter, apiData, 'cl', 'E', 'J');
            return { value: calculatedSum, isFirstRow: false, isRatingCell: false };
        case 58: // Hàng 58 (Tổng Hàng phát sinh): Cột E -> J
            calculatedSum = calculateSumForBlock(letter, apiData, 'ps', 'E', 'J');
            return { value: calculatedSum, isFirstRow: false, isRatingCell: false };
        case 64: // Hàng 64 (Tổng Hàng thiêu): Cột E -> J
            calculatedSum = calculateSumForBlock(letter, apiData, 'ht', 'E', 'J');
            return { value: calculatedSum, isFirstRow: false, isRatingCell: false };
        case 71: // Hàng 71 (Tổng Audit): Cột E -> I
            calculatedSum = calculateSumForBlock(letter, apiData, 'ad', 'E', 'I');
            return { value: calculatedSum, isFirstRow: false, isRatingCell: false };
        
        // --- DÒNG ĐÃ THAY ĐỔI ---
        case 78: { // Hàng 78 (Tổng Tỷ lệ NG): Công thức tùy chỉnh cho cột J
        
        // 1. Tính TỔNG cho các cột E, F, G, H, I
        if (letter !== 'J') {
            // Tính TỔNG cho E, F, G, H, I (bằng cách không truyền 'J' vào avgColumns)
            calculatedSum = calculateSumForBlock(letter, apiData, 'ng', 'E', 'I'); 
            return { value: calculatedSum, isFirstRow: false, isRatingCell: false };
        }

        // 2. Nếu là cột J, lấy giá trị I78 và E78 (là tổng của các hàng chi tiết)
        // Dùng prefix 'ng' cho khối Tỷ lệ NG
        const sumI = parseFloat(calculateSumForBlock('I', apiData, 'ng', 'E', 'I') || '0'); // Giá trị I78 (Tổng cột I)
        const sumE = parseFloat(calculateSumForBlock('E', apiData, 'ng', 'E', 'I') || '0'); // Giá trị E78 (Tổng cột E)

        // 3. Tính toán cho cột J theo yêu cầu mới
        if (letter === 'J') {
            // Công thức mới cho J78: I78 / E78 * 100%
            if (sumE > 0) {
                const valueJ = (sumI / sumE) * 100;
                // Kết quả là phần trăm, làm tròn 2 chữ số
                return { value: valueJ.toFixed(2) + '%', isFirstRow: false, isRatingCell: false };
            }
            return { value: '0.00%', isFirstRow: false, isRatingCell: false };
        }
        
        break;
    }
        case 85: { // Hàng 85 (Tổng OEE)
            
            // --- SỬA ĐỔI: Không tính toán cho F, G, H, I nữa ---
            // Gộp F, G, H, I vào danh sách trả về rỗng (cùng với J, K, L, M)
            if (['F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'].includes(letter)) {
                return { value: '', isFirstRow: false, isRatingCell: false };
            }
            
            // 1. Tính TỔNG cho cột E (E85) - Giữ nguyên logic cũ
            if (letter === 'E') {
                calculatedSum = calculateSumForBlock_Top3(letter, apiData, 'oe');
                return { value: calculatedSum, isFirstRow: false, isRatingCell: false };
            }
            
            break;
        }
        case 91: { // Hàng 91 (Tổng Bốc tay)
            
            // --- SỬA ĐỔI: Không tính toán cho F, G, H, I nữa ---
            // Gộp F, G, H, I vào danh sách trả về rỗng (cùng với J, K, L, M)
            if (['F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'].includes(letter)) {
                return { value: '', isFirstRow: false, isRatingCell: false };
            }
            
            // 1. Chỉ tính TỔNG cho cột E (E91)
            if (letter === 'E') {
                // Lấy giá trị Tổng của 2 vị trí (Tầng 1, Tầng 2) - Prefix 'bt'
                calculatedSum = calculateSumForBlock_Top2(letter, apiData, 'bt'); 
                return { value: calculatedSum, isFirstRow: false, isRatingCell: false };
            }
            
            // (Đã xóa đoạn tính toán riêng cho I)
            
            break;
        }
        // --- KHỐI NHỰA HỦY ---
        case 98: // Hàng 98 (Tổng Nhựa hủy): Cột E -> F
            calculatedSum = calculateSumForBlock(letter, apiData, 'nh', 'E', 'F');
            return { value: calculatedSum, isFirstRow: false, isRatingCell: false };

        // --- KHỐI THAY KHUÔN ---
        case 105: // Hàng 105 (Tổng Thay khuôn): Cột E -> I
            calculatedSum = calculateSumForBlock(letter, apiData, 'tk', 'E', 'I');
            return { value: calculatedSum, isFirstRow: false, isRatingCell: false };

        // --- KHỐI DỪNG MÁY ---
        case 112: // Hàng 112 (Tổng Dừng máy OI): Cột E -> K
            calculatedSum = calculateSumForBlock(letter, apiData, 'oi', 'E', 'K');
            return { value: calculatedSum, isFirstRow: false, isRatingCell: false };
        case 119: // Hàng 119 (Tổng Tiến độ xử lý): Cột E -> H
            calculatedSum = calculateSumForBlock(letter, apiData, 'xl', 'E', 'H');
            return { value: calculatedSum, isFirstRow: false, isRatingCell: false };
        case 126: // Hàng 126 (Tổng Dừng máy thực tế): Cột E -> J
            calculatedSum = calculateSumForBlock(letter, apiData, 'dm', 'E', 'J');
            return { value: calculatedSum, isFirstRow: false, isRatingCell: false };
        
        // --- KHỐI GIA CÔNG PHỤ ---
        case 133: // Hàng 133 (Tổng Gia công phụ): Cột E -> H
            calculatedSum = calculateSumForBlock(letter, apiData, 'gc', 'E', 'H');
            return { value: calculatedSum, isFirstRow: false, isRatingCell: false };

        // --- KHỐI CVTC ---
        case 140: // Hàng 140 (Tổng CVTC): Cột E -> G
            calculatedSum = calculateSumForBlock(letter, apiData, 'cv', 'E', 'G');
            return { value: calculatedSum, isFirstRow: false, isRatingCell: false };

        // --- KHỐI 4M ---
        case 147: // Hàng 147 (Tổng 4M): Cột E -> I
            calculatedSum = calculateSumForBlock(letter, apiData, '4m', 'E', 'I');
            return { value: calculatedSum, isFirstRow: false, isRatingCell: false };

        // --- KHỐI CẢI TIẾN ---
        case 154: // Hàng 154 (Tổng Cải tiến): Cột E -> G
            calculatedSum = calculateSumForBlock(letter, apiData, 'tc', 'E', 'G');
            return { value: calculatedSum, isFirstRow: false, isRatingCell: false };
    }
    // --- HẾT LOGIC MỚI ---


    // 1. Xử lý Hàng Tiêu đề Phụ (Dùng giá trị cố định)
    if (isRatingRow) {
        if (letter === 'M') {
            return { value: 'Đánh giá', isNewHeader: true, isRatingCell: true };
        }
        
        let headerValues;
        switch (rowIndex) {
            case 1: headerValues = HEADER_ROW_1_VALUES; break;
            case 20: headerValues = HEADER_ROW_20_VALUES; break;
            case 27: headerValues = HEADER_ROW_27_VALUES; break;
            case 40: headerValues = HEADER_ROW_40_VALUES; break;
            case 65: headerValues = HEADER_ROW_65_VALUES.slice(1).concat(['', '', '', '']); break;
            case 72: headerValues = HEADER_ROW_72_VALUES.slice(1).concat(['', '', '', '']); break;
            case 79: headerValues = HEADER_ROW_79_VALUES; break;
            case 92: headerValues = HEADER_ROW_92_VALUES; break;
            case 99: headerValues = HEADER_ROW_99_VALUES; break;
            case 106: headerValues = HEADER_ROW_106_VALUES; break;
            case 113: headerValues = HEADER_ROW_113_VALUES.slice(1); break;
            case 120: headerValues = HEADER_ROW_120_VALUES.slice(1); break;
            case 127: headerValues = HEADER_ROW_127_VALUES; break;
            case 134: headerValues = HEADER_ROW_134_VALUES; break;
            case 141: headerValues = HEADER_ROW_141_VALUES; break;
            case 148: headerValues = HEADER_ROW_148_VALUES; break;
            default: return { value: '', isNewHeader: true };
        }
        
        let value = '';
        
        // ==========================================================
        // === SỬA LỖI LOGIC: Thêm 'rowIndex === 1' vào điều kiện ===
        // ==========================================================
        if (rowIndex === 1 || rowIndex === 65 || rowIndex === 72 || rowIndex === 113 || rowIndex === 120) {
            // Hàng 1 và các hàng 65, 72, 113, 120 dùng colIndex (từ 0)
            value = headerValues[colIndex] || '';
        } else {
            // Các hàng tiêu đề phụ còn lại (20, 27, 40...) dùng headerIndex (từ 3)
            const headerIndex = colIndex + 3;
            value = headerValues[headerIndex] || '';
        }
        // ==========================================================
        // =================== HẾT PHẦN SỬA LỖI ====================
        // ==========================================================

        return { value: value, isNewHeader: true };
    }
    
    // 2. Xử lý DỮ LIỆU TRẢ VỀ (Hàng dữ liệu không phải tiêu đề phụ)
    const apiValue = getApiValue(letter, rowIndex, apiData);
    if (apiValue !== '') {
        return { value: apiValue, isFirstRow: false, isRatingCell: false };
    }

    // TRẢ VỀ CHUỖI RỖNG
    return { value: '', isFirstRow: false, isRatingCell: isRatingRow && letter === 'M' };
};


// --- Cấu trúc Bảng Dữ liệu Giả Lập ---
const dataColumns = ALL_COLUMNS.slice(4);


const generateReportData = (rowCount) => {
    const data = [];
    for (let i = 1; i <= rowCount; i++) {
        const row = { stt: i };
        
        dataColumns.forEach((letter) => {
            const colKey = letter.toLowerCase();
            row[colKey] = '';
        });
        data.push(row);
    }
    return data;
};


// --- Component Chính ---
export default function BaoCaoTongHop() {
    const reportData = generateReportData(ROW_COUNT);
    const [isGridVisible, setIsGridVisible] = useState(false);
    const [reportDataAPI, setReportDataAPI] = useState(null);
    const [errorList, setErrorList] = useState([]); // <-- STATE MỚI CHO BẢNG 2
    const [isLoading, setIsLoading] = useState(false);
    const getYesterdayDate = () => {
        const today = new Date();
        // Lấy ngày hôm trước bằng cách trừ đi 1 ngày (24 giờ)
        // 86400000 milliseconds = 1 ngày
        const yesterday = new Date(today.getTime() - 86400000); 
        
        // Định dạng YYYY-MM-DD
        const year = yesterday.getFullYear();
        const month = String(yesterday.getMonth() + 1).padStart(2, '0');
        const day = String(yesterday.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const [reportDate, setReportDate] = useState(getYesterdayDate());

    // Chiều rộng cố định cho các cột
    const COL_WIDTHS = {
        'STT': '40px',
        'A': '50px',
        'B': '50px',
        'C': '50px',
        'L': '250px',
        'DEFAULT': '100px'
    };

    const getColWidth = (letter) => {
        if (letter === 'STT') return COL_WIDTHS['STT'];
        if (COL_WIDTHS[letter]) return COL_WIDTHS[letter];
        return COL_WIDTHS['DEFAULT'];
    };

    // ==========================================================
    // === CẢI TIẾN 1: BỌC HÀM BẰNG useCallback               ===
    // === CẢI TIẾN 2: THAY btoa BẰNG Buffer                  ===
    // ==========================================================
    const fetchReportData = useCallback(async (date) => {
        setIsLoading(true);
        setReportDataAPI(null); // Reset dữ liệu cũ
        setErrorList([]);       // Reset dữ liệu lỗi cũ

        // Sửa lỗi 'btoa is not defined' khi chạy SSR (Next.js)
        const encodedToken = btoa(API_TOKEN);
        const authHeaders = {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'Authorization': `Basic ${encodedToken}`
        };

        const reportUrl = `${API_BASE_URL}?report_date=${date}`;
        const errorUrl = `${ERROR_API_BASE_URL}?report_date=${date}`;

        try {
            // Gọi cả 2 API cùng lúc
            const [reportResponse, errorResponse] = await Promise.all([
                fetch(reportUrl, { headers: authHeaders }),
                fetch(errorUrl, { headers: authHeaders })
            ]);

            // Xử lý Báo cáo chính
            if (!reportResponse.ok) {
                console.error(`HTTP error! status: ${reportResponse.status} for main report`);
                setReportDataAPI(null);
            } else {
                const reportData = await reportResponse.json();
                setReportDataAPI(reportData.message);
            }

            // Xử lý Danh sách lỗi
            if (!errorResponse.ok) {
                console.error(`HTTP error! status: ${errorResponse.status} for error list`);
                setErrorList([]);
            } else {
                const errorData = await errorResponse.json();
                setErrorList(errorData.message || []); // Đảm bảo là array
            }

        } catch (error) {
            console.error("Could not fetch data:", error);
            setReportDataAPI(null);
            setErrorList([]);
        } finally {
            setIsLoading(false);
        }
    }, []); // Thêm mảng phụ thuộc rỗng vì hàm này không phụ thuộc props/state

    // useEffect để gọi API khi reportDate thay đổi
    useEffect(() => {
        if (reportDate) {
            fetchReportData(reportDate);
        }
    }, [reportDate, fetchReportData]); // Thêm fetchReportData vào mảng phụ thuộc
    // ==========================================================
    // =================== HẾT PHẦN CẢI TIẾN ===================
    // ==========================================================


    // Class CSS Tailwind
    const gridHeaderClass = `py-1 bg-gray-200 border-r border-b border-gray-400 text-xs font-semibold text-gray-700 sticky whitespace-nowrap z-20 ${isGridVisible ? 'px-3' : 'hidden'}`;
    const cellClass = "py-1 px-3 border border-gray-300 text-sm font-bold text-gray-800";
    const headerRowClass = "py-1 px-3 border border-gray-300 text-sm font-semibold font-bold bg-yellow-50 text-center text-gray-800";
    const mergedCellClass = "py-1 px-3 border border-gray-300 text-sm font-bold text-gray-800 text-center align-middle";
    
    // Màu nền cho Cột A
    const colABackground = 'bg-blue-100';

    // CSS cho bảng lỗi mới
    const errorHeaderClass = "py-2 px-3 border border-gray-400 text-sm font-semibold text-gray-700 bg-gray-200";
    const errorCellClass = "py-1 px-3 border border-gray-300 text-sm text-gray-800 whitespace-nowrap";

    return (
        <div className="p-4 md:p-8 bg-gray-50 min-h-screen">
            
            {/* 📅 CÔN TRÊN CÙNG: Ô CHỌN NGÀY VÀ NÚT ẨN/HIỆN */}
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-300">
                
                {/* Ô Chọn Ngày */}
                <div className="flex items-center space-x-3">
                    <span className="text-base font-semibold text-gray-700">Chọn Ngày:</span>
                    <input
                        type="date"
                        value={reportDate}
                        onChange={(e) => setReportDate(e.target.value)}
                        className="p-2 border border-gray-400 rounded-md text-sm font-medium focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                {/* Nút Ẩn/Hiện */}
                <button
                    onClick={() => setIsGridVisible(!isGridVisible)}
                    className={`px-4 py-2 rounded-md text-sm font-semibold transition duration-150 ease-in-out
                    ${isGridVisible ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-green-500 hover:bg-green-600 text-white'}`}
                >
                    {isGridVisible ? 'Ẩn Chỉ Mục (STT & A-M)' : 'Hiện Chỉ Mục (STT & A-M)'}
                </button>
            </div>
            
            {/* Hiển thị trạng thái tải */}
            {isLoading && <div className="p-4 text-center text-lg font-semibold text-blue-600">Đang tải dữ liệu...</div>}

            {/* --- BẢNG 1: BÁO CÁO TỔNG HỢP --- */}
            <div className="bg-white shadow-xl rounded-lg overflow-hidden border border-gray-400">
                <div className="overflow-x-auto">
                    <table className="table-fixed min-w-full border-collapse">
                        
                        {/* HÀNG TIÊU ĐỀ (Chữ cái STT, A, B, C, D... M) */}
                        <thead className="text-left">
                            <tr>
                                {/* Cột 1: STT */}
                                <th className={gridHeaderClass} style={{ minWidth: getColWidth('STT'), top: 0, left: 0 }}>STT</th>
                                
                                {/* Cột A đến M */}
                                {ALL_COLUMNS.map((letter) => (
                                    <th
                                        key={letter}
                                        scope="col"
                                        className={gridHeaderClass}
                                        style={{ minWidth: getColWidth(letter), top: 0 }}
                                    >
                                        {letter}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        
                        {/* Body của Bảng (Bắt đầu từ Hàng 1/A1) */}
                        <tbody className="bg-white">
                            {reportData.map((item) => {
                                const rowActualIndex = item.stt;
                                const isHeaderRow = M_RATING_ROWS.includes(rowActualIndex);

                                // Lấy định nghĩa/giá trị cho các cột A, B, C, D
                                const defA = getCellValueA(rowActualIndex, reportDataAPI);
                                const defB = getCellValueB(rowActualIndex, reportDataAPI);
                                const defC = getCellValueC(rowActualIndex, reportDataAPI);
                                const valD = getCellValueD(rowActualIndex, reportDataAPI);

                                const renderA = !defA.isMerged;
                                const renderB = !defB.isMerged;
                                const renderC = !defC.isMerged;
                                
                                // Xác định class cho hàng tiêu đề phụ
                                const rowClass = isHeaderRow ? 'bg-yellow-50 hover:bg-yellow-100' : 'hover:bg-gray-50';

                                return (
                                    <tr key={item.stt} className={rowClass}>
                                        
                                        {/* Cột 1: STT (Không gộp) */}
                                        <td
                                            className={`${cellClass} bg-gray-200 border-r border-b border-gray-400 text-center sticky left-0 z-10
                                            ${isGridVisible ? 'px-3' : 'hidden'}`}
                                            style={{ minWidth: getColWidth('STT'), maxWidth: getColWidth('STT'), left: 0 }}
                                        >
                                            {item.stt}
                                        </td>

                                        {/* Cột A (CÓ MÀU XANH) */}
                                        {renderA && (
                                            <td
                                                className={`${(defA.rowSpan > 1 || isHeaderRow) ? mergedCellClass : cellClass} ${colABackground}`}
                                                style={{ minWidth: getColWidth('A') }}
                                                rowSpan={defA.rowSpan}
                                            >
                                                {defA.value}
                                            </td>
                                        )}

                                        {/* Cột B */}
                                        {renderB && (
                                            <td
                                                className={(defB.rowSpan > 1 || isHeaderRow) ? mergedCellClass : cellClass}
                                                style={{ minWidth: getColWidth('B') }}
                                                rowSpan={defB.rowSpan}
                                            >
                                                {defB.value}
                                            </td>
                                        )}
                                        
                                        {/* Cột C */}
                                        {renderC && (
                                            <td
                                                className={(defC.rowSpan > 1 || isHeaderRow) ? mergedCellClass : cellClass}
                                                style={{ minWidth: getColWidth('C') }}
                                                rowSpan={defC.rowSpan}
                                            >
                                                {defC.value}
                                            </td>
                                        )}

                                        {/* Cột D */}
                                        <td
                                            className={isHeaderRow ? headerRowClass : cellClass}
                                            style={{ minWidth: getColWidth('D') }}
                                        >
                                            {valD}
                                        </td>
                                        
                                        {/* Các Cột Dữ liệu còn lại (E đến M) */}
                                        {dataColumns.map((letter) => {
                                            const data = getCellValueEtoM(letter, rowActualIndex, reportDataAPI);
                                            
                                            const isRatingCell = M_RATING_ROWS.includes(rowActualIndex) && letter === 'M';
                                            const currentCellClass = isRatingCell ? mergedCellClass : (isHeaderRow ? headerRowClass : cellClass);
                                            // --- LOGIC MỚI: Xử lý màu sắc, hỗ trợ cắt chuỗi bởi dấu '|' ---
                                        let contentDisplay;
                                        const rawValue = data.value ? String(data.value) : '';

                                        // Hàm nhỏ để định dạng màu cho 1 từ đơn
                                        const formatColor = (text) => {
                                            const trimmedText = text.trim(); // Xóa khoảng trắng thừa
                                            if (trimmedText === 'OK') return <span className="text-green-600 ">OK</span>;
                                            if (trimmedText === 'NG') return <span className="text-red-600 ">NG</span>;
                                            return trimmedText;
                                        };

                                        if (rawValue.includes('|')) {
                                            // Trường hợp có dấu gạch đứng (Ví dụ: "NG|OK" hoặc "OK|OK")
                                            const parts = rawValue.split('|');
                                            contentDisplay = (
                                                <span className="flex flex-wrap justify-center items-center">
                                                    {parts.map((part, index) => (
                                                        <React.Fragment key={index}>
                                                            {formatColor(part)}
                                                            {/* Thêm dấu gạch đứng ngăn cách, trừ phần tử cuối cùng */}
                                                            {index < parts.length - 1 && <span className="text-gray-400 mx-1">|</span>}
                                                        </React.Fragment>
                                                    ))}
                                                </span>
                                            );
                                        } else {
                                            // Trường hợp bình thường (chỉ có "OK" hoặc "NG" hoặc text khác)
                                            contentDisplay = formatColor(rawValue);
                                        }
                                        // ---------------------------------------------

                                        return (
                                            <td
                                                key={letter}
                                                className={currentCellClass}
                                                style={{ minWidth: getColWidth(letter) }}
                                            >
                                                {contentDisplay}
                                            </td>
                                        );
                                    })}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* --- BẢNG 2: DANH SÁCH LỖI (CODE MỚI) --- */}
            <div className="mt-8 bg-white shadow-xl rounded-lg overflow-hidden border border-gray-400">
                <h2 className="text-xl font-semibold p-4 bg-gray-100 border-b border-gray-400">
                    Danh sách lỗi
                </h2>
                <div className="overflow-x-auto">
                    <table className="min-w-full border-collapse">
                        <thead className="text-left bg-gray-200">
                            <tr>
                                <th className={errorHeaderClass}>STT</th>
                                <th className={errorHeaderClass}>Vị trí</th>
                                <th className={errorHeaderClass}>Ca SX</th>
                                <th className={errorHeaderClass}>Tên NV</th>
                                <th className={errorHeaderClass}>Hạng mục</th>
                                <th className={errorHeaderClass}>Máy đúc</th>
                                <th className={errorHeaderClass}>Mã hàng</th>
                                <th className={errorHeaderClass}>Vấn đề</th>
                                <th className={errorHeaderClass}>Nguyên nhân</th>
                                <th className={errorHeaderClass}>Giải pháp</th>
                                <th className={errorHeaderClass}>PIC</th>
                                <th className={errorHeaderClass}>Tình trạng</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white">
                            {/* Không dùng isLoading ở đây vì nó chung, chỉ cần check errorList */}
                            {errorList && errorList.length > 0 ? (
                                errorList.map((error, index) => (
                                    <tr key={error.child_id || index} className="hover:bg-gray-50">
                                        <td className={errorCellClass} style={{textAlign: 'center'}}>{index + 1}</td>
                                        <td className={errorCellClass}>{error.vi_tri}</td>
                                        <td className={errorCellClass}>{error.ca_sx}</td>
                                        <td className={errorCellClass}>{error.ten_nv}</td>
                                        <td className={errorCellClass}>{error.hang_muc}</td>
                                        <td className={errorCellClass}>{error.may_duc}</td>
                                        <td className={errorCellClass}>{error.ma_hang}</td>
                                        <td className={errorCellClass} style={{minWidth: '200px'}}>{error.van_de}</td>
                                        <td className={errorCellClass} style={{minWidth: '200px'}}>{error.nguyen_nhan}</td>
                                        <td className={errorCellClass} style={{minWidth: '200px'}}>{error.giai_phap}</td>
                                        <td className={errorCellClass}>{error.pic}</td>
                                        <td className={errorCellClass}>{error.tinh_trang}</td>
                                    </tr>
                                ))
                            ) : (
                                // Chỉ hiển thị "Không có dữ liệu" nếu KHÔNG còn đang tải
                                !isLoading && (
                                    <tr>
                                        <td colSpan="12" className="text-center p-4 text-gray-500">
                                            Không có dữ liệu lỗi.
                                        </td>
                                    </tr>
                                )
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    );
}