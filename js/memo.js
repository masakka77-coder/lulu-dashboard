const MEMO_STORAGE_KEY = "luluMemos";
const board = document.getElementById("memo-board");
const textInput = document.getElementById("memo-text");

function loadMemos() { try { const value = JSON.parse(localStorage.getItem(MEMO_STORAGE_KEY) || "[]"); return Array.isArray(value) ? value : []; } catch (error) { console.warn("메모를 불러오지 못했습니다.", error); return []; } }
function saveMemos(memos) { localStorage.setItem(MEMO_STORAGE_KEY, JSON.stringify(memos)); }
function selectedColor() { return document.querySelector('input[name="memo-color"]:checked').value; }
function updateMemo(id, changes) { saveMemos(loadMemos().map((memo) => memo.id === id ? { ...memo, ...changes, updatedAt: new Date().toISOString() } : memo)); renderMemos(); }

function renderMemos() {
  const memos = loadMemos().sort((a, b) => Number(b.pinned) - Number(a.pinned) || new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
  document.getElementById("memo-count").textContent = `${memos.length}개의 메모`; board.innerHTML = "";
  if (!memos.length) { board.innerHTML = '<div class="memo-board-empty"><img src="assets/lulu_cat_png_set/cat_sleep.png" alt=""><strong>아직 붙어 있는 메모가 없어요.</strong><span>위 입력창에서 첫 메모를 남겨보세요.</span></div>'; return; }
  memos.forEach((memo) => {
    const card = document.createElement("article"); card.className = `full-memo ${memo.color || "yellow"}${memo.pinned ? " pinned" : ""}`;
    const pin = document.createElement("button"); pin.type = "button"; pin.className = "memo-pin"; pin.textContent = memo.pinned ? "핀 해제" : "핀 고정";
    const textarea = document.createElement("textarea"); textarea.maxLength = 500; textarea.value = memo.text; textarea.setAttribute("aria-label", "메모 내용");
    const footer = document.createElement("footer"); const date = document.createElement("time"); date.textContent = new Date(memo.updatedAt || memo.createdAt).toLocaleString("ko-KR", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
    const save = document.createElement("button"); save.type = "button"; save.textContent = "수정 저장"; const remove = document.createElement("button"); remove.type = "button"; remove.className = "delete-memo"; remove.textContent = "삭제";
    pin.addEventListener("click", () => updateMemo(memo.id, { pinned: !memo.pinned })); save.addEventListener("click", () => { const text = textarea.value.trim(); if (text) updateMemo(memo.id, { text }); }); remove.addEventListener("click", () => { if (confirm("이 메모를 삭제할까요?")) { saveMemos(loadMemos().filter((item) => item.id !== memo.id)); renderMemos(); } });
    footer.append(date, save, remove); card.append(pin, textarea, footer); board.appendChild(card);
  });
}
document.getElementById("add-memo").addEventListener("click", () => { const text = textInput.value.trim(); if (!text) return; const memos = loadMemos(); memos.unshift({ id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`, text, color: selectedColor(), pinned: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }); saveMemos(memos); textInput.value = ""; renderMemos(); });
textInput.addEventListener("keydown", (event) => { if ((event.ctrlKey || event.metaKey) && event.key === "Enter") document.getElementById("add-memo").click(); });
renderMemos();
