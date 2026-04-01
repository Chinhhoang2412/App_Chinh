export const countRunningMachines = (data) => {
  let count = 0;
  let total = 0;

  for (const key in data) {
    if (!/^m\d+$/.test(key)) continue;
    total++;
    if (Number(data[key]) === 1) {
      count++;
    }
  }

  return { count, total };
};

export const countRunningMachinesByFloor = (data) => {
  let tang1Running = 0;
  let tang1Total = 0;

  let tang2Running = 0;
  let tang2Total = 0;

  for (const key in data) {
    if (!/^m\d+$/.test(key)) continue;

    const soMay = Number(key.replace("m", ""));
    const value = Number(data[key]);

    if (soMay < 200) {
      tang1Total++;
      if (value === 1) tang1Running++;
    } else {
      tang2Total++;
      if (value === 1) tang2Running++;
    }
  }

  return {
    tang1Running,
    tang1Total,
    tang2Running,
    tang2Total,
  };
};
