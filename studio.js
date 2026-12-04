for (const close of document.querySelectorAll("[data-close]"))
  close.addEventListener("click", () => close.closest("dialog").close());

const prints = [...document.querySelectorAll(".print")];
const viewer = document.querySelector("#viewer");
let photo = 0;
function showPhoto(index) {
  photo = (index + prints.length) % prints.length;
  const print = prints[photo],
    source = print.querySelector("img");
  const large = document.querySelector("#photo-large");
  large.src = source.dataset.full;
  large.alt = source.alt;
  document.querySelector("#photo-title").textContent =
    print.querySelector("h3").textContent;
  document.querySelector("#photo-story").textContent =
    print.querySelector("p").textContent;
  document
    .querySelector("#photo-credit")
    .replaceChildren(print.querySelector(".credit").cloneNode(true));
}
prints.forEach(
  (print, index) =>
    (print.querySelector("button").onclick = () => {
      showPhoto(index);
      viewer.showModal();
    }),
);
document.querySelector("#prev-photo").onclick = () => showPhoto(photo - 1);
document.querySelector("#next-photo").onclick = () => showPhoto(photo + 1);
viewer.onkeydown = (e) => {
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    e.preventDefault();
    showPhoto(photo + (e.key === "ArrowRight" ? 1 : -1));
  }
};
