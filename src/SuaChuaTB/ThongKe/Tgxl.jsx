import React, { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";

const Tgxl = ({ startDate, endDate }) => {
  const [chartData, setChartData] = useState(null);
  const fetchData = async () => {
    const apiUrl = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.getlisterror.get_employee_work_summary?start_date=${startDate}&end_date=${endDate}`;
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        "Content-type": "application/json",
      },
    });
    const result = await response.json();
    if (response.ok) {
      setChartData(result.message);
    }
  };

  console.log(chartData)

    useEffect(()=>{
      fetchData()
    },[startDate,endDate])

  const data = {
    labels: chartData?.ho_ten || [],
    datasets:[
      {
        label:'Số lần xử lý',
        data:chartData?.work_count||[],
        backgroundColor: "rgba(54, 162, 235, 0.6)",
      },
      {
        label:'Tổng thời gian xử lý (H)',
        data:chartData?.total_time||[],
        backgroundColor: "rgba(255, 99, 132, 0.6)",
      }
    ]
  }

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      tooltip: {
        callbacks: {
          label: function (tooltipItem) {
            return `${tooltipItem.dataset.label}: ${tooltipItem.raw}`;
          },
        },
      },
    },
  };

  return <div>
    <Bar data={data} options={options}/>
  </div>;
};

export default Tgxl;
