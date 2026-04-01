import React, { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
// Loại bỏ import ChartDataLabels gây lỗi, giả định nó được đăng ký ở nơi khác
//
// ĐĂNG KÝ CÁC THÀNH PHẦN CỐT LÕI (Giả định ChartDataLabels được đăng ký trong ViewPccc)
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  // ChartDataLabels 
);

// --- Component cho Hình ảnh (Helper) đã SỬA ĐỔI để render ảnh thực tế ---
const PlaceholderImage = ({ alt, width, src, style }) => {
  // Sửa lỗi: Thêm / vào đầu đường dẫn để truy cập file trong thư mục public.
  // Ví dụ: "noiquy5.jpg" sẽ thành "/noiquy5.jpg"
  const imageSrc = `/${src}`; 

  return (
    <img 
      src={imageSrc} 
      alt={alt}
      style={{ ...style, maxWidth: width }} 
      className="rounded-lg shadow-lg mx-auto w-full h-auto" // Đảm bảo responsive
    />
  );
}

// --- Component NoiQuy ---
export function NoiQuy() {
    // Đã xóa dấu "/" ở đầu các đường dẫn src
    const images = [
      { src: "noiquy5.jpg", width: "1000px" }, { src: "noiquy6.jpg", width: "1000px" },
      { src: "noiquy4.jpg", width: "2000px" }, { src: "noiquy3.jpg", width: "1200px" },
      { src: "noiquy2.jpg", width: "2000px" }, { src: "noiquy1.jpg", width: "2000px" },
    ];
    return (
      <div className="flex flex-col items-center mt-10 space-y-6 p-4">
        <h2 className="text-2xl font-bold text-red-700">NỘI QUY PCCC</h2>
        {images.map((img, index) => (
          <div key={index} className="w-full flex justify-center">
            <PlaceholderImage 
              src={img.src} 
              alt={`Nội quy ${index + 1}`} 
              width={img.width} 
            />
          </div>
        ))}
      </div>
    );
}
  
// --- Component HuongDan ---
export function HuongDan() {
    // Đã xóa dấu "/" ở đầu các đường dẫn src
    const images = [
      { src: "hd1.jpg", width: "1000px" }, { src: "hd2.jpg", width: "1000px" },
      { src: "hd3.jpg", width: "1000px" }, { src: "hd4.jpg", width: "1300px" },
      { src: "hd5.jpg", width: "1300px" },
    ];
    return (
      <div className="flex flex-col items-center mt-10 space-y-6 p-4">
        <h2 className="text-2xl font-bold text-red-700">HƯỚNG DẪN CÔNG VIỆC PCCC</h2>
        {images.map((img, index) => (
          <div key={index} className="w-full flex justify-center">
            <PlaceholderImage 
              src={img.src} 
              alt={`Hướng dẫn ${index + 1}`} 
              width={img.width} 
            />
          </div>
        ))}
      </div>
    );
}


// --- PHẦN TÙY CHỈNH BIỂU ĐỒ (Giữ nguyên logic API và Chart) ---
const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { display: false },
    },
    scales: {
        y: {
            beginAtZero: true,
            ticks: { precision: 0, color: 'black' },
            grid: { display: false }
        },
        x: {
            grid: { display: false },
            ticks: { color: 'black' },
        }
    },
};

const stackedChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            position: 'top',
            labels: {
                color: 'black',
            }
        },
    },
    scales: {
        y: {
            beginAtZero: true,
            stacked: true,
            ticks: { precision: 0, color: 'black' },
            grid: { display: false }
        },
        x: {
            stacked: true,
            grid: { display: false },
            ticks: { color: 'black' },
        }
    },
};

const AttendanceChart = ({ chartData, loading, error }) => {
    return (
        <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200 flex flex-col h-72 md:h-80">
            <h2 className="text-lg font-bold text-black mb-2">Biểu đồ tình hình nhân sự PCCC</h2>
            <div className="flex-grow relative">
                {loading && <p className="text-center text-gray-500">Đang tải biểu đồ...</p>}
                {error && <p className="text-center text-red-500">{error}</p>}
                {!loading && !error && chartData && chartData.datasets.length > 0 && (
                    <Bar options={chartOptions} data={chartData} />
                )}
            </div>
        </div>
    );
};

const EquipmentChart = ({ chartData, loading, error }) => {
    return (
        <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200 flex flex-col h-72 md:h-80">
            <h2 className="text-lg font-bold text-black mb-2">Biểu đồ tình trạng thiết bị PCCC</h2>
            <div className="flex-grow relative">
                {loading && <p className="text-center text-gray-500">Đang tải biểu đồ...</p>}
                {error && <p className="text-center text-red-500">{error}</p>}
                {!loading && !error && chartData && chartData.datasets.length > 0 && (
                    <Bar options={chartOptions} data={chartData} />
                )}
            </div>
        </div>
    );
};

