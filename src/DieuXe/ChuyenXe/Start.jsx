import React, { useEffect, useState } from "react";
import { Card, Button, Modal, Input, message, Spin, Upload, Image } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import axios from "axios";

const getTodayVN = () => {
  const now = new Date();
  const vn = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  return vn.toISOString().slice(0, 10);
};

const Start = () => {
  const [data, setData] = useState([]);
  const [selected, setSelected] = useState(null);
  const [openDetail, setOpenDetail] = useState(false);
  const [detail, setDetail] = useState([]);
  const [loading, setLoading] = useState(false);

  const [filterBienSo, setFilterBienSo] = useState("");
  const [filterTX, setFilterTX] = useState("");
  const [filterNgay, setFilterNgay] = useState(getTodayVN());

  const [open, setOpen] = useState(false);
  const [ctmDau, setCtmDau] = useState("");
  const [anhCtmDau, setAnhCtmDau] = useState("");
  const [fileList, setFileList] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [currentRow, setCurrentRow] = useState(null);

  const API_URL = "https://apps.htmp.vn:444";
  const BASE_URL = `${API_URL}/api/resource`;
  const METHOD_URL = `${API_URL}/api/method`;
  const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

  // ================= FETCH =================
  const fetchData = async () => {
    setLoading(true);
    try {
      let filters = [["status", "=", "Khởi tạo"]];
      if (filterBienSo) {
        filters.push(["bien_so", "like", `%${filterBienSo}%`]);
      }

      if (filterTX) {
        filters.push(["ho_ten_tx", "like", `%${filterTX}%`]);
      }

      if (filterNgay) {
        filters.push(["ngay", ">=", filterNgay], ["ngay", "<=", filterNgay]);
      }

      const res = await axios.get(
        `${BASE_URL}/Chuyen xe?fields=["name","ten","ctm_dau","ctm_cuoi","bien_so","loai_xe","ma_tx","ho_ten_tx","status","yeu_cau","tg_bd","tg_kt"]&filters=${JSON.stringify(
          filters
        )}`,
        {
          headers: { Authorization: TOKEN },
        }
      );

      setData(res.data.data);
    } catch (err) {
      message.error("Lỗi load dữ liệu");
    }
    setLoading(false);
  };

  const formatDateTimeVN = (value) => {
    if (!value) return "";
    return new Date(value).toLocaleString("vi-VN", {
      timeZone: "Asia/Ho_Chi_Minh",
      hour12: false,
    });
  };

  useEffect(() => {
    const t = setTimeout(fetchData, 300);
    return () => clearTimeout(t);
  }, [filterBienSo, filterTX, filterNgay]);

  // ================= SELECT =================
  const handleSelect = async (row) => {
    setSelected(row);
    setOpenDetail(true);
    try {
      const resCX = await axios.get(`${BASE_URL}/Chuyen xe/${row.name}`, {
        headers: { Authorization: TOKEN },
      });

      const yeuCauList = resCX.data.data.yeu_cau || [];

      if (!yeuCauList.length) {
        setDetail([]);
        return;
      }

      const res = await Promise.all(
        yeuCauList.map((i) =>
          axios.get(`${BASE_URL}/Dieu xe/${i.link}`, {
            headers: { Authorization: TOKEN },
          })
        )
      );

      setDetail(res.map((r) => r.data.data));
    } catch (err) {
      message.error("Lỗi load yêu cầu");
    }
  };

  const uploadImage = async (file) => {
    const formData = new FormData();

    formData.append("file", file);
    formData.append("is_private", "0");
    formData.append("doctype", "Chuyen xe");
    formData.append("docname", currentRow.name);
    formData.append("fieldname", "anh_ctm_dau");

    const res = await axios.post(`${METHOD_URL}/upload_file`, formData, {
      headers: {
        Authorization: TOKEN,
      },
    });

    return res.data.message.file_url;
  };

  // ================= START =================
  const openModal = (row) => {
    setCurrentRow(row);
    setCtmDau("");
    setOpen(true);
    setAnhCtmDau("");
    setFileList([]);
    setPreviewUrl("");
    setImageFile(null);
  };

  const handleStart = async () => {
    if (!ctmDau.trim()) {
      message.warning("Nhập CTM đầu");
      return;
    }

    if (!imageFile) {
      message.warning("Vui lòng thêm ảnh CTM đầu");
      return;
    }

    try {
      const fileUrl = await uploadImage(imageFile);
      await axios.put(
        `${BASE_URL}/Chuyen xe/${currentRow.name}`,
        {
          ctm_dau: ctmDau,
          anh_ctm_dau: fileUrl,
          status: "Đang chạy",
        },
        {
          headers: { Authorization: TOKEN },
        }
      );

      message.success("Bắt đầu chuyến thành công");

      setOpen(false);
      fetchData();
      setSelected(null);
      setDetail([]);
      setImageFile(null);
      setPreviewUrl("");
      setFileList([]);
      setAnhCtmDau("");
    } catch {
      console.log(err);
      message.error("Lỗi cập nhật");
    }
  };

  return (
    <div>
      {/* FILTER */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-3">
        <input
          type="date"
          value={filterNgay}
          onChange={(e) => setFilterNgay(e.target.value)}
          className=" border px-3 py-2 rounded"
        />

        <Input
          placeholder="Lọc biển số..."
          value={filterBienSo}
          onChange={(e) => setFilterBienSo(e.target.value)}
        />

        <Input
          placeholder="Lọc tài xế..."
          value={filterTX}
          onChange={(e) => setFilterTX(e.target.value)}
        />
      </div>

      {/* MAIN */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* LIST */}
        <div className="w-full md:w-2/5">
          <h2 className="text-lg font-bold mb-2">🚚 Danh sách chuyến</h2>

          {loading ? (
            <Spin />
          ) : (
            data.map((item) => (
              <Card
                key={item.name}
                className={`mb-3 cursor-pointer transition active:scale-95 ${
                  selected?.name === item.name ? "border-blue-500 border-2" : ""
                }`}
                onClick={() => handleSelect(item)}
              >
                <div className="font-semibold">{item.ten}</div>
                <div>🚗 {item.bien_so}</div>
                <div>👨‍✈️ {item.ho_ten_tx}</div>
                <div>Bắt đầu: {formatDateTimeVN(item.tg_bd)}</div>
                <div>Kết thúc (dự kiến): {formatDateTimeVN(item.tg_kt)}</div>
                <Button
                  type="primary"
                  className="mt-2 w-full"
                  onClick={(e) => {
                    e.stopPropagation();
                    openModal(item);
                  }}
                >
                  Bắt đầu
                </Button>
              </Card>
            ))
          )}
        </div>

        {/* DETAIL PC */}
        <div className="hidden md:block md:w-3/5">
          <h2 className="text-lg font-bold mb-2">📋 Chi tiết yêu cầu</h2>

          {detail.length === 0 && (
            <div className="text-gray-400">Chọn chuyến để xem</div>
          )}

          {detail.map((d) => (
            <Card key={d.name} className="mb-2">
              <div className="text-sm">
                👤 {d.ho_ten} ({d.ma_nv})
              </div>

              {d.member?.length > 0 && (
                <div className="mt-1 text-sm">
                  👥 Người tham gia:
                  <div className="ml-3">
                    {d.member.map((m, idx) => (
                      <div key={idx}>
                        - {m.ho_ten} ({m.ma_nv})
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>Lộ trình: {d.lo_trinh}</div>
              <div>Mục đích: {d.muc_dich}</div>

              <div>
                TG yêu cầu:{" "}
                {d.tg_yeu_cau ? new Date(d.tg_yeu_cau).toLocaleString() : ""}
              </div>

              <div>
                TG về dự kiến:{" "}
                {d.tg_ve_dk ? new Date(d.tg_ve_dk).toLocaleString() : ""}
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* MODAL DETAIL (mobile only) */}
      {window.innerWidth < 768 && (
        <Modal
          title="📋 Danh sách yêu cầu"
          open={openDetail}
          onCancel={() => {
            setSelected(null);
            setDetail([]);
            setOpenDetail(false);
          }}
          footer={null}
          width="100%"
          style={{ top: 0 }}
          bodyStyle={{ maxHeight: "80vh", overflow: "auto" }}
          className="md:hidden"
          maskClosable={true} // ✅ bấm ngoài để đóng
          maskStyle={{ backgroundColor: "transparent" }}
        >
          {detail.map((d) => (
            <Card key={d.name} className="mb-2">
              <div className="text-sm">
                👤 {d.ho_ten} ({d.ma_nv})
              </div>

              {d.member?.length > 0 && (
                <div className="mt-1 text-sm">
                  👥 Người tham gia:
                  <div className="ml-3">
                    {d.member.map((m, idx) => (
                      <div key={idx}>
                        - {m.ho_ten} ({m.ma_nv})
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>Lộ trình: {d.lo_trinh}</div>
              <div>Mục đích: {d.muc_dich}</div>
            </Card>
          ))}
        </Modal>
      )}

      {/* MODAL START */}
      <Modal
        title="Nhập Công tơ mét đầu"
        open={open}
        onCancel={() => setOpen(false)}
        onOk={handleStart}
      >
        <Input
          placeholder="Nhập CTM đầu..."
          value={ctmDau}
          onChange={(e) => setCtmDau(e.target.value)}
          className="mb-3"
        />

        <div
          tabIndex={0}
          onPaste={(e) => {
            const items = e.clipboardData?.items || [];
            const imageItem = Array.from(items).find((i) =>
              i.type.startsWith("image/")
            );

            if (!imageItem) return;

            const file = imageItem.getAsFile();
            if (!file) return;

            const newFile = new File([file], `ctm-dau-${Date.now()}.png`, {
              type: file.type,
            });

            const localUrl = URL.createObjectURL(newFile);

            setImageFile(newFile);
            setPreviewUrl(localUrl);
            setAnhCtmDau("");

            setFileList([
              {
                uid: Date.now(),
                name: newFile.name,
                status: "done",
                url: localUrl,
              },
            ]);
          }}
        >
          <Upload
            accept="image/*"
            listType="picture-card"
            fileList={fileList}
            maxCount={1}
            beforeUpload={(file) => {
              const localUrl = URL.createObjectURL(file);

              setImageFile(file);
              setPreviewUrl(localUrl);
              setAnhCtmDau("");

              setFileList([
                {
                  uid: file.uid,
                  name: file.name,
                  status: "done",
                  url: localUrl,
                },
              ]);

              return false;
            }}
            onRemove={() => {
              setImageFile(null);
              setPreviewUrl("");
              setAnhCtmDau("");
              setFileList([]);
            }}
          >
            {fileList.length < 1 && (
              <div>
                <UploadOutlined />
                <div style={{ marginTop: 8 }}>Chọn / Ctrl+V</div>
              </div>
            )}
          </Upload>
        </div>

        {previewUrl && (
          <Image
            src={previewUrl}
            alt="Ảnh CTM đầu"
            style={{ maxHeight: 220, objectFit: "contain" }}
          />
        )}

        {anhCtmDau && (
          <Image
            src={anhCtmDau}
            alt="Ảnh CTM đầu"
            style={{ maxHeight: 220, objectFit: "contain" }}
          />
        )}
      </Modal>
    </div>
  );
};

export default Start;
