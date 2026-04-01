import React, { useState } from "react";
import { toast } from "react-toastify";

const UploadGiayTo = ({ don, onClose, onSuccess }) => {
  const [files, setFiles] = useState([]);
  const [preview, setPreview] = useState([]);
  const [loading, setLoading] = useState(false);

  // Chọn file
  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    setFiles(newFiles);

    const previews = newFiles.map((f) =>
      f.type.startsWith("image/")
        ? { url: URL.createObjectURL(f), name: f.name, type: "image" }
        : { name: f.name, type: "file" }
    );
    setPreview(previews);
  };

  const handleUploadAndCommit = async () => {
    if (files.length === 0) {
      alert("Chưa chọn file nào!");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      files.forEach((f) => formData.append("files", f));

      const uploadRes = await fetch("https://apps.htmp.vn:445/api/upload-giayto", {
        method: "POST",
        body: formData,
      });
      const uploadResult = await uploadRes.json();
      const uploadedPaths = uploadResult.paths;
      console.log("Node trả về paths:", uploadedPaths);

      const childRows = uploadedPaths.map((link) => ({ link }));

      const frappeRes = await fetch(
        `https://apps.htmp.vn:444/api/resource/Don xin nghi/${don.name}`,
        {
          method: "PUT",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ file_xin_nghi: childRows }),
        }
      );

      if (!frappeRes.ok) throw new Error("Commit Frappe thất bại");

      toast.success("Upload và ghi vào Frappe thành công!");
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Upload hoặc commit thất bại!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
      <div className="bg-white p-4 rounded shadow-lg w-96">
        <h3 className="font-semibold mb-3">Upload giấy tờ cho đơn: {don.name}</h3>

        <input
          type="file"
          multiple
          onChange={handleFileChange}
          className="border p-2 w-full rounded"
          disabled={loading}
        />

        <div className="mt-3 space-y-2 max-h-40 overflow-auto">
          {preview.map((p, i) => (
            <div key={i} className="flex items-center gap-2">
              {p.type === "image" ? (
                <img
                  src={p.url}
                  alt={p.name}
                  className="w-16 h-16 object-cover border rounded"
                />
              ) : (
                <span className="text-gray-700 text-sm">{p.name}</span>
              )}
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <button
            onClick={handleUploadAndCommit}
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            {loading ? "Đang xử lý..." : "Gửi"}
          </button>
          <button onClick={onClose} className="border px-4 py-2 rounded" disabled={loading}>
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default UploadGiayTo;