const IssuesChart = ({ chartData, loading, error }) => {
    return (
        <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200 flex flex-col h-96 md:h-[400px]">
            <h2 className="text-lg font-bold text-black mb-2">Biểu đồ vấn đề PCCC tại các phòng ban</h2>
            <div className="flex-grow relative">
                {loading && <p className="text-center text-gray-500">Đang tải biểu đồ...</p>}
                {error && <p className="text-center text-red-500">{error}</p>}
                {!loading && !error && chartData && chartData.datasets.length > 0 && (
                    <Bar options={stackedChartOptions} data={chartData} />
                )}
            </div>
        </div>
    );
};

export function BieuDo() {
    // State cho biểu đồ A (Nhân sự)
    const [pcccData, setPcccData] = useState([]);
    const [attendanceChartData, setAttendanceChartData] = useState({ labels: [], datasets: [] });
    const [pcccLoading, setPcccLoading] = useState(true);
    const [pcccError, setPcccError] = useState(null);

    // State cho biểu đồ B (Thiết bị)
    const [equipmentData, setEquipmentData] = useState(null);
    const [equipmentChartData, setEquipmentChartData] = useState({ labels: [], datasets: [] });
    const [equipmentLoading, setEquipmentLoading] = useState(true);
    const [equipmentError, setEquipmentError] = useState(null);
    
    // State cho biểu đồ C (Vấn đề)
    const [issuesData, setIssuesData] = useState(null);
    const [issuesChartData, setIssuesChartData] = useState({ labels: [], datasets: [] });
    const [issuesLoading, setIssuesLoading] = useState(true);
    const [issuesError, setIssuesError] = useState(null);

    // Dùng 'token' để tránh warning ESLint/React hook dependency
    const token = 'token 422e900aa1fee43:d0cc88ed0f4c948'; 

    // Hàm chung để xử lý fetch API với retry (Exponential Backoff)
    const fetchWithRetry = async (url, options, maxRetries = 3) => {
        for (let i = 0; i < maxRetries; i++) {
            try {
                const response = await fetch(url, options);
                if (response.status === 401) {
                    throw new Error('Unauthorized (401). Check API token.');
                }
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response;
            } catch (error) {
                if (i < maxRetries - 1) {
                    // Exponential backoff delay (2^i seconds)
                    const delay = Math.pow(2, i) * 1000;
                    await new Promise(resolve => setTimeout(resolve, delay));
                } else {
                    throw error; // Re-throw the error on the last attempt
                }
            }
        }
    };


    // useEffect cho API Nhân sự (Biểu đồ A)
    useEffect(() => {
        const fetchData = async () => {
            const pcccUrl = `https://apps.htmp.vn:444/api/resource/TrangThaiPCCC?fields=["name","manv","hovaten","phong_ban","trang_thai"]&limit=100`;
            const headers = { Authorization: token };
            try {
                setPcccLoading(true);
                const res = await fetchWithRetry(pcccUrl, { headers });
                const json = await res.json();
                setPcccData(json.data || []);
            } catch (err) {
                console.error("Error fetching PCCC data:", err);
                setPcccError(err.message + ". (Kiểm tra kết nối VPN hoặc Token)");
            } finally {
                setPcccLoading(false);
            }
        };
        fetchData();
    }, [token]);

    // useEffect cho API Thiết bị (Biểu đồ B)
    useEffect(() => {
        const fetchEquipmentData = async () => {
            const equipmentUrl = `https://apps.htmp.vn:444/api/resource/Tinh%20trang%20thiet%20bi%20PCCC?fields=["tong_tb","tb_sd","tb_l"]&order_by=ngay_kt%20desc&limit=1`;
            const headers = { Authorization: token };
            try {
                setEquipmentLoading(true);
                const res = await fetchWithRetry(equipmentUrl, { headers });
                const json = await res.json();
                if (json.data && json.data.length > 0) {
                    setEquipmentData(json.data[0]);
                } else {
                    setEquipmentData({ tong_tb: 0, tb_sd: 0, tb_l: 0 }); // Fallback to zero data
                }
            } catch (err) {
                console.error("Error fetching Equipment data:", err);
                setEquipmentError(err.message + ". (Kiểm tra kết nối VPN hoặc Token)");
            } finally {
                setEquipmentLoading(false);
            }
        };
        fetchEquipmentData();
    }, [token]);

    // useEffect CHO API VẤN ĐỀ (Biểu đồ C)
    useEffect(() => {
        const fetchIssuesData = async () => {
            const fields = [
                "kho1_ok", "kho1_ng", "khuon1_ok", "khuon1_ng",
                "sx1_ok", "sx1_ng", "vp1_ok", "vp1_ng",
                "kho2_ok", "in2_ok", "sx2_ok", "vp2_ok", "in2_ng", "sx2_ng", "vp2_ng"
            ];
            // Cần encodeURIComponent cho array fields trong URL query string
            const issuesUrl = `https://apps.htmp.vn:444/api/resource/Loi%20PCCC%20cac%20phong%20ban?fields=${encodeURIComponent(JSON.stringify(fields))}&order_by=date%20desc&limit=1`;
            const headers = { Authorization: token };
            
            try {
                setIssuesLoading(true);
                const res = await fetchWithRetry(issuesUrl, { headers });
                const json = await res.json();
                if (json.data && json.data.length > 0) {
                    setIssuesData(json.data[0]);
                } else {
                    setIssuesData({}); // Fallback to empty object
                }
            } catch (err) {
                console.error("Error fetching Issues data:", err);
                setIssuesError(err.message + ". (Kiểm tra kết nối VPN hoặc Token)");
            } finally {
                setIssuesLoading(false);
            }
        };
        fetchIssuesData();
    }, [token]);


    // useEffect xử lý dữ liệu cho Biểu đồ A
    useEffect(() => {
        if (pcccData.length > 0) {
            const total = pcccData.length;
            const present = pcccData.filter(item => item.trang_thai === 'int').length;
            const absent = total - present;

            setAttendanceChartData({
                labels: ['Tổng nhân viên', 'Có mặt', 'Vắng mặt'],
                datasets: [{
                    label: 'Số lượng',
                    data: [total, present, absent],
                    backgroundColor: [
                        '#3182CE', 
                        '#38A169', 
                        '#E53E3E' 
                    ],
                    borderWidth: 0,
                }],
            });
        }
    }, [pcccData]);
    
    // useEffect xử lý dữ liệu cho Biểu đồ B
    useEffect(() => {
        if (equipmentData) {
            const { tong_tb, tb_sd, tb_l } = equipmentData;
            setEquipmentChartData({
                labels: ['Tổng thiết bị', 'Thiết bị hoạt động', 'Thiết bị lỗi'],
                datasets: [{
                    label: 'Số lượng',
                    data: [tong_tb, tb_sd, tb_l],
                    backgroundColor: [
                        '#3182CE', 
                        '#38A169', 
                        '#D69E2E' 
                    ],
                    borderWidth: 0,
                }],
            });
        }
    }, [equipmentData]);

    // useEffect XỬ LÝ DỮ LIỆU cho Biểu đồ C
    useEffect(() => {
        if (issuesData) {
            const labels = [
                'Kho T1', 'Khuôn T1', 'Sản xuất T1', 'Văn phòng T1',
                'Kho T2', 'In hot T2', 'Sản xuất T2', 'Văn phòng T2'
            ];
            
            // Đảm bảo sử dụng toán tử nullish coalescing (??) để xử lý giá trị null/undefined thành 0
            const okData = [
                issuesData.kho1_ok ?? 0, issuesData.khuon1_ok ?? 0, issuesData.sx1_ok ?? 0, issuesData.vp1_ok ?? 0,
                issuesData.kho2_ok ?? 0, issuesData.in2_ok ?? 0, issuesData.sx2_ok ?? 0, issuesData.vp2_ok ?? 0
            ];

            const ngData = [
                issuesData.kho1_ng ?? 0, issuesData.khuon1_ng ?? 0, issuesData.sx1_ng ?? 0, issuesData.vp1_ng ?? 0,
                issuesData.kho2_ng ?? 0, issuesData.in2_ng ?? 0, issuesData.sx2_ng ?? 0, issuesData.vp2_ng ?? 0
            ];

            setIssuesChartData({
                labels: labels,
                datasets: [
                    {
                        label: 'Chưa xử lý (NG)',
                        data: ngData,
                        backgroundColor: '#E53E3E', 
                        borderWidth: 0,
                    },
                    {
                        label: 'Đã xử lý (OK)',
                        data: okData,
                        backgroundColor: '#38A169', 
                        borderWidth: 0,
                    },
                ],
            });
        }
    }, [issuesData]);

    return (
        <div className="p-4 bg-gray-100 mt-10 min-h-screen">
            <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <AttendanceChart chartData={attendanceChartData} loading={pcccLoading} error={pcccError} />
                    <EquipmentChart chartData={equipmentChartData} loading={equipmentLoading} error={equipmentError} />
                </div>

                <div className="mt-4">
                    <IssuesChart chartData={issuesChartData} loading={issuesLoading} error={issuesError} />
                </div>
            </div>
        </div>
    );
}