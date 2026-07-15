window.loadCSS = async function(list, options = {}) {

  return Promise.all(list.map(src => {

    return new Promise(res => {

      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = src;

      link.onload = res;
      document.head.appendChild(link);

    });

  }));

};