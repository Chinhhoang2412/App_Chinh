import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faExchangeAlt, faTrash } from "@fortawesome/free-solid-svg-icons";
import Transfer from "./Action/Transfer"; // Đảm bảo import Transfer đúng
import Huy from "./Action/Huy";
import Add from "./Action/Add";
import Popup from "./Popup";
import * as XLSX from "xlsx";
import { toast } from "react-toastify";

const Day = () => {
  const { dayId } = useParams();
  const [listHang, setListHang] = useState([]);
  const [filterVitri, setFilterVitri] = useState("");
  const [filterMa, setFilterMa] = useState("");
  const [filterTen, setFilterTen] = useState("");
  const [filteredHang, setFilteredHang] = useState([]);
  const [selectedHang, setSelectedHang] = useState(null);
  const [actionType, setActionType] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [total, setTotal] = useState(0);
  const [errors, setErrors] = useState([]); // Danh sách lỗi
  const [showErrorPopup, setShowErrorPopup] = useState(false);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const data = await file.arrayBuffer(); 
      const workbook = XLSX.read(data, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet); 

      const errors = [];
      for (const row of rows) {
        const { ma_vat_tu, sl_chuyen, nguon, dich, ghi_chu } = row;

        if (!ma_vat_tu || !sl_chuyen || !nguon || !dich) {
          errors.push({ ...row, message: "Thiếu dữ liệu cần thiết" });
          continue;
        }

        const response = await fetch(
          `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.getvattu.transfer_hang_hoa`,
          {
            method: "POST",
            headers: {
              Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              id_hang: ma_vat_tu,
              so_luong: Number(sl_chuyen),
              ma_nv: "",
              ghi_chu: ghi_chu,
              nguon: nguon,
              dich: dich,
            }),
          }
        );

        if (!response.ok) {
          errors.push({ ...row, message: "Gửi API thất bại" });
        }
      }

      setErrors(errors);
      if (errors.length > 0) {
        setShowErrorPopup(true);
        await fetchHang();
      } else {
        toast.success("Import thành công");
        await fetchHang();
      }
    } catch (error) {
      console.error("Xử lý file Excel thất bại", error);
    } finally {
      event.target.value = ""; // Reset giá trị của input
    }
  };

  const fetchHang = async () => {
    const apiUrl = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.getvattu.get_hanghoa_vitri?id_day=${dayId}`;
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        "Content-Type": "application/json",
      },
    });
    const result = await response.json();
    if (response.ok) {
      setListHang(result.message);
      setFilteredHang(result.message);
      conculateTotal(result.message);
    }
  };

  const conculateTotal = (data) => {
    const total = data.reduce((sum, hang) => sum + (hang.so_luong || 0), 0);
    setTotal(total);
  };

  const handleFilterChange = (key, value) => {
    if (key === "vitri") {
      setFilterVitri(value);
    } else if (key === "ma") {
      setFilterMa(value);
    } else if (key === "ten") {
      setFilterTen(value);
    }

    const filtered = listHang.filter((hang) => {
      const matchVitri =
        filterVitri === "" || hang.id_vitri.includes(filterVitri);
      const matchMa = filterMa === "" || hang.ma.includes(filterMa);
      const matchTen =
        filterTen === "" ||
        hang.ten.toLowerCase().includes(filterTen.toLowerCase());
      return matchVitri && matchMa && matchTen;
    });

    setFilteredHang(filtered);
  };

  useEffect(() => {
    handleFilterChange();
  }, [filterVitri, filterTen, filterMa, listHang]);

  const handleOpenTransfer = (hang) => {
    setSelectedHang(hang);
    setActionType("transfer");
  };

  const handleOpenHuy = (hang) => {
    setSelectedHang(hang);
    setActionType("huy");
  };

  const handleCloseAction = () => {
    setSelectedHang(null);
    setActionType("");
  };

  const handleTransferSuccess = () => {
    fetchHang();
  };

  const handleHuy = () => {
    fetchHang();
  };

  const handleAdd = () => {
    fetchHang();
  };

  useEffect(() => {
    if (dayId) {
      fetchHang();
    }
  }, [dayId]);

  const handleExportExcel = () => {
    if (filteredHang.length === 0) {
      toast.error("Không có dữ liệu để xuất!");
      return;
    }
  
    const ws = XLSX.utils.json_to_sheet(
      filteredHang.map(({ id_vitri, ma, ten, so_luong }, index) => ({
        STT: index + 1,
        "Vị trí": id_vitri,
        "Mã vật tư": ma,
        "Tên vật tư": ten,
        "Số lượng": so_luong,
      }))
    );
  
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "DanhSachHang");
    XLSX.writeFile(wb, `DanhSachHang_${dayId}.xlsx`);
  };

  return (
    <div>
      <div className="flex justify-between items-center m-2">
        <label className="bg-blue-500 font-bold p-2 rounded-md text-white cursor-pointer">
          <input
            type="file"
            accept=".xlsx, .xls"
            onChange={handleFileUpload}
            className="hidden"
          />
          Import Excel
        </label>
        <h2 className="text-center text-2xl font-bold">
          Danh sách vật tư trong <span className="text-blue-600">{dayId} </span>
        </h2>
        <div className="flex gap-2">
          <button
            onClick={handleExportExcel}
            className="bg-green-500 p-2 rounded-md font-bold text-white"
          >
            Export Excel
          </button>
          <button
            onClick={() => setShowAdd(true)}
            className="bg-blue-500 p-2 rounded-md font-bold text-white"
          >
            Thêm mới
          </button>
        </div>
      </div>

      <div className="flex flex-wrap justify-start items-center mb-4 bg-gray-100 p-2 rounded-md shadow-sm gap-4">
        <div>
          <label className="mr-2 font-medium">Lọc vị trí:</label>
          <input
            type="text"
            value={filterVitri}
            onChange={(e) => handleFilterChange("vitri", e.target.value)}
            placeholder="Nhập vị trí..."
            className="w-40 p-2 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="mr-2 font-medium">Lọc mã:</label>
          <input
            type="text"
            value={filterMa}
            onChange={(e) => handleFilterChange("ma", e.target.value)}
            placeholder="Nhập mã..."
            className="w-40 p-2 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="mr-2 font-medium">Lọc tên:</label>
          <input
            type="text"
            value={filterTen}
            onChange={(e) => handleFilterChange("ten", e.target.value)}
            placeholder="Nhập tên..."
            className="w-40 p-2 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-300 text-left">
          <thead className="bg-green-400">
            <tr>
              <th className="border px-4 py-2 text-center">STT</th>
              <th className="border px-4 py-2">Vị Trí</th>
              <th className="border px-4 py-2">Mã</th>
              <th className="border px-4 py-2">Tên</th>
              <th className="border px-4 py-2 text-center">
                Số Lượng ({total})
              </th>
              <th colSpan={2} className="border px-4 py-2 text-center">
                Hành động
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredHang.length > 0 ? (
              filteredHang.map((hang, index) => (
                <tr
                  key={index}
                  className={index % 2 === 0 ? "bg-white" : "bg-green-100"}
                >
                  <td className="border px-4 py-2 text-center">{index + 1}</td>
                  <td className="border px-4 py-2">{hang.id_vitri}</td>
                  <td className="border px-4 py-2">{hang.ma}</td>
                  <td className="border px-4 py-2">{hang.ten}</td>
                  <td className="border px-4 py-2 text-center">
                    {hang.so_luong}
                  </td>
                  <td className="border py-2 text-center">
                    <button
                      className="bg-blue-500 px-3 text-white rounded-md py-1"
                      onClick={() => handleOpenTransfer(hang)}
                    >
                      <FontAwesomeIcon
                        title="Điều chuyển"
                        icon={faExchangeAlt}
                      />
                    </button>
                  </td>
                  <td className="border py-2 text-center">
                    <button
                      className="bg-red-500 px-3 text-white rounded-md py-1"
                      onClick={() => handleOpenHuy(hang)}
                    >
                      <FontAwesomeIcon title="Huỷ" icon={faTrash} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="text-center py-4">
                  Không có dữ liệu
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <Add onClose={() => setShowAdd(false)} onSuccess={handleAdd} />
      )}
      {actionType === "transfer" && selectedHang && (
        <Transfer
          hangHoa={selectedHang}
          onClose={handleCloseAction}
          onTransferSuccess={handleTransferSuccess}
        />
      )}
      {actionType === "huy" && selectedHang && (
        <Huy
          selectedHang={selectedHang}
          onClose={handleCloseAction}
          onSuccess={handleHuy}
        />
      )}
      {showErrorPopup && (
        <Popup
          title="Danh sách lỗi"
          onClose={() => setShowErrorPopup(false)}
          errors={errors}
        />
      )}
    </div>
  );
};

export default Day;
