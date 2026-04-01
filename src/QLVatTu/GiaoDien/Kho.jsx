import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Select from "react-select";

const Kho = () => {
  const [listKho, setListKho] = useState([]);
  const [listDay, setListDay] = useState([]);
  const navigate = useNavigate();

  const fetchKho = async () => {
    const apiUrl = `https://apps.htmp.vn:444/api/resource/Kho VT/?limit=200`;
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        "Content-Type": "application/json",
      },
    });
    const result = await response.json();
    if (response.ok) {
      setListKho(result.data);
    }
  };

  const fetchDay = async (khoId) => {
    const apiUrl = `https://apps.htmp.vn:444/api/resource/Day VT/?limit=200&filters=[["id_kho","=","${khoId}"]]`;
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        "Content-Type": "application/json",
      },
    });
    const result = await response.json();
    if (response.ok) {
      setListDay(result.data);
    }
  };

  useEffect(() => {
    fetchKho();
  }, []);

  const handleKhoChange = (selectedOption) => {
    fetchDay(selectedOption.value); // Call fetchDay with the kho ID or value
  };

  const khoOptions = listKho.map((item) => ({
    label: item.name,
    value: item.name,
  }));

  const handleDayClick = (day) => {
    navigate(`/day/${day.name}`); // Điều hướng tới trang Day và truyền thêm state
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center py-10">
      <div className="w-full max-w-md bg-white rounded-lg shadow-md p-6">
        {/* <h1 className="text-2xl font-semibold text-gray-700 text-center mb-6">
          Chọn Kho
        </h1> */}
        <Select 
          options={khoOptions}
          onChange={handleKhoChange}
          isClearable 
          className="mb-6"
          placeholder="Chọn kho..."
        />
        <div className="grid grid-cols-2 gap-4">
          {listDay.map((day) => (
            <button
              key={day.name}
              className="bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition duration-200"
              onClick={() => handleDayClick(day)}
            >
              {day.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Kho;
