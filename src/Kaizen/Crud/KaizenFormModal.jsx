import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
  Checkbox,
  Col,
  DatePicker,
  Empty,
  Form,
  Image,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  Spin,
  Statistic,
  Typography,
  Upload,
} from "antd";
import { InboxOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

const { Dragger } = Upload;
const { TextArea } = Input;
const { Text } = Typography;

const API_BASE_URL = "https://apps.htmp.vn:444/api/resource";
const IMAGE_BASE_URL = "https://apps.htmp.vn:445";
const AUTH_HEADERS = {
  Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
  "Content-Type": "application/json",
};

const INITIAL_FORM_DATA = {
  ngay: "",
  ma_nv: "",
  chu_de: "",
  van_de: "",
  giai_phap: "",
  loi_ich: "",
  dau_tu: 0,
  giam_nhan_su: "",
  giam_chi_phi: "",
  giam_time: "",
  giam_dien_tich: "",
  nhan_rong: "",
  hieu_qua: "",
  anh_truoc: "",
  anh_sau: "",
  chi_phi: 0,
  hieu_suat: 0,
  nhan_su: 0,
  moi_truong: 0,
  an_toan: 0,
  chat_luong: 0,
  y_tuong: 0,
  sang_tao: 0,
  no_luc: 0,
  pham_vi: 0,
  total: 0,
  rank: "",
  done: 0,
  vi_tri: "",
  ma_sp: "",
  ma_khuon: "",
  ho_ten: "",
  phong_ban: "",
  chuc_danh: "",
  bo_phan: "",
  truong_bp_check: "",
};

const SCORE_FIELDS = [
  "chi_phi",
  "nhan_su",
  "y_tuong",
  "sang_tao",
  "no_luc",
  "pham_vi",
];

const SCORE_SELECTS = [
  {
    key: "y_tuong",
    label: "Ý tưởng",
    options: [0, 1, 2],
    disabledWhenDone: true,
  },
  {
    key: "chi_phi",
    label: "Chi phí",
    options: [0, 1, 2, 4, 6, 10, 15, 20, 25, 35, 40],
    requiresDone: true,
  },
  {
    key: "nhan_su",
    label: "Nhân sự",
    options: [0, 35, 40],
    requiresDone: true,
  },
  {
    key: "sang_tao",
    label: "Sáng tạo",
    options: [0, 1, 2],
    requiresDone: true,
  },
  {
    key: "no_luc",
    label: "Nỗ lực",
    options: [0, 1, 2],
    requiresDone: true,
  },
  {
    key: "pham_vi",
    label: "Phạm vi",
    options: [0, 1, 2],
    requiresDone: true,
  },
];

const REPLICATION_OPTIONS = ["Nhóm", "Phòng ban", "Công ty"];
const CATEGORY_OPTIONS = [
  "5S",
  "An toàn",
  "Môi trường",
  "Chất lượng",
  "Chi phí",
  "Nhân sự",
];

const getRank = (total) => {
  if (total <= 2) return "A";
  if (total <= 10) return "B";
  if (total <= 14) return "C";
  if (total <= 18) return "D";
  if (total <= 22) return "E";
  if (total <= 26) return "SA";
  if (total <= 30) return "SB";
  if (total <= 34) return "SC";
  if (total <= 39) return "SD";
  return "SE";
};

const normalizeScoreValue = (value) => parseInt(value || 0, 10);

const calculateScore = (source) => {
  const total = SCORE_FIELDS.reduce(
    (sum, field) => sum + normalizeScoreValue(source[field]),
    0
  );

  return {
    total,
    rank: getRank(total),
  };
};

const formatCurrency = (value) => {
  if (value === "" || value === null || value === undefined) {
    return "";
  }

  const numericValue = Number(value);

  if (Number.isNaN(numericValue)) {
    return "";
  }

  return numericValue.toLocaleString("en-US");
};

const parseCurrency = (value) => {
  if (value === null || value === undefined || value === "") {
    return "";
  }

  const numericString = String(value).replace(/[^0-9]/g, "");
  return numericString ? parseInt(numericString, 10) : "";
};

const createUploadFileList = (fileState, existingPath) => {
  if (fileState?.previewUrl) {
    return [
      {
        uid: fileState.uid,
        name: fileState.file.name,
        status: "done",
        url: fileState.previewUrl,
      },
    ];
  }

  if (existingPath) {
    return [
      {
        uid: existingPath,
        name: existingPath.split("/").pop() || "image",
        status: "done",
        url: `${IMAGE_BASE_URL}${existingPath}`,
      },
    ];
  }

  return [];
};

const getStoredEmployee = () => {
  const storedEmployee = localStorage.getItem("employee");
  return storedEmployee ? JSON.parse(storedEmployee) : null;
};

const KaizenFormModal = ({ mode = "create", name, onClose, onSuccess }) => {
  const navigate = useNavigate();
  const { name: routeName } = useParams();
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [employeeOptions, setEmployeeOptions] = useState([]);
  const [tempImages, setTempImages] = useState({});
  const [loading, setLoading] = useState(mode === "edit");
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState(null);
  const isEditMode = mode === "edit";
  const isDone = formData.done === 1;
  const kaizenName = name || routeName;

  const canEdit = useMemo(() => {
    if (!isEditMode || !user || !formData?.ma_nv) {
      return true;
    }

    return (
      user.ma_nv === formData.ma_nv ||
      ["Trưởng phòng", "Phó phòng", "Giám sát", "Giám sát cấp cao"].includes(
        user.chuc_danh
      )
    );
  }, [formData?.ma_nv, isEditMode, user]);

  const pageTitle = isEditMode ? "Chỉnh sửa Kaizen" : "Thêm Kaizen";

  const handleClose = () => {
    if (onClose) {
      onClose();
      return;
    }

    navigate("/kaizen");
  };

  const setScoredFormData = (updater) => {
    setFormData((previous) => {
      const nextData =
        typeof updater === "function" ? updater(previous) : updater;
      return {
        ...nextData,
        ...calculateScore(nextData),
      };
    });
  };

  useEffect(() => {
    setUser(getStoredEmployee());
  }, []);

  useEffect(() => {
    return () => {
      Object.values(tempImages).forEach((item) => {
        if (item?.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }
      });
    };
  }, [tempImages]);

  useEffect(() => {
    const fetchEmployees = async () => {
      if (isEditMode) {
        return;
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/HCNS - QL Nhan su?limit=5000&fields=["name","ho_va_ten","phong_ban","bo_phan","chuc_danh"]`
        );

        if (!response.ok) {
          throw new Error("Không tải được danh sách nhân viên.");
        }

        const result = await response.json();
        setEmployeeOptions(
          (result.data || []).map((item) => ({
            value: item.name,
            label: `${item.name} - ${item.ho_va_ten || ""}`,
            data: item,
          }))
        );
      } catch (error) {
        console.error("Lỗi fetch danh sách NV:", error);
      }
    };

    fetchEmployees();
  }, [isEditMode]);

  useEffect(() => {
    if (!isEditMode) {
      const today = dayjs().format("YYYY-MM-DD");
      setFormData((previous) => ({
        ...INITIAL_FORM_DATA,
        ngay: previous.ngay || today,
      }));
      setLoading(false);
      return;
    }

    if (!kaizenName) {
      setLoading(false);
      return;
    }

    const fetchDetail = async () => {
      setLoading(true);

      try {
        const response = await fetch(`${API_BASE_URL}/Kaizen/${kaizenName}`, {
          method: "GET",
          headers: AUTH_HEADERS,
        });

        if (!response.ok) {
          throw new Error("Không tải được dữ liệu Kaizen.");
        }

        const result = await response.json();
        const normalizedData = {
          ...INITIAL_FORM_DATA,
          ...result.data,
          done: result.data?.done || 0,
        };

        setFormData({
          ...normalizedData,
          ...calculateScore(normalizedData),
        });
      } catch (error) {
        toast.error("Không tải được dữ liệu Kaizen.");
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [isEditMode, kaizenName]);

  const updateField = (field, value) => {
    const normalizedValue = SCORE_FIELDS.includes(field)
      ? normalizeScoreValue(value)
      : value;

    setScoredFormData((previous) => ({
      ...previous,
      [field]: normalizedValue,
    }));
  };

  const handleDoneChange = (checked) => {
    setScoredFormData((previous) => {
      const nextData = {
        ...previous,
        done: checked ? 1 : 0,
      };

      SCORE_FIELDS.forEach((field) => {
        nextData[field] = 0;
      });

      return nextData;
    });
  };

  const handleEmployeeChange = (value) => {
    const selectedEmployee = employeeOptions.find(
      (item) => item.value === value
    )?.data;

    if (!selectedEmployee) {
      return;
    }

    setScoredFormData((previous) => ({
      ...previous,
      ma_nv: selectedEmployee.name,
      ho_ten: selectedEmployee.ho_va_ten || "",
      phong_ban: selectedEmployee.phong_ban || "",
      bo_phan: selectedEmployee.bo_phan || "",
      chuc_danh: selectedEmployee.chuc_danh || "",
    }));
  };

  const handleUploadChange = (field, info) => {
    const fileObject = info.fileList[0]?.originFileObj;

    if (!fileObject) {
      setTempImages((previous) => {
        const nextImages = { ...previous };
        delete nextImages[field];
        return nextImages;
      });
      return;
    }

    setTempImages((previous) => ({
      ...previous,
      [field]: {
        uid: `${field}-${Date.now()}`,
        file: fileObject,
        previewUrl: URL.createObjectURL(fileObject),
      },
    }));
  };

  const uploadTempImage = async (file) => {
    const body = new FormData();
    body.append("image", file);

    const response = await fetch(`${IMAGE_BASE_URL}/api/upload-temp-kaizen`, {
      method: "POST",
      body,
    });

    if (!response.ok) {
      throw new Error("Upload ảnh tạm thất bại.");
    }

    const result = await response.json();
    return result.fileName;
  };

  const commitImage = async (fileName) => {
    if (!fileName) {
      return "";
    }

    const response = await fetch(`${IMAGE_BASE_URL}/api/commit-kaizen-image`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileName }),
    });

    if (!response.ok) {
      throw new Error("Commit ảnh thất bại.");
    }

    const result = await response.json();
    return result.imagePath;
  };

  const validateForm = () => {
    const requiredFields = [
      "ngay",
      "ma_nv",
      "phong_ban",
      "ho_ten",
      "chu_de",
      "van_de",
      "giai_phap",
      "vi_tri",
      "rank",
      "hieu_qua",
    ];

    for (const field of requiredFields) {
      if (!formData[field]) {
        toast.error("Vui lòng nhập đầy đủ thông tin bắt buộc.");
        return false;
      }
    }

    const hasBenefit =
      formData.giam_nhan_su ||
      formData.giam_chi_phi ||
      formData.giam_time ||
      formData.giam_dien_tich ||
      formData.loi_ich;

    if (!hasBenefit) {
      toast.error("Chưa có lợi ích cải tiến.");
      return false;
    }

    if (formData.rank !== "A" && !formData.giam_chi_phi) {
      toast.error("Rank này bắt buộc nhập giảm chi phí.");
      return false;
    }

    const hasBeforeImage = Boolean(tempImages.anh_truoc || formData.anh_truoc);
    const hasAfterImage = Boolean(tempImages.anh_sau || formData.anh_sau);

    if (formData.done === 1 && !hasAfterImage) {
      toast.error("Đã thực hiện thì phải có ảnh sau cải tiến.");
      return false;
    }

    if (formData.done !== 1 && !hasBeforeImage) {
      toast.error("Chưa thực hiện thì phải có ảnh trước cải tiến.");
      return false;
    }

    if (isEditMode && !canEdit) {
      toast.warning("Bạn không có quyền chỉnh sửa cải tiến này.");
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    if (isEditMode && formData.tp_duyet === "Duyệt") {
      toast.warning("Không thể chỉnh sửa vì cải tiến đã được duyệt.");
      return;
    }

    setSaving(true);

    try {
      let nextBeforeImage = formData.anh_truoc;
      let nextAfterImage = formData.anh_sau;

      if (tempImages.anh_truoc?.file) {
        const tempFileName = await uploadTempImage(tempImages.anh_truoc.file);
        nextBeforeImage = await commitImage(tempFileName);
      }

      if (tempImages.anh_sau?.file) {
        const tempFileName = await uploadTempImage(tempImages.anh_sau.file);
        nextAfterImage = await commitImage(tempFileName);
      }

      const payload = {
        ...formData,
        anh_truoc: nextBeforeImage,
        anh_sau: nextAfterImage,
      };

      if (isEditMode) {
        const response = await fetch(`${API_BASE_URL}/Kaizen/${kaizenName}`, {
          method: "PUT",
          headers: AUTH_HEADERS,
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error("Cập nhật Kaizen thất bại.");
        }

        toast.success("Cập nhật thành công.");
      } else {
        const response = await fetch(`${API_BASE_URL}/Kaizen`, {
          method: "POST",
          headers: AUTH_HEADERS,
          body: JSON.stringify({
            ...payload,
            tp_duyet: "Chờ duyệt",
          }),
        });

        if (!response.ok) {
          throw new Error("Tạo Kaizen thất bại.");
        }

        toast.success("Tạo thành công.");
      }

      onSuccess?.();
      handleClose();
    } catch (error) {
      toast.error("Có lỗi xảy ra khi gửi dữ liệu.");
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const beforeImageList = createUploadFileList(
    tempImages.anh_truoc,
    formData.anh_truoc
  );
  const afterImageList = createUploadFileList(
    tempImages.anh_sau,
    formData.anh_sau
  );

  return (
    <Spin spinning={loading}>
      <Space direction="vertical" size={16} className="w-full">
        <div className="pr-1">
          <Space direction="vertical" size={16} className="w-full">
            <Card size="small" title="Thông tin người đề xuất">
              <Form layout="vertical">
                <Row gutter={[16, 12]}>
                  <Col xs={24} sm={12} lg={6}>
                    <Form.Item label="Ngày" required className="mb-0">
                      <DatePicker
                        value={formData.ngay ? dayjs(formData.ngay) : null}
                        onChange={(value) =>
                          updateField(
                            "ngay",
                            value ? value.format("YYYY-MM-DD") : ""
                          )
                        }
                        format="DD/MM/YYYY"
                        className="w-full"
                      />
                    </Form.Item>
                  </Col>

                  <Col xs={24} sm={12} lg={6}>
                    <Form.Item label="Mã nhân viên" required className="mb-0">
                      {isEditMode ? (
                        <Input value={formData.ma_nv} readOnly />
                      ) : (
                        <Select
                          showSearch
                          placeholder="Chọn nhân viên"
                          value={formData.ma_nv || undefined}
                          options={employeeOptions}
                          onChange={handleEmployeeChange}
                          optionFilterProp="label"
                        />
                      )}
                    </Form.Item>
                  </Col>

                  <Col xs={24} sm={12} lg={6}>
                    <Form.Item label="Họ tên" required className="mb-0">
                      <Input value={formData.ho_ten} readOnly />
                    </Form.Item>
                  </Col>

                  <Col xs={24} sm={12} lg={6}>
                    <Form.Item label="Chức danh" className="mb-0">
                      <Input value={formData.chuc_danh} readOnly />
                    </Form.Item>
                  </Col>

                  <Col xs={24} sm={12} lg={6}>
                    <Form.Item label="Bộ phận" className="mb-0">
                      <Input value={formData.bo_phan} readOnly />
                    </Form.Item>
                  </Col>

                  <Col xs={24} sm={12} lg={6}>
                    <Form.Item label="Phòng ban" required className="mb-0">
                      <Input value={formData.phong_ban} readOnly />
                    </Form.Item>
                  </Col>

                  <Col xs={24} sm={12} lg={6}>
                    <Form.Item label="Vị trí" required className="mb-0">
                      <Input
                        value={formData.vi_tri}
                        onChange={(event) =>
                          updateField("vi_tri", event.target.value)
                        }
                        placeholder="Nhập vị trí"
                      />
                    </Form.Item>
                  </Col>

                  <Col xs={24} sm={12} lg={6}>
                    <Form.Item label="Nhân rộng" className="mb-0">
                      <Select
                        allowClear
                        placeholder="Chọn mức nhân rộng"
                        value={formData.nhan_rong || undefined}
                        options={REPLICATION_OPTIONS.map((value) => ({
                          label: value,
                          value,
                        }))}
                        onChange={(value) =>
                          updateField("nhan_rong", value || "")
                        }
                      />
                    </Form.Item>
                  </Col>

                  <Col xs={24} sm={12} lg={6}>
                    <Form.Item label="Mã SP / Mã NVL" className="mb-0">
                      <Input
                        value={formData.ma_sp}
                        onChange={(event) =>
                          updateField("ma_sp", event.target.value)
                        }
                        placeholder="Nhập mã SP hoặc NVL"
                      />
                    </Form.Item>
                  </Col>

                  <Col xs={24} sm={12} lg={6}>
                    <Form.Item label="Mã khuôn" className="mb-0">
                      <Input
                        value={formData.ma_khuon}
                        onChange={(event) =>
                          updateField("ma_khuon", event.target.value)
                        }
                        placeholder="Nhập mã khuôn"
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Form>
            </Card>

            <Card size="small" title="Nội dung cải tiến">
              <Form layout="vertical">
                <Row gutter={[16, 12]}>
                  <Col xs={24} lg={18}>
                    <Form.Item label="Chủ đề" required className="mb-0">
                      <Input
                        value={formData.chu_de}
                        onChange={(event) =>
                          updateField("chu_de", event.target.value)
                        }
                        placeholder="Nhập chủ đề Kaizen"
                      />
                    </Form.Item>
                  </Col>

                  <Col xs={24} lg={6}>
                    <Form.Item label="Hạng mục" required className="mb-0">
                      <Select
                        placeholder="Chọn hạng mục"
                        value={formData.hieu_qua || undefined}
                        options={CATEGORY_OPTIONS.map((value) => ({
                          label: value,
                          value,
                        }))}
                        onChange={(value) =>
                          updateField("hieu_qua", value || "")
                        }
                      />
                    </Form.Item>
                  </Col>

                  <Col xs={24} lg={12}>
                    <Form.Item label="Vấn đề" required className="mb-0">
                      <TextArea
                        rows={6}
                        value={formData.van_de}
                        onChange={(event) =>
                          updateField("van_de", event.target.value)
                        }
                        placeholder="Mô tả vấn đề trước cải tiến"
                      />
                    </Form.Item>
                  </Col>

                  <Col xs={24} lg={12}>
                    <Form.Item label="Giải pháp" required className="mb-0">
                      <TextArea
                        rows={6}
                        value={formData.giai_phap}
                        onChange={(event) =>
                          updateField("giai_phap", event.target.value)
                        }
                        placeholder="Mô tả giải pháp cải tiến"
                      />
                    </Form.Item>
                  </Col>

                  <Col xs={24} lg={12}>
                    <Form.Item label="Ảnh trước cải tiến" className="mb-0">
                      <Space direction="vertical" className="w-full" size={12}>
                        <Dragger
                          accept="image/*"
                          maxCount={1}
                          beforeUpload={() => false}
                          fileList={beforeImageList}
                          onChange={(info) =>
                            handleUploadChange("anh_truoc", info)
                          }
                          onRemove={() =>
                            handleUploadChange("anh_truoc", { fileList: [] })
                          }
                          listType="picture"
                        >
                          <p className="ant-upload-drag-icon">
                            <InboxOutlined />
                          </p>
                          <p className="ant-upload-text">
                            Chọn hoặc kéo ảnh vào đây
                          </p>
                        </Dragger>

                        {beforeImageList[0]?.url ? (
                          <Image
                            src={beforeImageList[0].url}
                            alt="Ảnh trước cải tiến"
                            className="max-h-52 rounded object-contain"
                          />
                        ) : (
                          <Empty
                            image={Empty.PRESENTED_IMAGE_SIMPLE}
                            description="Chưa có ảnh trước"
                          />
                        )}
                      </Space>
                    </Form.Item>
                  </Col>

                  <Col xs={24} lg={12}>
                    <Form.Item label="Ảnh sau cải tiến" className="mb-0">
                      <Space direction="vertical" className="w-full" size={12}>
                        <Dragger
                          accept="image/*"
                          maxCount={1}
                          beforeUpload={() => false}
                          fileList={afterImageList}
                          onChange={(info) =>
                            handleUploadChange("anh_sau", info)
                          }
                          onRemove={() =>
                            handleUploadChange("anh_sau", { fileList: [] })
                          }
                          listType="picture"
                        >
                          <p className="ant-upload-drag-icon">
                            <InboxOutlined />
                          </p>
                          <p className="ant-upload-text">
                            Chọn hoặc kéo ảnh vào đây
                          </p>
                        </Dragger>

                        {afterImageList[0]?.url ? (
                          <Image
                            src={afterImageList[0].url}
                            alt="Ảnh sau cải tiến"
                            className="max-h-52 rounded object-contain"
                          />
                        ) : (
                          <Empty
                            image={Empty.PRESENTED_IMAGE_SIMPLE}
                            description="Chưa có ảnh sau"
                          />
                        )}
                      </Space>
                    </Form.Item>
                  </Col>
                </Row>
              </Form>
            </Card>

            <Card size="small" title="Lợi ích và đầu tư">
              <Form layout="vertical">
                <Row gutter={[16, 12]}>
                  <Col xs={24} sm={12} lg={6}>
                    <Form.Item label="Giảm nhân sự (người)" className="mb-0">
                      <InputNumber
                        min={0}
                        value={
                          formData.giam_nhan_su === ""
                            ? null
                            : Number(formData.giam_nhan_su)
                        }
                        onChange={(value) =>
                          updateField("giam_nhan_su", value ?? "")
                        }
                        className="w-full"
                      />
                    </Form.Item>
                  </Col>

                  <Col xs={24} sm={12} lg={6}>
                    <Form.Item label="Giảm chi phí (VNĐ)" className="mb-0">
                      <InputNumber
                        min={0}
                        value={
                          formData.giam_chi_phi === ""
                            ? null
                            : Number(formData.giam_chi_phi)
                        }
                        onChange={(value) =>
                          updateField("giam_chi_phi", value ?? "")
                        }
                        formatter={formatCurrency}
                        parser={parseCurrency}
                        className="w-full"
                      />
                    </Form.Item>
                  </Col>

                  <Col xs={24} sm={12} lg={6}>
                    <Form.Item label="Giảm thời gian (giờ)" className="mb-0">
                      <InputNumber
                        min={0}
                        value={
                          formData.giam_time === ""
                            ? null
                            : Number(formData.giam_time)
                        }
                        onChange={(value) =>
                          updateField("giam_time", value ?? "")
                        }
                        className="w-full"
                      />
                    </Form.Item>
                  </Col>

                  <Col xs={24} sm={12} lg={6}>
                    <Form.Item label="Giảm diện tích (m²)" className="mb-0">
                      <InputNumber
                        min={0}
                        value={
                          formData.giam_dien_tich === ""
                            ? null
                            : Number(formData.giam_dien_tich)
                        }
                        onChange={(value) =>
                          updateField("giam_dien_tich", value ?? "")
                        }
                        className="w-full"
                      />
                    </Form.Item>
                  </Col>

                  <Col xs={24} lg={18}>
                    <Form.Item label="Lợi ích khác" className="mb-0">
                      <TextArea
                        rows={4}
                        value={formData.loi_ich}
                        onChange={(event) =>
                          updateField("loi_ich", event.target.value)
                        }
                        placeholder="Mô tả lợi ích khác như 5S, môi trường, an toàn..."
                      />
                    </Form.Item>
                  </Col>

                  <Col xs={24} lg={6}>
                    <Form.Item label="Chi phí đầu tư (VNĐ)" className="mb-0">
                      <InputNumber
                        min={0}
                        value={
                          formData.dau_tu === ""
                            ? null
                            : Number(formData.dau_tu)
                        }
                        onChange={(value) => updateField("dau_tu", value ?? "")}
                        formatter={formatCurrency}
                        parser={parseCurrency}
                        className="w-full"
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Form>
            </Card>

            <Card size="small" title="Chấm điểm và xếp hạng">
              <Space direction="vertical" size={16} className="w-full">
                <Checkbox
                  checked={isDone}
                  onChange={(event) => handleDoneChange(event.target.checked)}
                >
                  Đã thực hiện
                </Checkbox>

                <Row gutter={[16, 12]}>
                  {SCORE_SELECTS.map((item) => {
                    const disabled = item.disabledWhenDone
                      ? isDone
                      : item.requiresDone
                      ? !isDone
                      : false;

                    return (
                      <Col xs={24} sm={12} lg={8} xl={6} key={item.key}>
                        <Form.Item label={item.label} className="mb-0">
                          <Select
                            value={formData[item.key]}
                            disabled={disabled}
                            options={item.options.map((value) => ({
                              label: value,
                              value,
                            }))}
                            onChange={(value) => updateField(item.key, value)}
                          />
                        </Form.Item>
                      </Col>
                    );
                  })}
                </Row>

                <Row gutter={[16, 16]}>
                  <Col xs={24} md={12}>
                    <Card size="small" className="bg-slate-50">
                      <Statistic
                        title="Tổng điểm"
                        value={formData.total || 0}
                      />
                    </Card>
                  </Col>
                  <Col xs={24} md={12}>
                    <Card size="small" className="bg-slate-50">
                      <Statistic title="Rank" value={formData.rank || "-"} />
                    </Card>
                  </Col>
                </Row>

                {isEditMode && (
                  <Text type={canEdit ? "secondary" : "danger"}>
                    {canEdit
                      ? `Trạng thái duyệt: ${
                          formData.tp_duyet || "Chưa xác định"
                        }`
                      : "Bạn không có quyền chỉnh sửa cải tiến này."}
                  </Text>
                )}
              </Space>
            </Card>
          </Space>
        </div>
      </Space>

      <Card size="small" className="mt-2">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Text strong className="!text-lg">
              {pageTitle}
            </Text>
            <div className="text-slate-500">
              {isEditMode
                ? "Cập nhật nội dung cải tiến trên trang riêng."
                : "Tạo mới một đề xuất Kaizen trên trang riêng."}
            </div>
          </div>

          <Space wrap>
            <Button onClick={handleClose}>Hủy</Button>
            <Button
              type="primary"
              loading={saving}
              disabled={isEditMode && !canEdit}
              onClick={handleSubmit}
            >
              {isEditMode ? "Lưu thay đổi" : "Tạo Kaizen"}
            </Button>
          </Space>
        </div>
      </Card>
    </Spin>
  );
};

export default KaizenFormModal;
