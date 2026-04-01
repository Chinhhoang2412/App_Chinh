import React, { useState } from "react";
import { Link } from "react-router-dom";

const LSRevise = () => {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [data, setData] = useState([]);

  const fetchVer = async () => {
    if (!fromDate || !toDate) {
      alert("Vui lòng chọn đầy đủ Từ ngày và Đến ngày");
      return;
    }

    const filters = encodeURIComponent(
      JSON.stringify([
        ["date", ">=", fromDate],
        ["date", "<=", toDate],
      ])
    );

    const fields = encodeURIComponent(
      JSON.stringify([
        "name",
        "date",
        "type",
        "content",
        "ver_truoc",
        "ver_sau",
      ])
    );

    const response = await fetch(
      `https://apps.htmp.vn:444/api/resource/Lich su revise?limit=1000&filters=${filters}&fields=${fields}`,
      {
        method: "GET",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
      }
    );

    const result = await response.json();
    setData(result.data || result.message || []);
  };

  return (
    <div className="bg-gray-100 min-h-screen">
      <div className="flex flex-row h-16 p-2 items-center justify-between bg-yellow-200 w-full">
        <Link to="/view-khsx">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-8 w-8 hover:bg-gray-300 rounded-full"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </Link>
        <div className="font-bold text-3xl">Lịch sử Revise</div>
        <span></span>
      </div>
      <div className="flex  gap-4 my-3">
        <div className="flex items-center">
          <label className="block mb-1">Từ ngày</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="border rounded px-2 py-1"
          />
        </div>

        <div className="flex items-center">
          <label className="block mb-1">Đến ngày</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="border rounded px-2 py-1"
          />
        </div>

        <button
          onClick={fetchVer}
          className="bg-blue-500 text-white px-4 py-2 rounded self-end"
        >
          Lọc
        </button>
      </div>

      <div>
        {data.length === 0 ? (
          <p>Không có dữ liệu</p>
        ) : (
          <table className="min-w-full border border-gray-300">
            <thead>
              <tr className="bg-gray-100">
                <th className="border px-4 py-2 text-left">Ngày</th>
                <th className="border px-4 py-2 text-left">Loại</th>
                <th className="border px-4 py-2 text-left">Version trước</th>
                <th className="border px-4 py-2 text-left">Version sau</th>
                <th className="border px-4 py-2 text-left">Nội dung</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item, index) => (
                <tr key={index} className="border-t">
                  <td className="border px-4 py-2 align-top">{item.date}</td>
                  <td className="border px-4 py-2 align-top">{item.type}</td>
                  <td className="border px-4 py-2 align-top">
                    {item.ver_truoc}
                  </td>
                  <td className="border px-4 py-2 align-top">{item.ver_sau}</td>
                  <td className="border px-4 py-2 align-top whitespace-pre-wrap">
                    <span
                      dangerouslySetInnerHTML={{
                        __html: item.content
                          .replace(/'/g, "")
                          .replace(
                            /(Mã SP:\s*[^\s;]+\s*chạy máy:\s*[^\s;]+\s*)/g,
                            "<br /><strong>$1</strong>"
                          )
                          .replace(/(?<!Mã SP:[^<]*)\s*;\s*/g, " ;<br/>")
                          .replace(/^<br\s*\/?>/, ""),
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default LSRevise;
