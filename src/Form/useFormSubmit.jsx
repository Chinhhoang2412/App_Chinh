import { useState } from "react";
import { toast } from "react-toastify";

const useFormSubmit = (
  buttonLabel,
  selectedMa,
  selectedLoi,
  errorDetails,
  specificError,
  user,
  closeDialog
) => {
  const [isLoading, setIsLoading] = useState(false);

  const getCurrentDatetime = () => {
    const currentDatetime = new Date();
    const year = currentDatetime.getFullYear();
    const month = String(currentDatetime.getMonth() + 1).padStart(2, "0");
    const day = String(currentDatetime.getDate()).padStart(2, "0");
    const hours = String(currentDatetime.getHours()).padStart(2, "0");
    const minutes = String(currentDatetime.getMinutes()).padStart(2, "0");
    const seconds = String(currentDatetime.getSeconds()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    if (!selectedMa?.label || !selectedLoi?.label) {
      toast.error("Vui lòng điền đầy đủ thông tin");
      setIsLoading(false);
      return;
    }

    const postData = {
      may_duc: buttonLabel,
      ma_hang: selectedMa?.label || "",
      ten_hang: selectedMa?.ten_hang || "",
      ten_loi: selectedLoi?.label || "",
      ma_loi: errorDetails.errorCode || "",
      bpql_loi: errorDetails.managingDepartment || "",
      ten_cho_bieu_do: errorDetails.chartName || "",
      loi_khac: specificError || "",
      tg_dung_may: getCurrentDatetime(),
      nguoi_yeu_cau:user?.ma_nv ||'',
      ho_ten_nguoi_yeu_cau: user?.ho_va_ten ||'',
      bo_phan: user?.bo_phan ||'',
    };


    try {
      const apiUrl = `https://apps.htmp.vn:444/api/resource/Data Dung May`;
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(postData),
      });

      if (response.ok) {
        toast.success("Tạo yêu cầu dừng máy thành công!");
        closeDialog();
      } else {
        toast.error("Tạo yêu cầu dừng máy thất bại!");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Có lỗi xảy ra khi tạo yêu cầu dừng máy.");
    } finally {
      setIsLoading(false);
    }
  };

  return { handleSubmit, isLoading };
};

export default useFormSubmit;
