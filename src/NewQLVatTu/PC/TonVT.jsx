import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { Table, Button, Space } from "antd";
import { searchMaHH, searchVTKho } from "../../Utils/Search";
import AddStockModal from "./Modal/AddStockModal";
import TransferStockModal from "./Modal/TransferStockModal";
import ChangeCodeModal from "./Modal/ChangeCodeModal";

const TonVT = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const [maVT, setMaVT] = useState("");
  const [viTri, setViTri] = useState("");

  const [suggestMa, setSuggestMa] = useState([]);
  const [showSuggestMa, setShowSuggestMa] = useState(false);
  const [suggestVTKho, setSuggestVTKho] = useState([]);
  const [showSuggestVTKho, setShowSuggestVTKho] = useState(false);

  const [openAddModal, setOpenAddModal] = useState(false);
  const [openTransferModal, setOpenTransferModal] = useState(false);
  const [openChangeCodeModal, setOpenChangeCodeModal] = useState(false);

  const [selectedRow, setSelectedRow] = useState(null);

  const fetchTonKho = async () => {
    setLoading(true);

    try {
      const filters = [];

      if (maVT.trim()) {
        filters.push(["ma_vt", "like", `%${maVT.trim()}%`]);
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
            fields: ["name", "ma_vt", "vi_tri", "so_luong_ton"],
            filters,
            limit_page_length: 1000,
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

  useEffect(() => {
    fetchTonKho();
  }, []);

  const handleSearch = () => {
    fetchTonKho();
  };

  const handleReset = () => {
    setMaVT("");
    setViTri("");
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
      <div className="border border-black bg-green-400 p-2 text-center font-bold text-black">
        TỒN KHO THEO VỊ TRÍ
      </div>

      <div className="mt-2 border border-black bg-white p-3">
        <div className="flex justify-between gap-3 md:grid-cols-3">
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