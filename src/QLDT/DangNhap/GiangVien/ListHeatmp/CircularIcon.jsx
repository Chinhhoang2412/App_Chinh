// CircularIcon.jsx
import React from 'react';

const CircularIcon = ({ value, size = 18, color = 'currentColor' }) => {
    // Giá trị phải nằm trong khoảng 0-4
    const validValue = Math.max(0, Math.min(4, value));
    
    const R = size / 2; // Bán kính
    const CX = R;       // Tọa độ X trung tâm
    const CY = R;       // Tọa độ Y trung tâm
    
    // Các tham số cho cung tròn
    const largeArcFlag = 0; // Luôn là cung nhỏ
    const sweepFlag = 1;    // Theo chiều kim đồng hồ

    const getPath = () => {
        switch (validValue) {
            case 0: // Rỗng
                return ''; 
            
            case 1: // 1/4 trên bên phải
                // Bắt đầu từ tâm (CX, CY), di chuyển lên trên (CX, 0), vẽ cung tròn đến bên phải (size, CY)
                // Đây là cách đơn giản để vẽ phần tư, kết nối các điểm trên chu vi hình tròn
                // M: Move to, L: Line to, A: Arc to
                return `M${CX},${CY} L${CX},0 A${R},${R} 0 0 ${sweepFlag} ${size},${CY} Z`;
                
            case 2: // 1/2 bên phải (Tô nửa bên phải)
                // Bắt đầu từ tâm (CX, CY)
                // Vẽ đường thẳng đến cạnh trên (CX, 0)
                // Vẽ cung tròn đến cạnh dưới (CX, size)
                // Trở lại tâm (CX, CY)
                return `M${CX},${CY} L${CX},0 A${R},${R} 0 0 ${sweepFlag} ${CX},${size} Z`;
                
            case 3: // 3/4 (Nửa phải + 1/4 dưới bên trái)
                // Bắt đầu từ tâm (CX, CY)
                // Vẽ đường thẳng đến cạnh trên (CX, 0)
                // Vẽ cung tròn lớn 3/4 đến cạnh trái (0, CY)
                // Vẽ đường thẳng đến tâm (CX, CY)
                // Để vẽ 3/4, chúng ta vẽ 1/2 cung lớn từ trên xuống dưới (để tô nửa phải)
                // Và vẽ thêm 1/4 cung từ dưới lên trái (để tô 1/4 dưới bên trái)
                // Cách đơn giản: Vẽ cung lớn từ (CX, 0) đi qua (size, CY) và (CX, size) đến (0, CY) rồi về tâm
                // Đường đi: (CX, CY) -> (CX, 0) -> Cung tròn 180 độ qua (size, CY) -> (CX, size) -> Cung tròn 90 độ đến (0, CY) -> Về tâm
                return `M${CX},${CY} L${CX},0 A${R},${R} 0 0 1 ${CX},${size} A${R},${R} 0 0 1 ${0},${CY} Z`;


            case 4: // Đầy đủ
                // Cần 2 cung tròn để tô đầy hình tròn trong SVG
                return `M${CX},0 A${R},${R} 0 1 ${sweepFlag} ${CX},${size} A${R},${R} 0 1 ${sweepFlag} ${CX},0 Z`;
            default:
                return '';
        }
    };

    // Trường hợp 4 cần fill cho cả circle và path, nhưng ta sẽ đơn giản hóa
    const fillPathColor = (validValue > 0 && validValue < 4) ? 'black' : 'none';
    const strokeColor = 'black'; 
    const isFilledCircle = validValue === 4;

    return (
        <svg 
            width={size} 
            height={size} 
            viewBox={`0 0 ${size} ${size}`} 
            className="inline-block align-middle"
        >
            {/* Vòng tròn cơ bản (viền) */}
            <circle 
                cx={CX} 
                cy={CY} 
                r={R - 0.5} // Giảm bán kính để viền không bị cắt và giữ độ dày 1px
                fill={isFilledCircle ? 'black' : 'none'} 
                stroke={strokeColor} 
                strokeWidth="1" 
            />
            
            {/* Các phần tô đen (Path) */}
            {validValue > 0 && validValue < 4 && (
                <path 
                    d={getPath()} 
                    fill="black" 
                    stroke="none" 
                />
            )}
        </svg>
    );
};

export default CircularIcon;