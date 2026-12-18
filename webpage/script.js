const input = document.getElementById("input");
const addButton = document.getElementById("add-button");
const list = document.getElementById("list");

function render(items) {
  list.innerHTML = "";

  items.forEach((item) => {
    const li = document.createElement("li");

    const text = document.createElement("span");
    text.textContent = item.title;
    li.appendChild(text);

    const editButton = document.createElement("button");
    editButton.textContent = "แก้ไข";
    editButton.className = "item-button";
    editButton.addEventListener("click", () => {
      const title = prompt("แก้ไขการบ้าน", item.title);
      if (title === null || title.trim() === "") return;

      fetch(`/api/items/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim() })
      }).then(loadItems);
    });
    li.appendChild(editButton);

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "ลบ";
    deleteButton.className = "item-button";
    deleteButton.addEventListener("click", () => {
      fetch(`/api/items/${item.id}`, { method: "DELETE" }).then(loadItems);
    });
    li.appendChild(deleteButton);

    list.appendChild(li);
  });
}

function loadItems() {
  fetch("/api/items")
    .then((response) => response.json())
    .then(render);
}

loadItems();

addButton.addEventListener("click", () => {
  const title = input.value.trim();
  if (title === "") return;

  fetch("/api/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title })
  }).then(() => {
    input.value = "";
    loadItems();
  });
});
