import React from 'react'

const Tab23 = ({ checkboxState, updateCheckboxState }) => {


  const handleCheckboxChange = (e) => {
    const { id, checked } = e.target;
    const groupMap = {
      T2_3: ["m211", "m212", "m214",'m215'],
      T2_4: ["m219", "m218", "m217", "m216"],
      T2_9: ["m244", "m245", "m246", "m247"],
      T2_12: ["m263", "m264", "m265", "m266"],
      
    };

    if (groupMap[id]){
      updateCheckboxState(prevState =>{
        const newState = {...prevState,[id]:checked};
        groupMap[id].forEach(checkboxId =>{
          newState[checkboxId] = checked;
        })
        return newState;
      })
    } else{
      updateCheckboxState(prevState => {
        const newState = { ...prevState, [id]: checked };
        for (const groupId in groupMap) {
          if (groupMap[groupId].includes(id)) {
            newState[groupId] = groupMap[groupId].every(checkboxId => newState[checkboxId]);
          }
        }
        return newState;
      });
    }
  };


  const renderCheckbox = (id, label) => (
    <div key={id}>
      <input
        type="checkbox"
        id={id}
        checked={checkboxState[id]}
        onChange={handleCheckboxChange}
      />
      <label> {label}</label>
    </div>
  );

  return (
    <div className='w-4/12'>
      <div className="grid grid-cols-5 gap-2 mt-4 py-2  bg-white">
        <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1 ">
          <input
            id="T2_3"
            type="checkbox"
            checked={checkboxState.T2_3}
            onChange={handleCheckboxChange}
          />
          <span> T2.3</span>
        </div>
        {["m211", "m212", "m214", "m215"].map(id => renderCheckbox(id, id.replace('m', '')))}
      </div>

      <div className="grid grid-cols-5 gap-2 mt-4 bg-white py-2">
        <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1">
          <input
            id="T2_4"
            checked={checkboxState.T2_4}
            onChange={handleCheckboxChange}
            type="checkbox"
          />
          <span>T2.4</span>
        </div>
        {["m219", "m218", "m217", "m216"].map(id => renderCheckbox(id, id.replace('m', '')))}
      </div>
      <div className="grid grid-cols-5 gap-2 mt-4 bg-white py-2">
        <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1">
          <input
            id="T2_9"
            checked={checkboxState.T2_9}
            onChange={handleCheckboxChange}
            type="checkbox"
          />
          <span>T2.9</span>
        </div>
        {["m244", "m245", "m246", "m247"].map(id => renderCheckbox(id, id.replace('m', '')))}
      </div>
      <div className="grid grid-cols-5 gap-2 mt-4 bg-white py-2">
        <div className="bg-yellow-400 justify-center flex items-center ml-2 gap-1">
          <input
            id="T2_12"
            checked={checkboxState.T2_12}
            onChange={handleCheckboxChange}
            type="checkbox"
          />
          <span>T2.12</span>
        </div>
        {["m263", "m264", "m265", "m266"].map(id => renderCheckbox(id, id.replace('m', '')))}
      </div>
      </div>
  )
}

export default Tab23
