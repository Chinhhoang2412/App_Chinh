import React, { useState, useEffect } from 'react';
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const token = 'token 422e900aa1fee43:d0cc88ed0f4c948';
// ĐÃ CẬP NHẬT: Thay 'date' bằng 'ngay_bd' để phù hợp với Doctype của bạn
const CLASS_LIST_URL = "https://apps.htmp.vn:444/api/resource/Bang%20lop%20hoc?fields=[\"name\",\"trang_thai\",\"ngay_bd\"]&limit=1000";

const MonthlyClassChart = () => {
    const [chartData, setChartData] = useState({ labels: [], datasets: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchAndProcessData = async () => {
            try {
                setLoading(true);
                setError(null);
                // SỬ DỤNG CLASS_LIST_URL MỚI
                const response = await fetch(CLASS_LIST_URL, { headers: { 'Authorization': token } });
                if (!response.ok) throw new Error('Không thể tải dữ liệu từ API cho biểu đồ cột');
                
                const result = await response.json();
                const classes = result.data || [];

                const completedClasses = classes.filter(lop => lop.trang_thai === 'Hoàn thành');
                const monthlyCounts = Array(12).fill(0);

                completedClasses.forEach(lop => {
                    // ĐÃ CẬP NHẬT: Dùng lop.ngay_bd thay cho lop.date
                    if (!lop.ngay_bd) return;
                    // Giả định format 'YYYY-MM-DD'
                    const classMonth = parseInt(lop.ngay_bd.split('-')[1], 10) - 1; // getMonth() is 0-indexed
                    if (classMonth >= 0 && classMonth < 12) {
                        monthlyCounts[classMonth]++;
                    }
                });
                
                setChartData({
                    labels: Array.from({ length: 12 }, (_, i) => `Tháng ${i + 1}`),
                    datasets: [{
                        label: 'Số lớp hoàn thành',
                        data: monthlyCounts,
                        backgroundColor: 'rgba(53, 162, 235, 0.5)',
                        borderColor: 'rgba(53, 162, 235, 1)',
                        borderWidth: 1,
                    }],
                });
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchAndProcessData();
    }, []);

    if (loading) return <div className="flex items-center justify-center h-full text-gray-500">Đang tải dữ liệu...</div>;
    if (error) return <div className="flex items-center justify-center h-full text-red-500">Lỗi: {error}</div>;

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top' } },
        scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
    };

    return <div className="relative h-full w-full"><Bar options={options} data={chartData} /></div>;
};

const StudentResultPieChart = () => {
    const [allClasses, setAllClasses] = useState([]);
    const [chartData, setChartData] = useState({ labels: ['OK', 'NG'], datasets: [] });
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
    const [loading, setLoading] = useState(true);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [hasDataForMonth, setHasDataForMonth] = useState(false);

    // Effect 1: Fetch danh sách lớp học một lần duy nhất
    useEffect(() => {
        const fetchClassList = async () => {
            try {
                setLoading(true);
                setError(null);
                // SỬ DỤNG CLASS_LIST_URL MỚI
                const response = await fetch(CLASS_LIST_URL, { headers: { 'Authorization': token } });
                if (!response.ok) throw new Error('Không thể tải danh sách lớp học');
                const result = await response.json();
                setAllClasses(result.data || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchClassList();
    }, []);

    // Effect 2: Xử lý dữ liệu khi tháng thay đổi hoặc danh sách lớp đã sẵn sàng
    useEffect(() => {
        if (!allClasses.length) return;

        const processDataForMonth = async () => {
            setDetailsLoading(true);
            
            // Lọc ra các lớp 'Hoàn thành' trong tháng được chọn
            const filteredClasses = allClasses.filter(lop => {
                // ĐÃ CẬP NHẬT: Dùng lop.ngay_bd thay cho lop.date
                if (!lop.ngay_bd || typeof lop.ngay_bd !== 'string') return false;
                const classMonth = parseInt(lop.ngay_bd.split('-')[1], 10);
                return lop.trang_thai === 'Hoàn thành' && classMonth === selectedMonth;
            });

            if (filteredClasses.length === 0) {
                setHasDataForMonth(false);
                setChartData({
                    labels: [`OK (0)`, `NG (0)`],
                    datasets: [{ data: [0,0], backgroundColor: ['rgba(220, 220, 220, 0.6)', 'rgba(220, 220, 220, 0.6)']}]
                });
                setDetailsLoading(false);
                return;
            }

            try {
                // Tạo một mảng các promise để fetch chi tiết từng lớp
                const detailPromises = filteredClasses.map(lop =>
                    fetch(`https://apps.htmp.vn:444/api/resource/Bang%20lop%20hoc/${lop.name}`, { headers: { 'Authorization': token } })
                        .then(res => {
                            if (!res.ok) throw new Error(`Lỗi khi fetch chi tiết lớp ${lop.name}`);
                            return res.json();
                        })
                );

                // Chờ tất cả các promise hoàn thành
                const detailedResults = await Promise.all(detailPromises);
                
                let okCount = 0;
                let ngCount = 0;

                detailedResults.forEach(result => {
                    const lop = result.data; // Dữ liệu chi tiết nằm trong 'data'
                    // Trường ds_nv (Danh sách nhân viên) được sử dụng để đếm OK/NG
                    if (lop && lop.ds_nv && Array.isArray(lop.ds_nv)) {
                        lop.ds_nv.forEach(nv => {
                            if (nv.ket_qua === 'OK') okCount++;
                            if (nv.ket_qua === 'NG') ngCount++;
                        });
                    }
                });

                setHasDataForMonth(okCount > 0 || ngCount > 0);
                setChartData({
                    labels: [`OK (${okCount})`, `NG (${ngCount})`],
                    datasets: [{
                        label: 'Kết quả học viên',
                        data: [okCount, ngCount],
                        backgroundColor: ['rgba(75, 192, 192, 0.6)', 'rgba(255, 99, 132, 0.6)'],
                        borderColor: ['rgba(75, 192, 192, 1)', 'rgba(255, 99, 132, 1)'],
                        borderWidth: 1,
                    }]
                });

            } catch (err) {
                setError(err.message);
            } finally {
                setDetailsLoading(false);
            }
        };

        processDataForMonth();

    }, [selectedMonth, allClasses]);

    const handleMonthChange = (e) => setSelectedMonth(Number(e.target.value));
    
    const options = {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: 'top' },
            tooltip: {
                callbacks: {
                    label: function(context) {
                        const label = context.label || ''; const value = context.raw || 0;
                        const total = context.chart.getDatasetMeta(0).total;
                        const percentage = total > 0 ? ((value / total) * 100).toFixed(2) + '%' : '0%';
                        return `${label}: ${percentage}`;
                    }
                }
            }
        },
    };
    
    if (loading) return <div className="flex items-center justify-center h-full text-gray-500">Đang tải danh sách lớp học...</div>;
    if (error) return <div className="flex items-center justify-center h-full text-red-500">Lỗi: {error}</div>;

    return (
        <div className="flex flex-col h-full w-full">
            <div className="flex-shrink-0 mb-4 flex items-center justify-center">
                <label htmlFor="month-select" className="mr-2 font-semibold text-sm text-gray-700">Chọn tháng:</label>
                <select id="month-select" value={selectedMonth} onChange={handleMonthChange} className="p-2 border rounded-md shadow-sm text-sm">
                    {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>Tháng {i + 1}</option>)}
                </select>
            </div>
            <div className="relative flex-grow flex items-center justify-center">
                {detailsLoading ? (
                    <p className="text-gray-500 italic">Đang tải chi tiết...</p>
                ) : hasDataForMonth ? (
                    <Pie data={chartData} options={options} />
                ) : (
                    <p className="text-gray-500 italic">Không có dữ liệu kết quả cho tháng này.</p>
                )}
            </div>
        </div>
    );
};


const HorizontalSplit = ({ leftWidthPercentage }) => {
    const rightWidthPercentage = 100 - leftWidthPercentage;
    return (
        <div className="flex h-full w-full">
            <div style={{ width: `${leftWidthPercentage}%` }} className="bg-white p-4 border-r border-gray-200 flex flex-col">
                <h3 className="font-bold text-gray-800 mb-4 text-center">Số lượng lớp hoàn thành theo tháng</h3>
                <div className="flex-grow">
                    <MonthlyClassChart />
                </div>
            </div>
            <div style={{ width: `${rightWidthPercentage}%` }} className="bg-white p-4 flex flex-col">
                 <h3 className="font-bold text-gray-800 text-center">Tỷ lệ kết quả học viên theo tháng</h3>
                 <div className="flex-grow mt-4">
                    <StudentResultPieChart />
                 </div>
            </div>
        </div>
    );
};

const VerticalSplit = ({ topHeightPercentage, leftWidthPercentage }) => {
    const bottomHeightPercentage = 100 - topHeightPercentage;
    return (
        <div className="flex flex-col h-full">
            <div style={{ height: `${topHeightPercentage}%` }} className="bg-white p-4 overflow-auto border-b border-gray-200">
                <h3 className="font-bold">Khối A1</h3>
                <p>Cao: {topHeightPercentage}%</p>
            </div>
            <div style={{ height: `${bottomHeightPercentage}%` }} className="bg-white overflow-hidden">
                <HorizontalSplit leftWidthPercentage={leftWidthPercentage} />
            </div>
        </div>
    );
};

const BieuDoNv = ({ a1HeightPercentage, cWidthPercentage }) => {
    return (
        <VerticalSplit
            topHeightPercentage={a1HeightPercentage}
            leftWidthPercentage={cWidthPercentage}
        />
    );
};

export default BieuDoNv;