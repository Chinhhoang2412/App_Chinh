const searchMaHH = async (txt) => {
  if (!txt || txt.length < 2) {
    return [];
  }

  const res = await fetch(
    "https://apps.htmp.vn:444/api/method/frappe.client.get_list",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
      },
      body: JSON.stringify({
        doctype: "Hang hoa",
        fields: ["ma", "ten"],
        filters: [["ma", "like", `%${txt}%`]],
        limit_page_length: 10,
      }),
    }
  );

  const data = await res.json();

  return data.message || [];
};

const searchTenHH = async (txt) => {
  if (!txt || txt.length < 2) {
    return [];
  }

  const res = await fetch(
    "https://apps.htmp.vn:444/api/method/frappe.client.get_list",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
      },
      body: JSON.stringify({
        doctype: "Hang hoa",
        fields: ["ma", "ten"],
        filters: [["ten", "like", `%${txt}%`]],
        limit_page_length: 10,
      }),
    }
  );

  const data = await res.json();

  return data.message || [];
};

const searchVitri = async (txt) => {
  if (!txt || txt.length < 2) {
    return [];
  }

  const res = await fetch(
    "https://apps.htmp.vn:444/api/method/frappe.client.get_list",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
      },
      body: JSON.stringify({
        doctype: "Vi tri VT",
        fields: ["ten_vitri"],
        filters: [["ten_vitri", "like", `%${txt}%`]],
        limit_page_length: 10,
      }),
    }
  );

  const data = await res.json();

  return data.message || [];
};

const searchKH1 = async (txt) => {
  if (!txt || txt.length < 2) {
    return [];
  }

  const res = await fetch(
    "https://apps.htmp.vn:444/api/method/frappe.client.get_list",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
      },
      body: JSON.stringify({
        doctype: "Khach hang",
        fields: ["ma_khach_hang", "ten_khach_hang"],
        filters: [["ten_khach_hang", "like", `%${txt}%`]],
        limit_page_length: 10,
      }),
    }
  );

  const data = await res.json();

  return data.message || [];
};

const searchMaHang = async (txt) => {
  if (!txt || txt.length < 2) {
    return [];
  }

  const res = await fetch(
    "https://apps.htmp.vn:444/api/method/frappe.desk.search.search_link",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
      },
      body: JSON.stringify({
        doctype: "QL - Ma hang",
        txt: txt,
        page_length: 20,
      }),
    }
  );

  const data = await res.json();

  return (data.message || []).map((i) => ({
    label: i.value,
    value: i.value,
  }));
};

const searchVTKho = async (txt) => {
    if (!txt || txt.length < 2) {
      return [];
    }

    const res = await fetch(
      "https://apps.htmp.vn:444/api/method/frappe.client.get_list",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        },
        body: JSON.stringify({
          doctype: "Vi tri kho",
          fields: ["vi_tri"],
          filters: [["vi_tri", "like", `%${txt}%`]],
          limit_page_length: 10,
        }),
      }
    );

    const data = await res.json();

    return data.message || [];
  };

export { searchMaHH, searchTenHH, searchVitri, searchKH1, searchMaHang, searchVTKho };
