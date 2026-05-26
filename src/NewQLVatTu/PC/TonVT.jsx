import React, { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import { Table, Button, Space } from "antd";
import { searchMaHH, searchVTKho } from "../../Utils/Search";
import AddStockModal from "./Modal/AddStockModal";
import TransferStockModal from "./Modal/TransferStockModal";
import ChangeCodeModal from "./Modal/ChangeCodeModal";
import * as XLSX from "xlsx";

const TonVT = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [maVT, setMaVT] = useState("");
  const [tenVT, setTenVT] = useState("");
  const [viTri, setViTri] = useState("");
  const [chuyen, setChuyen] = useState("");
  const [suggestMa, setSuggestMa] = useState([]);
  const [showSuggestMa, setShowSuggestMa] = useState(false);
  const [suggestVTKho, setSuggestVTKho] = useState([]);
  const [showSuggestVTKho, setShowSuggestVTKho] = useState(false);
  const [openAddModal, setOpenAddModal] = useState(false);
  const [openTransferModal, setOpenTransferModal] = useState(false);
  const [openChangeCodeModal, setOpenChangeCodeModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [importing, setImporting] = useState(false);
  const importFileRef = useRef(null);

  const fetchTonKho = async () => {
    // if (!maVT.trim() && !tenVT.trim() && !viTri.trim() && !chuyen.trim()) {
    //   toast.warning("Nhập ít nhất 1 điều kiện tìm kiếm");
    //   return;
    // }
    setLoading(true);

    try {
      const filters = [];

      if (maVT.trim()) {
        filters.push(["ma_vt", "like", `%${maVT.trim()}%`]);
      }

      if (tenVT.trim()) {
        filters.push(["ten_vt", "like", `%${tenVT.trim()}%`]);
      }

      if (chuyen.trim()) {
        filters.push(["chuyen", "like", `%${chuyen.trim()}%`]);
      }

      if (viTri.trim()) {
        filters.push(["vi_tri", "like", `%${viTri.trim()}%`]);
      }

      const response = await fetch(
        "https://apps.htmp.vn:444/api/method/frappe.client.get_list",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
          body: JSON.stringify({
            doctype: "Ton kho theo vi tri",
            fields: ["name", "ma_vt", "ten_vt", "vi_tri", "so_luong_ton"],
            filters,
            limit_page_length: 100,
            order_by: "vi_tri asc, ma_vt asc",
          }),
        }
      );

      const result = await response.json();

      if (response.ok) {
        setData(result.message || []);
      } else {
        toast.error("Không tải được dữ liệu tồn kho");
      }
    } catch (error) {
      toast.error("Có lỗi xảy ra khi tải dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  const handleImportTransfer = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) return;

    setImporting(true);

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];

      const rows = XLSX.utils.sheet_to_json(worksheet, {
        defval: "",
      });

      if (!rows.length) {
        toast.warning("File import không có dữ liệu");
        return;
      }

      const importRows = rows.map((row) => ({
        ma_vt: row.MA_VT || row.ma_vt || row["Mã vật tư"] || "",
        so_luong_chuyen:
          row.SO_LUONG_CHUYEN ||
          row.so_luong_chuyen ||
          row["Số lượng chuyển"] ||
          0,
        from_vt: row.FROM_VT || row.from_vt || row["Vị trí nguồn"] || "",
        to_vt: row.TO_VT || row.to_vt || row["Vị trí đích"] || "SAN XUAT",
      }));

      const invalidRows = importRows
        .map((row, index) => ({ ...row, rowIndex: index + 2 }))
        .filter(
          (row) =>
            !row.ma_vt ||
            !row.from_vt ||
            !row.to_vt ||
            Number(row.so_luong_chuyen) <= 0
        );

      if (invalidRows.length > 0) {
        toast.error(`File có ${invalidRows.length} dòng thiếu dữ liệu`);
        return;
      }

      const response = await fetch(
        "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.khovt.stock_transfer_import",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
          body: JSON.stringify({
            rows: importRows,
          }),
        }
      );

      const result = await response.json();

      if (response.ok && result?.message?.success) {
        toast.success(
          `Import thành công ${result.message.success_count}/${result.message.total} dòng`
        );

        if (result.message.error_count > 0) {
          toast.warning(`Có ${result.message.error_count} dòng lỗi`);
          console.log("Import errors:", result.message.errors);
        }

        fetchTonKho();
      } else {
        toast.error(
          result?.message?.message ||
            result?._server_messages ||
            result?.exception ||
            "Import thất bại"
        );
      }
    } catch (error) {
      console.error(error);
      toast.error("Có lỗi xảy ra khi import");
    } finally {
      setImporting(false);
    }
  };

  useEffect(() => {
    fetchTonKho();
  }, []);

  const handleSearch = () => {
    fetchTonKho();
  };

  const handleReset = () => {
    setMaVT("");
    setTenVT("");
    setViTri("");
    setChuyen("");
    setTimeout(() => {
      fetchTonKho();
    }, 0);
  };

  const handleSearchMa = async (txt) => {
    if (!txt?.trim()) {
      setSuggestMa([]);
      setShowSuggestMa(false);
      return;
    }

    try {
      const result = await searchMaHH(txt.trim());
      setSuggestMa(result || []);
      setShowSuggestMa(true);
    } catch (error) {
      setSuggestMa([]);
      setShowSuggestMa(false);
    }
  };

  const handleSearchVTKho = async (txt) => {
    if (!txt?.trim()) {
      setSuggestVTKho([]);
      setShowSuggestVTKho(false);
      return;
    }

    try {
      const result = await searchVTKho(txt.trim());
      setSuggestVTKho(result || []);
      setShowSuggestVTKho(true);
    } catch (error) {
      setSuggestVTKho([]);
      setShowSuggestVTKho(false);
    }
  };

  const openTransferFromRow = (row) => {
    setSelectedRow(row);
    setOpenTransferModal(true);
  };

  const handleExportExcel = () => {
    if (!data || data.length === 0) {
      toast.warning("Không có dữ liệu để xuất");
      return;
    }

    const exportData = data.map((item, index) => ({
      STT: index + 1,
      "Mã vật tư": item.ma_vt,
      "Tên vật tư": item.ten_vt,
      "Vị trí": item.vi_tri,
      "Số lượng tồn": Number(item.so_luong_ton || 0),
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "TonKho");

    XLSX.writeFile(workbook, "ton_kho_theo_vi_tri.xlsx");
  };

  const columns = useMemo(
    () => [
      {
        title: "STT",
        key: "stt",
        width: 30,
        align: "center",
        render: (_, __, index) => index + 1,
      },
      {
        title: "Mã vật tư",
        dataIndex: "ma_vt",
        key: "ma_vt",
        align: "center",
      },
      {
        title: "Tên vật tư",
        dataIndex: "ten_vt",
        key: "ten_vt",
        align: "center",
      },
      {
        title: "Vị trí",
        dataIndex: "vi_tri",
        key: "vi_tri",
        align: "center",
      },
      {
        title: "Số lượng tồn",
        dataIndex: "so_luong_ton",
        key: "so_luong_ton",
        align: "center",
      },
      {
        title: "Thao tác",
        key: "action",
        width: 220,
        align: "center",
        render: (_, record) => (
          <Space>
            <Button
              className="!border-black !text-black"
              onClick={() => openTransferFromRow(record)}
            >
              Điều chuyển
            </Button>
          </Space>
        ),
      },
    ],
    []
  );

  return (
    <div className="min-h-screen bg-gray-100 p-2 text-sm">
      <input
        ref={importFileRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={handleImportTransfer}
      />
      <div className="border border-black bg-green-400 p-2 text-center font-bold text-black">
        TỒN KHO THEO VỊ TRÍ
      </div>

      <div className="mt-2 border  border-black bg-white p-3">
        <div className="flex justify-between gap-3 flex-wrap">
          <div className="relative">
            <label className="mb-1 block font-semibold">Mã vật tư</label>
            <input
              value={maVT}
              onChange={(e) => {
                const value = e.target.value;
                setMaVT(value);

                if (!value.trim()) {
                  setSuggestMa([]);
                  setShowSuggestMa(false);
                  return;
                }

                handleSearchMa(value);
              }}
              placeholder="Nhập mã vật tư"
              className="border rounded-md p-1 border-black"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
            />

            {showSuggestMa && suggestMa.length > 0 && (
              <div className="absolute z-50 max-h-60 w-full overflow-auto border border-black bg-white">
                {suggestMa.map((item, index) => (
                  <div
                    key={index}
                    className="cursor-pointer border-b border-black p-2 hover:bg-gray-100"
                    onMouseDown={() => {
                      setMaVT(item.ma);
                      setSuggestMa([]);
                      setShowSuggestMa(false);
                    }}
                  >
                    {item.ma} - {item.ten}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block font-semibold">Tên vật tư</label>
            <input
              value={tenVT}
              onChange={(e) => setTenVT(e.target.value)}
              placeholder="Nhập tên vật tư"
              className="border rounded-md p-1 border-black"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
            />
          </div>

          <div className="relative">
            <label className="mb-1 block font-semibold">Vị trí</label>
            <input
              value={viTri}
              onChange={(e) => {
                const value = e.target.value;
                setViTri(value);

                if (!value.trim()) {
                  setSuggestVTKho([]);
                  setShowSuggestVTKho(false);
                  return;
                }

                handleSearchVTKho(value);
              }}
              placeholder="Nhập vị trí"
              className="border rounded-md p-1 border-black"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
            />

            {showSuggestVTKho && suggestVTKho.length > 0 && (
              <div className="absolute z-50 max-h-60 w-full overflow-auto border border-black bg-white">
                {suggestVTKho.map((item, index) => (
                  <div
                    key={index}
                    className="cursor-pointer border-b border-black p-2 hover:bg-gray-100"
                    onMouseDown={() => {
                      setViTri(item.vi_tri);
                      setSuggestVTKho([]);
                      setShowSuggestVTKho(false);
                    }}
                  >
                    {item.vi_tri}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block font-semibold">Chuyến</label>
            <input
              value={chuyen}
              onChange={(e) => setChuyen(e.target.value)}
              placeholder="Nhập chuyến"
              className="border rounded-md p-1 border-black"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
            />
          </div>

          <div className="flex items-end gap-2">
            <Button
              type="primary"
              onClick={handleSearch}
              className="!border-black !bg-green-400 !text-black"
            >
              Tìm kiếm
            </Button>

            <Button onClick={handleReset} className="!border-black !text-black">
              Làm mới
            </Button>

            <Button
              onClick={() => setOpenAddModal(true)}
              className="!border-black !bg-green-400 !text-black"
            >
              Thêm mới
            </Button>

            <Button
              onClick={() => setOpenChangeCodeModal(true)}
              className="!border-black !bg-yellow-300 !text-black"
            >
              Chuyển mã
            </Button>
            <Button
              onClick={handleExportExcel}
              className="!border-black !bg-blue-300 !text-black"
            >
              Xuất Excel
            </Button>
            <Button
              loading={importing}
              onClick={() => importFileRef.current?.click()}
              className="!border-black !bg-orange-300 !text-black"
            >
              Import xuất SX
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-2 border border-black bg-white p-2">
        <Table
          rowKey={(record, index) =>
            `${record.name || ""}-${record.ma_vt}-${record.vi_tri}-${index}`
          }
          columns={columns}
          dataSource={data}
          loading={loading}
          pagination={false}
          bordered
          scroll={false}
        />
      </div>

      <AddStockModal
        open={openAddModal}
        onClose={() => setOpenAddModal(false)}
        onSuccess={fetchTonKho}
      />

      <ChangeCodeModal
        open={openChangeCodeModal}
        onClose={() => setOpenChangeCodeModal(false)}
        onSuccess={fetchTonKho}
      />

      <TransferStockModal
        open={openTransferModal}
        onClose={() => setOpenTransferModal(false)}
        onSuccess={fetchTonKho}
        selectedRow={selectedRow}
      />
    </div>
  );
};

export default TonVT;
