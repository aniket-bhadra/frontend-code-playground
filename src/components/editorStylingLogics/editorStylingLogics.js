export const marginBottmFinder = (displayIcon) => {
  if (displayIcon === "/") {
    return "5px";
  } else if (displayIcon === "*") {
    return "4px";
  } else {
    return "5px";
  }
};

export const backgroundColorFinder = (displayIcon) => {
  if (displayIcon === "/") {
    return "#ff3c41";
  } else if (displayIcon === "*") {
    return "#0ebeff";
  } else {
    return "#fcd000";
  }
};


export const fontFinder = (displayIcon) => {
    if (displayIcon === "/") {
      return "15.9px";
    } else if (displayIcon === "*") {
      return "15px";
    } else {
      return "14px";
    }
  };

  export const paddingTopFinder = (displayIcon) => {
    if (displayIcon === "/") {
      return "2.2px";
    } else if (displayIcon === "*") {
      return "3.2px";
    } else {
      return "3.2px";
    }
  };
