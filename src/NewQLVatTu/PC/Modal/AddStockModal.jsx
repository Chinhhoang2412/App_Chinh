import React, { useState } from "react";
import { toast } from "react-toastify";
import { Modal, Form, Input, InputNumber, Button } from "antd";
import { searchMaHH, searchVTKho } from "../../../Utils/Search";

const { TextArea } = Input;

const AddStockModal = ({ open, onClose, onSuccess }) => {
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);

  const [suggestMa, setSuggestMa] = useState([]);
  const [showSuggestMa, setShowSuggestMa] = useState(false);
  const [suggestVT, setSuggestVT] = useState([]);
  const [showSuggestVT, setShowSuggestVT] = useState(false);

  const handleSuggestMa = async (txt) => {
    const keyword = txt?.trim() || "";

    if (keyword.length < 2) {
      setSuggestMa([]);
      setShowSuggestMa(false);
      return;
    }

    try {
      const result = await searchMaHH(keyword);
      setSuggestMa(result || []);
      setShowSuggestMa((result || []).length > 0);
    } catch (error) {
      setSuggestMa([]);
      setShowSuggestMa(false);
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
    setSuggestMa([]);
    setShowSuggestMa(false);
    setSuggestVT([]);
    setShowSuggestVT(false);
    onClose?.();
  };

  const handleSubmit = async (values) => {
    setSaving(true);

    try {
      const postData = {
        type: "in",
        items: [
          {
            ma_vt: values.ma_vt?.trim(),
            so_luong: Number(values.so_luong_chuyen || 0),
          },
        ],
        khach_hang: "",
        ghi_chu: values.ghi_chu || "",
        so_phieu: values.so_phieu || "",
        ma_nv: values.ma_nv?.trim(),
        chuyen: "Nhập kho",
        to: values.vi_tri?.trim(),
      };

      const response = await fetch(
        "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.khovt.stock_in",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
          body: JSON.stringify(postData),
        }
      );

      const result = await response.json();

      if (response.ok && result?.message?.success) {
        toast.success("Thêm mới vật tư thành công");
        resetAndClose();
        onSuccess?.();
      } else {
        toast.error(
          result?.message?.message ||
            result?._server_messages ||
            result?.exception ||
            "Không thể thêm mới vật tư"
        );
      }
    } catch (error) {
      console.error(error);
      toast.error("Thêm mới vật tư thất bại");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Thêm mới vật tư"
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
          label="Mã vật tư"
          required
          validateStatus={form.getFieldError("ma_vt").length ? "error" : ""}
          help={form.getFieldError("ma_vt")[0]}
        >
          <div className="relative">
            <Form.Item
              name="ma_vt"
              noStyle
              rules={[{ required: true, message: "Nhập mã vật tư" }]}
            >
              <Input
                className="!border-black"
                onChange={(e) => {
                  handleSuggestMa(e.target.value);
                }}
                autoComplete="off"
              />
            </Form.Item>

            {showSuggestMa && suggestMa.length > 0 && (
              <div className="absolute z-50 max-h-60 w-full overflow-auto border border-black bg-white">
                {suggestMa.map((item, index) => (
                  <div
                    key={`${item.ma}-${index}`}
                    className="cursor-pointer border-b border-black p-2 hover:bg-gray-100"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      form.setFieldsValue({ ma_vt: item.ma });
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
        </Form.Item>

        <Form.Item
          label="Số lượng"
          name="so_luong_chuyen"
          rules={[{ required: true, message: "Nhập số lượng" }]}
        >
          <InputNumber min={1} className="!w-full !border-black" />
        </Form.Item>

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
                autoComplete="off"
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
          label="Mã nhân viên"
          name="ma_nv"
          rules={[{ required: true, message: "Nhập mã nhân viên" }]}
        >
          <Input className="!border-black" />
        </Form.Item>

        <Form.Item label="Số phiếu" name="so_phieu">
          <Input className="!border-black" />
        </Form.Item>

        <Form.Item className="col-span-2" label="Ghi chú" name="ghi_chu">
          <TextArea rows={3} className="!border-black" />
        </Form.Item>

        <div className="col-span-2 flex justify-center gap-2">
          <Button onClick={resetAndClose} className="!border-black">
            Đóng
          </Button>
          <Button
            htmlType="submit"
            loading={saving}
            className="!border-black !bg-green-400 !text-black"
          >
            Lưu
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default AddStockModal;
