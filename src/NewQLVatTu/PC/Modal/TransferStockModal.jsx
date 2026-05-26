import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Modal, Form, Input, InputNumber, Button } from "antd";
import { searchVTKho } from "../../../Utils/Search";

const { TextArea } = Input;

const TransferStockModal = ({ open, onClose, onSuccess, selectedRow }) => {
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);

  const [suggestToVT, setSuggestToVT] = useState([]);
  const [showSuggestToVT, setShowSuggestToVT] = useState(false);

  useEffect(() => {
    if (open) {
      form.setFieldsValue({
        ma_vt: selectedRow?.ma_vt || "",
        from_vt: selectedRow?.vi_tri || "",
        to_vt: "",
        so_luong_chuyen: 1,
        ma_nv: "",
        ghi_chu: "",
        so_phieu: "",
      });

      setSuggestToVT([]);
      setShowSuggestToVT(false);
    }
  }, [open, selectedRow, form]);

  const handleSuggestVT = async (txt) => {
    const keyword = txt?.trim() || "";

    if (keyword.length < 2) {
      setSuggestToVT([]);
      setShowSuggestToVT(false);
      return;
    }

    try {
      const result = await searchVTKho(keyword);
      setSuggestToVT(result || []);
      setShowSuggestToVT((result || []).length > 0);
    } catch (error) {
      setSuggestToVT([]);
      setShowSuggestToVT(false);
    }
  };

  const resetAndClose = () => {
    form.resetFields();
    setSuggestToVT([]);
    setShowSuggestToVT(false);
    onClose?.();
  };

  const handleSubmit = async (values) => {
    setSaving(true);

    try {
      const toValue = values.to_vt?.trim();
      const fromValue = values.from_vt?.trim();
      const isSanXuat = toValue?.trim().toUpperCase() === "SAN XUAT";

      const postData = {
        type: isSanXuat ? "out" : "transfer",
        ma_vt: values.ma_vt?.trim(),
        so_luong_chuyen: Number(values.so_luong_chuyen || 0),
        khach_hang: "",
        ghi_chu: values.ghi_chu || "",
        so_phieu: values.so_phieu || "",
        ma_nv: values.ma_nv?.trim(),
        chuyen: isSanXuat ? "Xuất sản xuất" : "Điều chuyển",
        from_vt: fromValue,
        to_vt: toValue,
      };

      const response = await fetch(
        "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.khovt.stock_transfer",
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
        toast.success("Điều chuyển thành công");
        resetAndClose();
        onSuccess?.();
      } else {
        toast.error(
          result?.message?.message ||
            result?._server_messages ||
            result?.exception ||
            "Điều chuyển thất bại"
        );
      }
    } catch (error) {
      console.error(error);
      toast.error("Điều chuyển thất bại");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Điều chuyển vật tư"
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
          name="ma_vt"
          rules={[{ required: true, message: "Nhập mã vật tư" }]}
        >
          <Input className="!border-black" />
        </Form.Item>

        <Form.Item
          label="Số lượng chuyển"
          name="so_luong_chuyen"
          rules={[{ required: true, message: "Nhập số lượng" }]}
        >
          <InputNumber min={1} className="!w-full !border-black" />
        </Form.Item>

        <Form.Item
          label="Vị trí nguồn"
          name="from_vt"
          rules={[{ required: true, message: "Nhập vị trí nguồn" }]}
        >
          <Input className="!border-black" />
        </Form.Item>

        <Form.Item
          label="Vị trí đích"
          required
          validateStatus={form.getFieldError("to_vt").length ? "error" : ""}
          help={form.getFieldError("to_vt")[0]}
        >
          <div className="relative">
            <Form.Item
              name="to_vt"
              noStyle
              rules={[{ required: true, message: "Nhập vị trí đích" }]}
            >
              <Input
                className="!border-black"
                onChange={(e) => {
                  handleSuggestVT(e.target.value);
                }}
              />
            </Form.Item>

            {showSuggestToVT && suggestToVT.length > 0 && (
              <div className="absolute z-50 max-h-60 w-full overflow-auto border border-black bg-white">
                {suggestToVT.map((item, index) => (
                  <div
                    key={`${item.vi_tri}-${index}`}
                    className="cursor-pointer border-b border-black p-2 hover:bg-gray-100"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      form.setFieldsValue({ to_vt: item.vi_tri });
                      setSuggestToVT([]);
                      setShowSuggestToVT(false);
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
            Điều chuyển
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default TransferStockModal;
