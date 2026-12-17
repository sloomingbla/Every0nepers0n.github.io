const scenes = {
  sunset: "A rabbit-eared explorer runs beneath an enormous amber sun in Planet Frontier.",
  planet: "Jetpacking along a mountain ridge in Planet Frontier.",
  valley: "Overlooking a valley of violet hills in Planet Frontier."
};
const clips = {
  planet: ["Planet Frontier", "Just over a month of solo development. You can walk all the way around any planet in the game, even if it takes days!",
    [[0,"World map"],[4.5,"Mountain view"],[10.4,"Grapple"],[18,"Harvest"],[22.4,"Wildlife"],[30.3,"Combat"],[33,"Chasing the sunrise"]]],
  flight: ["Airplane Simulator", "I built almost the entire flight system. The camera is what gives the airliner its weight when it banks.",
    [[0,"City pass"],[5.1,"Airliner"],[12.5,"Jet roll"]]],
  tycoon: ["Criminal Tycoon", "My first job here was keeping the cars upright. The gadgets came later.",
    [[0,"Handling"],[3.9,"Customization"],[7.5,"Radar"],[14.3,"Attack drone"],[20.8,"Airstrike"]]],
  garden: ["Garden Frontier", "Each plant grows from basic shapes. Its cosmetic traits stack, so you can switch them on and off individually and see how they change the way it moves.",
    [[0,"Generation"],[2.9,"3D previews"],[5.5,"Plant animation"],[16,"Cosmetic toggles"],[19.4,"Traits"],[23.2,"Dynamic trait bonuses"],[26.8,"Full garden"]]],
  space: ["Space Frontier", "The game that started it all. I released Space Frontier over 10 years ago, and I’m still building planets.",
    [[0,"Flight"],[3.5,"Pink forest"],[6.3,"Inventory"],[10.45,"Weapon upgrades"],[15,"Encounter"],[18.6,"Orbit"],[22.94,"Green planet"]]]
};
const chapters = document.querySelector("#chapters");
function addChapters(video, marks) {
  const buttons = marks.map(([start, label]) => {
    const button = document.createElement("button");
    button.textContent = label;
    button.onclick = () => {
      video.currentTime = start + .02;
      video.play().catch(() => {});
    };
    return button;
  });
  chapters.replaceChildren(...buttons);
  let current;
  function highlight() {
    let index = 0;
    while (index + 1 < marks.length && video.currentTime >= marks[index + 1][0]) index++;
    if (current === buttons[index]) return;
    current?.removeAttribute("aria-current");
    current = buttons[index];
    current.setAttribute("aria-current","true");
  }
  video.ontimeupdate = highlight;
  video.onseeking = highlight;
  highlight();
}
const backdrop = document.querySelector("#backdrop");
document.querySelector("#copy-email").onclick = () => copyContact(".email", "Email address");
document.querySelector("#discord").onclick = () => copyContact("#discord b", "Discord username");
async function copyContact(selector, label) {
  const feedback = document.querySelector("#copy-status");
  const username = document.querySelector(selector);
  try {
    await navigator.clipboard.writeText(username.textContent.trim());
    feedback.textContent = label + " copied";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(username);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    feedback.textContent = "Copy the selected " + label.toLowerCase();
  }
};
document.querySelectorAll("[data-scene]").forEach(btn => {
  btn.onclick = () => {
    const key = btn.dataset.scene;
    document.querySelector("#scenes [aria-pressed=true]").setAttribute("aria-pressed","false");
    btn.setAttribute("aria-pressed","true");
    backdrop.src = btn.querySelector("img").src;
    backdrop.alt = scenes[key];
  };
});
const modal = document.querySelector("dialog");
const viewer = document.querySelector("#viewer");
const title = document.querySelector("#media-title");
const caption = document.querySelector("#context");
function showMedia(btn) {
  const film = btn.dataset.video;
  const key = film || btn.dataset.photo;
  const element = document.createElement(film ? "video" : "img");
  title.textContent = film ? clips[key][0] : "Planet Frontier";
  caption.textContent = film ? clips[key][1] : btn.querySelector("img").alt;
  if (film) {
    addChapters(element, clips[key][2]);
    element.controls = true;
    element.playsInline = true;
    element.poster = "media/" + key + ".webp";
    element.setAttribute("aria-label",title.textContent + " — silent gameplay");
    element.onerror = () => { caption.textContent = "Video unavailable. Please check your connection and try again."; };
  } else element.alt = caption.textContent;
  element.src = "media/" + key + (film ? ".mp4" : key === "plant" ? ".png" : ".webp");
  viewer.replaceChildren(element);
  modal.showModal();
  if (film) element.play().catch(() => {});
}
document.querySelectorAll("[data-video],[data-photo]").forEach(btn => btn.onclick = () => showMedia(btn));
document.querySelector("#close").onclick = () => modal.close();
modal.addEventListener("close",() => {
  const video = viewer.querySelector("video");
  if (video) video.pause();
  viewer.replaceChildren();
  chapters.replaceChildren();
});
modal.onclick = event => {
  if (event.target !== modal) return;
  const box = modal.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) modal.close();
};
