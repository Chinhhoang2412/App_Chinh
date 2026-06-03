import React, { useEffect, useState } from "react";
import { Card, Button, Modal, Input, message, Spin, Upload, Image } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import axios from "axios";

const End = () => {
  const [data, setData] = useState([]);
  const [selected, setSelected] = useState(null);
  const [openDetail, setOpenDetail] = useState(false);
  const [detail, setDetail] = useState([]);
  const [loading, setLoading] = useState(false);

  const [open, setOpen] = useState(false);
  const [chiPhiList, setChiPhiList] = useState([{ ten: "", gia: "" }]);
  const [ctmCuoi, setCtmCuoi] = useState("");
  const [currentRow, setCurrentRow] = useState(null);
  const [filterBienSo, setFilterBienSo] = useState("");
  const [filterTX, setFilterTX] = useState("");
  const [filterNgay, setFilterNgay] = useState(
    new Date().toISOString().slice(0, 10)
  );

  const [fileList, setFileList] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const API_URL = "https://apps.htmp.vn:444";
  const BASE_URL = `${API_URL}/api/resource`;
  const METHOD_URL = `${API_URL}/api/method`;
  const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

  // detect mobile
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const uploadImage = async (file) => {
    const formData = new FormData();

    formData.append("file", file);
    formData.append("is_private", "0");
    formData.append("doctype", "Chuyen xe");
    formData.append("docname", currentRow.name);
    formData.append("fieldname", "anh_ctm_cuoi");
    formData.append("attached_to_doctype", "Chuyen xe");
    formData.append("attached_to_name", currentRow.name);

    const res = await axios.post(`${METHOD_URL}/upload_file`, formData, {
      headers: {
        Authorization: TOKEN,
      },
    });

    return res.data.message.file_url;
  };

  // ================= FETCH =================
  const fetchData = async () => {
    setLoading(true);
    try {
      let filters = [["status", "=", "Đang chạy"]];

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
    } catch {
      message.error("Lỗi load dữ liệu");
    }
    setLoading(false);
  };

  useEffect(() => {
    const t = setTimeout(fetchData, 300);
    return () => clearTimeout(t);
  }, [filterBienSo, filterTX, filterNgay]);

  // ================= SELECT =================
  const handleSelect = async (row) => {
    setSelected(row);
    if (isMobile) setOpenDetail(true);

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
    } catch {
      message.error("Lỗi load yêu cầu");
    }
  };

  // ================= END =================
  const openModal = (row) => {
    setCurrentRow(row);
    setChiPhiList([{ ten: "", gia: "" }]);
    setCtmCuoi("");
    setImageFile(null);
    setPreviewUrl("");
    setFileList([]);
    setOpen(true);
  };

  const handleEnd = async () => {
    if (!ctmCuoi.trim()) {
      message.warning("Nhập Công tơ mét cuối");
      return;
    }

    if (!imageFile) {
      message.warning("Vui lòng thêm ảnh CTM cuối");
      return;
    }

    try {
      const fileUrl = await uploadImage(imageFile);

      await axios.post(
        `${METHOD_URL}/ql_cong_viec_htmp.api.dieuxe.end_chuyen_xe`,
        {
          name: currentRow.name,
          ctm_cuoi: ctmCuoi,
          anh_ctm_cuoi: fileUrl,
          chi_phi: chiPhiList
            .filter((i) => i.ten && i.gia)
            .map((i) => ({
              ten: i.ten,
              gia: Number(i.gia),
            })),
          bien_so: currentRow.bien_so,
          ma_tx: currentRow.ma_tx,
        },
        {
          headers: { Authorization: TOKEN },
        }
      );

      message.success("Kết thúc chuyến thành công");

      setOpen(false);
      fetchData();
      setSelected(null);
      setDetail([]);
      setImageFile(null);
      setPreviewUrl("");
      setFileList([]);
    } catch (err) {
      console.log(err);
      message.error("Lỗi cập nhật");
    }
  };

  const formatDateTimeVN = (value) => {
  if (!value) return "";
  return new Date(value).toLocaleString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour12: false,
  });
};

  return (
    <div className="p-2">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        <input
          type="date"
          value={filterNgay}
          onChange={(e) => setFilterNgay(e.target.value)}
          className="border px-3 py-2 rounded"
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
      <div className="flex flex-col md:flex-row gap-4">
        {/* LIST */}
        <div className="w-full md:w-2/5">
          <h2 className="text-lg font-bold mb-2">🚚 Chuyến đang chạy</h2>

          {loading ? (
            <Spin />
          ) : (
            data.map((item) => (
              <Card
                key={item.name}
                className={`mb-3 cursor-pointer transition active:scale-95 ${
                  selected?.name === item.name ? "border-red-500 border-2" : ""
                }`}
                onClick={() => handleSelect(item)}
              >
                <div className="font-semibold">{item.ten}</div>
                <div>🚗 {item.bien_so}</div>
                <div>👨‍✈️ {item.ho_ten_tx}</div>
                <div>Bắt đầu: {formatDateTimeVN(item.tg_bd)}</div>
                <div>Kết thúc (dự kiến): {formatDateTimeVN(item.tg_kt)}</div>
                <Button
                  danger
                  className="mt-2 w-full"
                  onClick={(e) => {
                    e.stopPropagation();
                    openModal(item);
                  }}
                >
                  Hoàn thành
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
            </Card>
          ))}
        </div>
      </div>

      {/* MODAL DETAIL MOBILE */}
      {isMobile && (
        <Modal
          title="📋 Chi tiết yêu cầu"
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
          maskClosable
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

      {/* MODAL END */}
      <Modal
        title="Kết thúc chuyến"
        open={open}
        onCancel={() => setOpen(false)}
        onOk={handleEnd}
        maskClosable
      >
        <Input
          placeholder="Nhập Công tơ mét cuối..."
          value={ctmCuoi}
          onChange={(e) => setCtmCuoi(e.target.value)}
          className="mb-2"
        />
        <div
          tabIndex={0}
          className="mb-3"
          onPaste={(e) => {
            const items = e.clipboardData?.items || [];
            const imageItem = Array.from(items).find((i) =>
              i.type.startsWith("image/")
            );

            if (!imageItem) return;

            const file = imageItem.getAsFile();
            if (!file) return;

            const newFile = new File([file], `ctm-cuoi-${Date.now()}.png`, {
              type: file.type,
            });

            const localUrl = URL.createObjectURL(newFile);

            setImageFile(newFile);
            setPreviewUrl(localUrl);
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
            alt="Ảnh CTM cuối"
            style={{ maxHeight: 220, objectFit: "contain" }}
          />
        )}

        <div className="mb-2">
          <div className="font-semibold mb-1">Chi phí</div>

          {chiPhiList.map((cp, index) => (
            <div key={index} className="flex gap-2 mb-2">
              <Input
                placeholder="Tên chi phí"
                value={cp.ten}
                onChange={(e) => {
                  const newList = [...chiPhiList];
                  newList[index].ten = e.target.value;
                  setChiPhiList(newList);
                }}
              />

              <Input
                placeholder="Giá"
                type="number"
                value={cp.gia}
                onChange={(e) => {
                  const newList = [...chiPhiList];
                  newList[index].gia = e.target.value;
                  setChiPhiList(newList);
                }}
              />

              <Button
                danger
                onClick={() => {
                  const newList = chiPhiList.filter((_, i) => i !== index);
                  setChiPhiList(
                    newList.length ? newList : [{ ten: "", gia: "" }]
                  );
                }}
              >
                X
              </Button>
            </div>
          ))}

          <Button
            type="dashed"
            block
            onClick={() => setChiPhiList([...chiPhiList, { ten: "", gia: "" }])}
          >
            + Thêm chi phí
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default End;
