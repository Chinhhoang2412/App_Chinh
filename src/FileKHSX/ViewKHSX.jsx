import React, { useEffect, useState } from "react";
import UploadKHSX from "./UploadKHSX";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faDownload,
  faList,
  faUpload,
} from "@fortawesome/free-solid-svg-icons";
import { Link, useLocation } from "react-router-dom";
import Menu from "./Menu/Menu";
import * as XLSX from "xlsx";
import columns from "./Column";
import AddKHSX from "./AddKHSX";

const ViewKHSX = () => {
  const [visibleColumns, setVisibleColumns] = useState(
    columns.reduce((acc, col) => ({ ...acc, [col.key]: true }), {})
  );
  const [selectAll, setSelectAll] = useState(true);
  const [data, setData] = useState([]);
  const [filters, setFilters] = useState({});
  const [link, setLink] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0]; // yyyy-mm-dd
  });
  const [showColumnSelector, setShowColumnSelector] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [menuPosition, setMenuPosition] = useState(null);
  const [listVer, setListVer] = useState([]);
  const [selectedVer, setSelectedVer] = useState("");
  const [fileName, setFileName] = useState("");
  const [showAddKHSX, setShowAddKHSX] = useState(false);

  const handleExportExcel = () => {
    if (!data || data.length === 0) {
      alert("Không có dữ liệu để xuất!");
      return;
    }

    // lọc dữ liệu theo cột được chọn
    const exportData = data.map((row) => {
      const obj = {};
      columns.forEach(({ key, label }) => {
        if (visibleColumns[key]) {
          obj[label] = row[key] || "";
        }
      });
      return obj;
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "KHSX");

    XLSX.writeFile(workbook, `KHSX_${selectedDate}_${selectedVer}.xlsx`);
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleRowClick = (event, row) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setSelectedRow(row);
    setMenuPosition({
      top: rect.top + window.scrollY,
      left: rect.left + window.scrollX,
    });
  };

  const handleSelectAll = () => {
    const newValue = !selectAll;
    setSelectAll(newValue);
    setVisibleColumns(
      columns.reduce((acc, col) => ({ ...acc, [col.key]: newValue }), {})
    );
  };

  const filteredData = data.filter((row) =>
    Object.entries(filters).every(([key, value]) =>
      row[key]?.toString().toLowerCase().includes(value.toLowerCase())
    )
  );
  useEffect(() => {
    if (selectedDate) {
      const fetchVer = async () => {
        const response = await fetch(
          `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.filekhsx.version?date=${selectedDate}`,
          {
            method: "GET",
            headers: {
              Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
              "Content-Type": "application/json",
            },
          }
        );
        const result = await response.json();

        const versions = result.message || [];

        const versionsSorted = [...versions].sort(
          (a, b) => parseFloat(a.version) - parseFloat(b.version)
        );
        const maxVer = versionsSorted[versionsSorted.length - 1];

        setListVer(versions);
        setSelectedVer(maxVer?.name || "");
      };
      fetchVer();
    }
  }, [selectedDate]);

  const fetchData = async () => {
    if (!selectedVer) return;
    setFileName(selectedVer);
    try {
      const response = await fetch(
        `https://apps.htmp.vn:444/api/resource/File KHSX/${selectedVer}`,
        {
          method: "GET",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        }
      );
      const result = await response.json();
      setData(result.data?.ke_hoach_chay_may || []);
      setLink(result.data?.link || "");
    } catch (error) {
      console.error("Lỗi khi gọi API:", error);
    }
  };

  useEffect(() => {
    if (!selectedDate) return;

    fetchData();
  }, [selectedDate, selectedVer]);

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value);
  };

  const handleToggle = (key) => {
    setVisibleColumns((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleDownload = async () => {
    if (!link) {
      alert("Không tìm thấy file để tải!");
      return;
    }

    try {
      const response = await fetch(
        `https://apps.htmp.vn:445/api/download?path=${encodeURIComponent(link)}`
      );

      if (!response.ok) throw new Error("Lỗi khi tải file!");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = link.split("/").pop(); // Lấy tên file từ đường dẫn
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Lỗi tải file:", error);
      alert("Tải file thất bại!");
    }
  };

  const refreshData = async () => {
    if (!selectedDate) return;
    const fetchVer = async () => {
      const response = await fetch(
        `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.filekhsx.version?date=${selectedDate}`,
        {
          method: "GET",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        }
      );
      const result = await response.json();
      const versions = result.message || [];

      const versionsSorted = [...versions].sort(
        (a, b) => parseFloat(a.version) - parseFloat(b.version)
      );
      const maxVer = versionsSorted[versionsSorted.length - 1];

      setListVer(versions);
      setSelectedVer(maxVer?.version || "");

      return maxVer?.version || "";
    };

    const latestVer = await fetchVer();

    if (!latestVer) return;

    const parts = selectedDate.split("-");
    const formattedDate = `${parts[2]}${parts[1]}${parts[0].slice(2)}`;
    const name = `${formattedDate}_${latestVer}`;
    setFileName(name);

    try {
      const response = await fetch(
        `https://apps.htmp.vn:444/api/resource/File KHSX/${name}`,
        {
          method: "GET",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        }
      );
      const result = await response.json();
      setData(result.data?.ke_hoach_chay_may || []);
      setLink(result.data?.link);
    } catch (error) {
      console.error("Lỗi khi fetch lại dữ liệu:", error);
    }
  };

  return (
    <div className="bg-gray-100 min-h-screen">
      <div className="flex flex-row h-16 p-2 items-center justify-between  bg-yellow-200 w-full">
        <Link to="/">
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

        <div className="flex items-center gap-1">
          <div>Ngày:</div>
          <input
            type="date"
            value={selectedDate}
            onChange={handleDateChange}
            className="p-2 border rounded shadow-sm"
          />
        </div>
        <div className="flex items-center gap-1">
          <div>Version:</div>
          <select
            value={selectedVer}
            onChange={(e) => setSelectedVer(e.target.value)}
            className="p-2 border rounded shadow-sm"
            disabled={!selectedDate}
          >
            {listVer.map((i) => (
              <option key={i.name} value={i.name}>
                {i.version}
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={() => setShowColumnSelector(!showColumnSelector)}
          className="p-2 bg-white text-black rounded shadow hover:bg-gray-300"
        >
          <FontAwesomeIcon className="h-6" icon={faList} />
        </button>

        <button
          onClick={handleExportExcel}
          className="p-2 rounded bg-white text-black hover:bg-green-600"
        >
          Export Excel
        </button>

        <Link
          to="/lich-su-revise"
          className="p-2 rounded font-bold bg-white text-black hover:bg-gray-300"
        >
          Lịch sử Revise
        </Link>

        <Link
          to="/calling-system"
          className="p-2 rounded font-bold bg-white text-black hover:bg-gray-300"
        >
          Calling system
        </Link>

        <div className="flex gap-2">
          <button
            onClick={() => setShowUpload(!showUpload)}
            className="p-2 rounded bg-white text-black hover:bg-blue-700"
          >
            <FontAwesomeIcon className="h-6" icon={faUpload} />
          </button>
          <button
            onClick={handleDownload}
            className="p-2 rounded bg-white text-black hover:bg-blue-700"
          >
            <FontAwesomeIcon className="h-6" icon={faDownload} />
          </button>
        </div>
        <button
          onClick={() => setShowAddKHSX(true)}
          className="rounded p-2 text-white bg-red-500 hover:bg-red-600"
        >
          Thêm KHSX
        </button>
      </div>
      {showUpload && (
        <UploadKHSX
          onClose={() => setShowUpload(false)}
          data={data}
          date={selectedDate}
          onSuccess={refreshData}
        />
      )}
      {showAddKHSX && (
        <AddKHSX
          fileName={fileName}
          onClose={() => setShowAddKHSX(false)}
          onSuccess={fetchData}
        />
      )}

      {showColumnSelector && (
        <div className="mb-2 p-2 border rounded bg-white shadow">
          <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-2">
            <label>
              <input
                type="checkbox"
                checked={selectAll}
                onChange={handleSelectAll}
              />{" "}
              Chọn tất cả
            </label>
            {columns.map(({ key, label }) => (
              <label key={key} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={visibleColumns[key]}
                  onChange={() => handleToggle(key)}
                />
                {label}
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="overflow-auto">
        <table className="border-collapse border w-full text-sm shadow-md">
          <thead>
            <tr className="bg-blue-500 text-white text-left">
              {columns.map(
                ({ key, label }) =>
                  visibleColumns[key] && (
                    <th key={key} className="border p-3">
                      {label}
                    </th>
                  )
              )}
            </tr>

            <tr>
              {columns.map(
                ({ key }) =>
                  visibleColumns[key] && (
                    <th key={key} className="border p-2">
                      <input
                        type="text"
                        className="w-full p-1 border rounded"
                        placeholder=""
                        onChange={(e) =>
                          handleFilterChange(key, e.target.value)
                        }
                      />
                    </th>
                  )
              )}
            </tr>
          </thead>

          <tbody>
            {filteredData.map((row, index) => (
              <tr
                key={index}
                onClick={(e) => handleRowClick(e, row)}
                className={index % 2 === 0 ? "bg-gray-100" : "bg-white"}
              >
                {columns.map(
                  ({ key }) =>
                    visibleColumns[key] && (
                      <td key={key} className="border p-2">
                        {row[key] || "-"}
                      </td>
                    )
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {selectedRow && (
          <Menu
            isOpen={!!selectedRow}
            onClose={() => setSelectedRow(null)}
            onSuccess={fetchData}
            data={{
              loai_thung: selectedRow?.loai_thung,
              ma_nhua: selectedRow?.ma_nhua,
              may: selectedRow?.may,
              name: fileName,
              child_name: selectedRow?.name,
            }}
            position={menuPosition}
          />
        )}
      </div>
    </div>
  );
};

export default ViewKHSX;
