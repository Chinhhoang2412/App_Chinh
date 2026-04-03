import React from "react";
import { Link } from "react-router-dom";

const NotFoundPage = () => {
  return (
    <div style={styles.container}>
      <h1 style={styles.title}>404</h1>
      <h2 style={styles.subtitle}>Không tìm thấy trang</h2>
      <p style={styles.text}>
        Trang bạn đang tìm kiếm không tồn tại hoặc đã bị xoá.
      </p>
      <Link to="/" style={styles.button}>
        Quay về trang chủ
      </Link>
    </div>
  );
};

const styles = {
  container: {
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    textAlign: "center",
  },
  title: {
    fontSize: "96px",
    margin: 0,
    color: "#ef4444",
  },
  subtitle: {
    fontSize: "24px",
    margin: "10px 0",
  },
  text: {
    fontSize: "16px",
    color: "#6b7280",
    marginBottom: "20px",
  },
  button: {
    padding: "10px 20px",
    backgroundColor: "#3b82f6",
    color: "#fff",
    textDecoration: "none",
    borderRadius: "6px",
  },
};

export default NotFoundPage;
