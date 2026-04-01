import React, { useEffect, useState } from "react";
import Tgdm from "./Tgdm";

const TgdmGroup = ({ startDate, endDate }) => {
  const [groups, setGroups] = useState([]);

  const fetchData = async () => {
    const apiUrl = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.getlisterror.get_machine_repair_chart_data?start_date=${startDate}&end_date=${endDate}`;
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        "Content-Type": "application/json",
      },
    });

    if (response.ok) {
      const data = await response.json();
      const labels = data.message.labels || [];
      const count = data.message.count || [];
      const totalTime = data.message.total_time || [];

      const combinedData = labels.map((label, index) => ({
        label,
        count: count[index],
        total_time: totalTime[index],
      }));
  
      // Sắp xếp danh sách theo labels
      combinedData.sort((a, b) => (a.label > b.label ? 1 : -1));
  
      // Tách lại thành các mảng riêng biệt sau khi sắp xếp
      const sortedLabels = combinedData.map((item) => item.label);
      const sortedCount = combinedData.map((item) => item.count);
      const sortedTotalTime = combinedData.map((item) => item.total_time);
  
      // Chia dữ liệu thành nhóm 25 máy
      const newGroups = [];
      for (let i = 0; i < labels.length; i += 25) {
        newGroups.push({
            labels: sortedLabels.slice(i, i + 25),
            count: sortedCount.slice(i, i + 25),
            total_time: sortedTotalTime.slice(i, i + 25),
        });
      }

      setGroups(newGroups);
    }
  };

  useEffect(() => {
    fetchData();
  }, [startDate, endDate]);

  return (
    <div className="grid grid-cols-1 gap-4">
      {groups.map((data, index) => (
        <div key={index} className="p-4 bg-white rounded shadow">
          <h3 className="text-center text-lg font-bold">Zone {index + 1}</h3>
          <Tgdm data={data} />
        </div>
      ))}
    </div>
  );
};

export default TgdmGroup;
