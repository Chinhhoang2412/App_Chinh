import React, { useState } from "react";
import { toast } from "react-toastify";
import { Modal, Form, Input, InputNumber, Button } from "antd";
import { searchMaHH, searchVTKho } from "../../../Utils/Search";

const ChangeCodeModal = ({ open, onClose, onSuccess }) => {
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);

  const [suggestOldMa, setSuggestOldMa] = useState([]);
  const [showSuggestOldMa, setShowSuggestOldMa] = useState(false);

  const [suggestNewMa, setSuggestNewMa] = useState([]);
  const [showSuggestNewMa, setShowSuggestNewMa] = useState(false);

  const [suggestVT, setSuggestVT] = useState([]);
  const [showSuggestVT, setShowSuggestVT] = useState(false);

  const handleSuggestMa = async (txt, setSuggest, setShow) => {
    const keyword = txt?.trim() || "";

    if (keyword.length < 2) {
      setSuggest([]);
      setShow(false);
      return;
    }

    try {
      const result = await searchMaHH(keyword);
      setSuggest(result || []);
      setShow((result || []).length > 0);
    } catch (error) {
      setSuggest([]);
      setShow(false);
    }
  };

  const handleSuggestVT = async (txt) => {
    const keyword = txt?.trim() || "";

    if (keyword.length < 2) {
      setSuggestVT([]);
      setShowSuggestVT(false);
      return;
    }

    try {
      const result = await searchVTKho(keyword);
      setSuggestVT(result || []);
      setShowSuggestVT((result || []).length > 0);
    } catch (error) {
      setSuggestVT([]);
      setShowSuggestVT(false);
    }
  };

  const resetAndClose = () => {
    form.resetFields();
    setSuggestOldMa([]);
    setShowSuggestOldMa(false);
    setSuggestNewMa([]);
    setShowSuggestNewMa(false);
    setSuggestVT([]);
    setShowSuggestVT(false);
    onClose?.();
  };

  const handleSubmit = async (values) => {
    const vitri = values.vi_tri?.trim();
    const maOld = values.ma_old?.trim();
    const maNew = values.ma_new?.trim();
    const qty = Number(values.qty || 0);

    if (!vitri || !maOld || !maNew || !qty) {
      toast.error("Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.khovt.transfer_item",
        {
          method: "POST",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            location: vitri,
            old: maOld,
            new: maNew,
            qty,
          }),
        }
      );

      const text = await response.text();
      let result = {};

      try {
        result = text ? JSON.parse(text) : {};
      } catch {
        result = { raw: text };
      }

      if (response.ok) {
        toast.success("Chuyển mã thành công!");
        resetAndClose();
        onSuccess?.();
      } else {
        toast.error(
          result?.message ||
            result?._server_messages ||
            result?.exception ||
            "Có lỗi xảy ra khi chuyển mã!"
        );
      }
    } catch (error) {
      console.error("Transfer item error:", error);
      toast.error("Lỗi kết nối đến máy chủ!");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Chuyển mã vật tư"
      open={open}
      onCancel={resetAndClose}
      footer={null}
      destroyOnHidden
    >
      <Form
        className="grid grid-cols-2 gap-3"
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
      >
        <Form.Item
          label="Vị trí"
          required
          validateStatus={form.getFieldError("vi_tri").length ? "error" : ""}
          help={form.getFieldError("vi_tri")[0]}
        >
          <div className="relative">
            <Form.Item
              name="vi_tri"
              noStyle
              rules={[{ required: true, message: "Nhập vị trí" }]}
            >
              <Input
                className="!border-black"
                onChange={(e) => {
                  handleSuggestVT(e.target.value);
                }}
              />
            </Form.Item>

            {showSuggestVT && suggestVT.length > 0 && (
              <div className="absolute z-50 max-h-60 w-full overflow-auto border border-black bg-white">
                {suggestVT.map((item, index) => (
                  <div
                    key={`${item.vi_tri}-${index}`}
                    className="cursor-pointer border-b border-black p-2 hover:bg-gray-100"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      form.setFieldsValue({ vi_tri: item.vi_tri });
                      setSuggestVT([]);
                      setShowSuggestVT(false);
                    }}
                  >
                    {item.vi_tri}
                  </div>
                ))}
              </div>
            )}
          </div>
        </Form.Item>

        <Form.Item
          label="Số lượng"
          name="qty"
          rules={[{ required: true, message: "Nhập số lượng" }]}
        >
          <InputNumber min={1} className="!w-full !border-black" />
        </Form.Item>

        <Form.Item
          label="Mã cũ"
          required
          validateStatus={form.getFieldError("ma_old").length ? "error" : ""}
          help={form.getFieldError("ma_old")[0]}
        >
          <div className="relative">
            <Form.Item
              name="ma_old"
              noStyle
              rules={[{ required: true, message: "Nhập mã cũ" }]}
            >
              <Input
                className="!border-black"
                onChange={(e) => {
                  handleSuggestMa(
                    e.target.value,
                    setSuggestOldMa,
                    setShowSuggestOldMa
                  );
                }}
              />
            </Form.Item>

            {showSuggestOldMa && suggestOldMa.length > 0 && (
              <div className="absolute z-50 max-h-60 w-full overflow-auto border border-black bg-white">
                {suggestOldMa.map((item, index) => (
                  <div
                    key={`${item.ma}-${index}`}
                    className="cursor-pointer border-b border-black p-2 hover:bg-gray-100"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      form.setFieldsValue({ ma_old: item.ma });
                      setSuggestOldMa([]);
                      setShowSuggestOldMa(false);
                    }}
                  >
                    {item.ma} - {item.ten}
                  </div>
                ))}
              </div>
            )}
          </div>
        </Form.Item>

        <Form.Item
          label="Mã mới"
          required
          validateStatus={form.getFieldError("ma_new").length ? "error" : ""}
          help={form.getFieldError("ma_new")[0]}
        >
          <div className="relative">
            <Form.Item
              name="ma_new"
              noStyle
              rules={[{ required: true, message: "Nhập mã mới" }]}
            >
              <Input
                className="!border-black"
                onChange={(e) => {
                  handleSuggestMa(
                    e.target.value,
                    setSuggestNewMa,
                    setShowSuggestNewMa
                  );
                }}
              />
            </Form.Item>

            {showSuggestNewMa && suggestNewMa.length > 0 && (
              <div className="absolute z-50 max-h-60 w-full overflow-auto border border-black bg-white">
                {suggestNewMa.map((item, index) => (
                  <div
                    key={`${item.ma}-${index}`}
                    className="cursor-pointer border-b border-black p-2 hover:bg-gray-100"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      form.setFieldsValue({ ma_new: item.ma });
                      setSuggestNewMa([]);
                      setShowSuggestNewMa(false);
                    }}
                  >
                    {item.ma} - {item.ten}
                  </div>
                ))}
              </div>
            )}
          </div>
        </Form.Item>

        <div className="col-span-2 flex justify-center gap-2">
          <Button onClick={resetAndClose} className="!border-black">
            Đóng
          </Button>
          <Button
            htmlType="submit"
            loading={saving}
            className="!border-black !bg-yellow-300 !text-black"
          >
            Chuyển mã
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default ChangeCodeModal;
