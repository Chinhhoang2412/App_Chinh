import React, { useState, useMemo } from "react";
import { Bar } from "react-chartjs-2";

const So_sanh = ({ data }) => {
  const [selectedBoPhan, setSelectedBoPhan] = useState("");
  const [selectedZone, setSelectedZone] = useState("");
  const [startMonth, setStartMonth] = useState("");
  const [endMonth, setEndMonth] = useState("");

  // Extract unique bo_phan and zone from data
  const uniqueBoPhan = useMemo(
    () => [...new Set(data.map((item) => item.bo_phan))],
    [data]
  );
  const uniqueZones = useMemo(
    () => [...new Set(data.map((item) => item.zone))],
    [data]
  );

  // Filter the data based on selected bo_phan, zone, and months
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const itemMonth = item.ngay_thang.slice(0, 7); // Get the year-month from ngay_thang
      const isInMonthRange =
        (!startMonth || itemMonth >= startMonth) &&
        (!endMonth || itemMonth <= endMonth);
      const isMatchingBoPhan = !selectedBoPhan || item.bo_phan === selectedBoPhan;
      const isMatchingZone = !selectedZone || item.zone === selectedZone;
      return isInMonthRange && isMatchingBoPhan && isMatchingZone;
    });
  }, [data, selectedBoPhan, selectedZone, startMonth, endMonth]);

  // Extract unique months from filteredData for X-axis
  const months = useMemo(() => {
    const sortedMonths = [...new Set(filteredData.map((item) => item.ngay_thang.slice(0, 7)))].sort(
      (a, b) => new Date(a) - new Date(b) // Sort months in ascending order
    );
    return sortedMonths.map((month) => {
      const [year, monthPart] = month.split("-");
      return `${monthPart}-${year}`; // Format as MM-YYYY
    });
  }, [filteredData]);

  const chartData = {
    labels: months,
    datasets: [
      {
        label: "Tổng điểm các tháng",
        data: months.map(
            (month) =>
              filteredData
                .find((item) => {
                  const [monthPart, year] = month.split("-");
                  return (
                    item.ngay_thang.slice(0, 7) === `${year}-${monthPart}` // Match original YYYY-MM format
                  );
                })?.tong_diem
                ?.toFixed(2) || 0
          ),
        backgroundColor: "rgba(75, 192, 192, 0.2)",
        borderColor: "rgba(75, 192, 192, 1)",
        borderWidth: 1,
      },

    ],
  };

  const isFormComplete = startMonth && endMonth && selectedBoPhan && selectedZone;

  return (
    <div>
      <div className="flex justify-between mb-4">
        {/* Dropdown for bo_phan */}
        <div>
          <label htmlFor="boPhan">Bộ phận:</label>
          <select
            id="boPhan"
            value={selectedBoPhan}
            onChange={(e) => setSelectedBoPhan(e.target.value)}
            className="border p-1 rounded"
          >
            <option value="">-Chọn-</option>
            {uniqueBoPhan.map((boPhan) => (
              <option key={boPhan} value={boPhan}>
                {boPhan}
              </option>
            ))}
          </select>
        </div>

        {/* Dropdown for zone */}
        <div>
          <label htmlFor="zone">Zone:</label>
          <select
            id="zone"
            value={selectedZone}
            onChange={(e) => setSelectedZone(e.target.value)}
            className="border p-1 rounded"
          >
            <option value="">-Chọn-</option>
            {uniqueZones.map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </select>
        </div>

        {/* Input for start month */}
        <div>
          <label htmlFor="startMonth">Tháng bắt đầu:</label>
          <input
            type="month"
            id="startMonth"
            value={startMonth}
            onChange={(e) => setStartMonth(e.target.value)}
            className="border p-1 rounded"
          />
        </div>

        {/* Input for end month */}
        <div>
          <label htmlFor="endMonth">Tháng kết thúc:</label>
          <input
            type="month"
            id="endMonth"
            value={endMonth}
            onChange={(e) => setEndMonth(e.target.value)}
            className="border p-1 rounded"
          />
        </div>
      </div>

      {/* Bar and Line chart */}
      <div>
      {isFormComplete ? (
          filteredData.length > 0 ? (
            <Bar data={chartData} />
          ) : (
            <p>Không có dữ liệu cho bộ lọc đã chọn.</p>
          )
        ) : (
          <p>Vui lòng chọn đầy đủ thông tin</p>
        )}
      </div>
    </div>
  );
};

export default So_sanh;
