console.log(" virtualGrid loaded");

window.VirtualGrid = function(container){

  function createPost(post){

    const div = document.createElement("div");
    div.className = "post";

    const img = new Image();

    img.loading = "lazy";
    img.decoding = "async";

    img.src =
      post.image_url ||
      "https://via.placeholder.com/300";

    img.onerror = () => {
      img.src =
        "https://via.placeholder.com/300";
    };

    div.appendChild(img);

    return div;
  }

  function setData(list){

    const data = list || [];

    container.innerHTML = "";

    if(!data.length){

      container.innerHTML = `
        <div style="
          grid-column:1/-1;
          text-align:center;
          padding:40px 0;
          color:#888;
        ">
          No Posts Yet
        </div>
      `;

      return;
    }

    const frag =
      document.createDocumentFragment();

    data.forEach(post => {
      frag.appendChild(
        createPost(post)
      );
    });

    container.appendChild(frag);
  }

  return {
    setData
  };
};

window.addEventListener(
  "error",
  e => {
    console.log(
      " ERROR:",
      e.filename,
      e.message
    );
  }
);