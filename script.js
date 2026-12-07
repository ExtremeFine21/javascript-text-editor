const editor = document.querySelector('#editor');
let savedRange = null;
// Зберігаємо виділення, щоб панель не втрачала вибраний текст.
document.addEventListener('selectionchange', () => {
  const s = window.getSelection();
  if (s.rangeCount && editor.contains(s.getRangeAt(0).commonAncestorContainer)) {
    savedRange = s.getRangeAt(0).cloneRange();
  }
});
function restore() {
  editor.focus();
  const s = window.getSelection();
  if (savedRange && editor.contains(savedRange.commonAncestorContainer)) {
    s.removeAllRanges(); s.addRange(savedRange);
  }
  return s;
}
// Виконуємо команди форматування виділеного тексту.
function format(command, value = null) {
  restore();
  document.execCommand(command, false, value);
  update();
}
document.querySelectorAll('.toolbar button').forEach(button => {
  button.addEventListener('mousedown', e => e.preventDefault());
  button.addEventListener('click', () => {
    if (button.dataset.cmd) format(button.dataset.cmd);
    else {
      const s = restore();
      if (!s.rangeCount || s.isCollapsed) return;
      const range = s.getRangeAt(0);
      // Змінюємо регістр текстових вузлів, зберігаючи оформлення.
      const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) if (range.intersectsNode(walker.currentNode)) nodes.push(walker.currentNode);
      nodes.forEach(node => {
        const start = node === range.startContainer ? range.startOffset : 0;
        const end = node === range.endContainer ? range.endOffset : node.length;
        const part = node.data.slice(start,end);
        node.replaceData(start,end-start,button.dataset.case === 'upper' ? part.toLocaleUpperCase('uk') : part.toLocaleLowerCase('uk'));
      });
      update();
    }
  });
});
document.querySelector('#font').addEventListener('change', e => format('fontName',e.target.value));
document.querySelector('#size').addEventListener('change', e => format('fontSize',e.target.value));
document.querySelector('#color').addEventListener('change', e => format('foreColor',e.target.value));
function update() {
  const text = editor.innerText.trim();
  document.querySelector('#count').textContent = `Слів: ${text ? text.split(/\s+/).length : 0} · Символів: ${text.length}`;
}
editor.addEventListener('input',update);
update();
