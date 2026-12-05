const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const jitter = (base, spread) => base + Math.random() * spread;

// birthday easter egg: the greeting retypes itself with a few hesitations
export async function playBirthdayTyping(element) {
  await delay(1750);
  const cursor = Object.assign(document.createElement("span"), { className: "hero__cursor" });
  element.replaceChildren(cursor);

  const type = async (text) => {
    for (const char of text) {
      cursor.before(char);
      await delay(jitter(70, 80));
    }
  };
  const erase = async (count) => {
    for (let i = 0; i < count; i++) {
      const node = cursor.previousSibling;
      if (node?.nodeType === Node.TEXT_NODE) {
        node.textContent = node.textContent.slice(0, -1);
        if (!node.textContent) node.remove();
      }
      await delay(jitter(60, 50));
    }
  };

  await type("heydidudi my friend!");
  await delay(jitter(800, 400));
  await erase("friend!".length);
  await delay(jitter(300, 200));
  for (const [detour, hesitation] of [["good lo", 400], ["charmant", 600]]) {
    await type(detour);
    await delay(jitter(hesitation, hesitation / 2));
    await erase(detour.length);
    await delay(jitter(250, 150));
  }
  await type("brilliant friend!");
  await delay(500);
  cursor.remove();
}
