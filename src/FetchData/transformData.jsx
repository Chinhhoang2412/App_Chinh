// transformData.js
export const transformData = (apiData) => {
  const buttonConfig = {
      TabBut11: [],
      TabBut12: [],
      TabBut21: [],
      TabBut22: [],
    };

  const tabGroups = {
    TabBut11: [
      "m14","m12","m11","m10","m9","m8",
      "m15", "m87" ,"m16", "m17", "m18", "m19", "m20",
      "m38", "m37", "m36", "m35", "m34", "m33",
      "m39", "m40", "m41", "m42", "m43",
      "m60", "m59", "m58", "m57",
      "m61","m62", "m63", "m64",
      "m80","m79", "m78", "m77",
      "m81", "m82", "m83", "m84"
    ],
    TabBut12: [
      "m7","m6","m5","m4","m3", "m2","m1",
      "m21", "m22", "m23", "m24", "m25", "m26",
      "m32", "m31", "m30", "m29", "m28", "m27",
      "m44", "m45", "m46", "m47", "m48", "m50",
      "m56", "m55", "m54", "m52", "m51",
      "m65", "m66", "m67", "m68", "m69", "m70",
      "m76", "m75", "m74", "m73", "m72", "m71",
      "m85", "m86"
    ],
    TabBut21: [
      "m201", "m202", "m203", "m204", "m205", "m206", "m207","m208",
      "m236","m235","m234","m233","m232","m231","m230","m229",
      "m237","m238","m239","m240","m241","m242","m243",
      "m270","m269","m268","m267","m266","m265","m264","m263",
    ],
    TabBut22: [
      "m209", "m210", "m211", "m212", "m214", "m215", "m216", "m217", "m218", "m219",
      "m228", "m227", "m226", "m225", "m224", "m223", "m222", "m221", "m220",
      "m244", "m245", "m246", "m247", "m248", "m250", "m251", "m252",
      "m262", "m261", "m260", "m259", "m258", "m257", "m256", "m255", "m254",
    ],
  };

  const ids = Object.keys(apiData.data).filter(key => /^m\d+/.test(key));

  ids.forEach((key)=>{
      // console.log(key, apiData.data[key])
      const value = apiData.data[key];
      const button = {
          id:key,
          label:key.replace('m',''),
          hasPlan: value ===1,
          hasError: false,
      }
      for (const [tab, idList] of Object.entries(tabGroups)) {
          if (idList.includes(key)) {
            buttonConfig[tab].push(button);
          }
        }
  })

  return buttonConfig;
};
