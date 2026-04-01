import React, { useEffect, useState } from "react";

const ViewGT = ({ don, onClose }) => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchFiles = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `https://apps.htmp.vn:444/api/resource/Don xin nghi/${don.name}`,
          {
            headers: {
              Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
              "Content-Type": "application/json",
            },
          }
        );
        const result = await res.json();
        if (result.data?.file_xin_nghi?.length) {
          setFiles(result.data.file_xin_nghi);
        }
      } catch (err) {
        console.error("Lỗi load giấy tờ:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchFiles();
  }, [don.name]);

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
      <div className="bg-white p-4 rounded shadow-lg w-[500px] max-h-[80vh] overflow-auto">
        <h3 className="font-semibold mb-3">Giấy tờ của đơn: {don.name}</h3>

        {loading ? (
          <p>Đang tải...</p>
        ) : files.length === 0 ? (
          <p className="text-gray-500 text-sm">Chưa có giấy tờ nào.</p>
        ) : (
          <div className="space-y-3">
            {files.map((f, i) => (
              <div
                key={i}
                className="flex items-center gap-3 border p-2 rounded"
              >
                {f.link?.match(/\.(jpg|jpeg|png|gif)$/i) ? (
                  <img
                    src={`https://apps.htmp.vn:445/${f.link}`}
                    alt={`file-${i}`}
                    className="w-20 h-20 object-cover rounded border"
                  />
                ) : (
                  <span className="flex-1 text-sm text-blue-600 truncate">
                    {f.link}
                  </span>
                )}
                <a
                  href={`https://apps.htmp.vn:445/${f.link}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-blue-600 underline"
                >
                  Xem / Tải
                </a>
              </div>
            ))}
          </div>
        )}

        <div className="flex justify-end mt-4">
          <button onClick={onClose} className="border px-4 py-2 rounded">
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default ViewGT;
