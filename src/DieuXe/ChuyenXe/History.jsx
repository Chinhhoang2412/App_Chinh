import React, { useEffect, useState } from "react";
import { Table, Image } from "antd";
import axios from "axios";
import ChiPhi from "../Crud/ChiPhi";
import dayjs from "dayjs";

const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";
const BASE_URL = "https://apps.htmp.vn:444/api/resource/Chuyen xe";
const getImageUrl = (url) => {
  if (!url) return "";

  if (url.startsWith("http")) {
    return url;
  }

  return `https://apps.htmp.vn:444${url}`;
};

const History = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const [fromDate, setFromDate] = useState(dayjs().format("YYYY-MM-DD"));

  const [toDate, setToDate] = useState(dayjs().format("YYYY-MM-DD"));

  const [search, setSearch] = useState({
    ten: "",
    bien_so: "",
    ma_tx: "",
  });

  const [chiPhiOpen, setChiPhiOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState(null);

  const handleOpenChiPhi = (trip) => {
    setSelectedTrip(trip);
    setChiPhiOpen(true);
  };

  const handleCloseChiPhi = () => {
    setSelectedTrip(null);
    setChiPhiOpen(false);
  };

  const fetchData = async () => {
    try {
      setLoading(true);

      const filters = [["status", "=", "Hoàn thành"]];

      if (fromDate && toDate) {
        filters.push(["ngay", ">=", fromDate], ["ngay", "<=", toDate]);
      }

      if (search.ten) {
        filters.push(["ten", "like", `%${search.ten}%`]);
      }
      if (search.bien_so) {
        filters.push(["bien_so", "like", `%${search.bien_so}%`]);
      }
      if (search.ma_tx) {
        filters.push(["ma_tx", "like", `%${search.ma_tx}%`]);
      }

      const res = await axios.get(BASE_URL, {
        headers: { Authorization: TOKEN },
        params: {
          fields: JSON.stringify([
            "name",
            "ngay",
            "ten",
            "ctm_dau",
            "ctm_cuoi",
            "anh_ctm_dau",
            "anh_ctm_cuoi",
            "chi_phi",
            "bien_so",
            "loai_xe",
            "ma_tx",
            "ho_ten_tx",
            "tg_bd",
            "tg_kt",
          ]),
          filters: JSON.stringify(filters),
          order_by: "ngay desc",
          limit_page_length: 1000, // lấy nhiều luôn vì bỏ pagination
        },
      });

      setData(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [fromDate, toDate, search]);

  const columns = [
    { title: "Ngày", dataIndex: "ngay" },
    { title: "Tên chuyến", dataIndex: "ten" },
    { title: "Biển số", dataIndex: "bien_so" },
    { title: "Loại xe", dataIndex: "loai_xe" },
    { title: "Mã TX", dataIndex: "ma_tx" },
    { title: "Tài xế", dataIndex: "ho_ten_tx" },
    { title: "Bắt đầu", dataIndex: "tg_bd" },
    { title: "Kết thúc (dự kiến)", dataIndex: "tg_kt" },
    { title: "CTM đầu", dataIndex: "ctm_dau" },
    {
      title: "Ảnh CTM đầu",
      dataIndex: "anh_ctm_dau",
      render: (value) =>
        value ? (
          <Image
            src={getImageUrl(value)}
            width={60}
            height={60}
            style={{ objectFit: "cover", borderRadius: 8 }}
          />
        ) : (
          "-"
        ),
    },

    { title: "CTM cuối", dataIndex: "ctm_cuoi" },
    {
      title: "Ảnh CTM cuối",
      dataIndex: "anh_ctm_cuoi",
      render: (value) =>
        value ? (
          <Image
            src={getImageUrl(value)}
            width={60}
            height={60}
            style={{ objectFit: "cover", borderRadius: 8 }}
          />
        ) : (
          "-"
        ),
    },
    {
      title: "Chi phí",
      dataIndex: "chi_phi",
      render: (_, record) => (
        <button
          onClick={() => handleOpenChiPhi(record)}
          className="rounded-lg bg-cyan-100 px-3 py-1 text-sm text-cyan-700 hover:bg-cyan-200"
        >
          Xem chi phí
        </button>
      ),
    },
  ];

  return (
    <div className="p-4 space-y-4">
      {/* HEADER */}
      <div className="text-xl font-semibold">Lịch sử chuyến xe</div>

      {/* FILTER */}
      <div className="flex flex-wrap gap-3">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-600">
              Từ ngày
            </label>

            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-600">
              Đến ngày
            </label>

            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
            />
          </div>
        </div>

        <input
          placeholder="Tìm tên chuyến"
          className="border rounded-xl p-1 mt-7"
          value={search.ten}
          onChange={(e) => setSearch({ ...search, ten: e.target.value })}
        />

        <input
          placeholder="Biển số"
          className="border rounded-xl p-1 mt-7"
          value={search.bien_so}
          onChange={(e) => setSearch({ ...search, bien_so: e.target.value })}
        />

        <input
          placeholder="Mã tài xế"
          className="border rounded-xl p-1 mt-7"
          value={search.ma_tx}
          onChange={(e) => setSearch({ ...search, ma_tx: e.target.value })}
        />
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl shadow p-2">
        <Table
          rowKey="name"
          columns={columns}
          dataSource={data}
          loading={loading}
          pagination={false} // ❌ bỏ pagination
          // scroll={{ y: 500 }} // 🔥 scroll đẹp
          size="small"
        />
      </div>
      <ChiPhi
        open={chiPhiOpen}
        trip={selectedTrip}
        onClose={handleCloseChiPhi}
      />
    </div>
  );
};

export default History;
