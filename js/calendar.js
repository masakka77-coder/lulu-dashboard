const STORAGE_KEY = "luluCalendarEvents";
const grid = document.getElementById("calendar-grid");
const monthTitle = document.getElementById("month-title");
const selectedDateTitle = document.getElementById("selected-date-title");
const selectedCount = document.getElementById("selected-count");
const eventList = document.getElementById("event-list");
const dialog = document.getElementById("event-dialog");
const form = document.getElementById("event-form");
const deleteButton = document.getElementById("delete-event");

let events = loadEvents();
const requestedDate = new URLSearchParams(location.search).get("date");
const validRequestedDate = /^\d{4}-\d{2}-\d{2}$/.test(requestedDate || "") ? requestedDate : null;
let selectedDate = validRequestedDate || toDateKey(new Date());
const initialDate = parseDateKey(selectedDate);
let viewDate = new Date(initialDate.getFullYear(), initialDate.getMonth(), 1);

function toDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function parseDateKey(key) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function loadEvents() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch (error) {
    console.warn("저장된 일정을 읽지 못해 빈 목록으로 시작합니다.", error);
    return [];
  }
}

function saveEvents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
}

function renderCalendar() {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  monthTitle.textContent = `${year}년 ${month + 1}월`;
  grid.innerHTML = "";

  const firstDay = new Date(year, month, 1);
  const gridStart = new Date(year, month, 1 - firstDay.getDay());

  for (let index = 0; index < 42; index += 1) {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);
    const key = toDateKey(date);
    const dayEvents = events
      .filter((event) => event.date === key)
      .sort(sortEvents);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "calendar-day";
    button.dataset.date = key;
    button.setAttribute("role", "gridcell");
    if (date.getMonth() !== month) button.classList.add("outside-month");
    if (key === toDateKey(new Date())) button.classList.add("today");
    if (key === selectedDate) button.classList.add("selected");

    const number = document.createElement("span");
    number.className = "day-number";
    number.textContent = date.getDate();
    button.appendChild(number);

    dayEvents.slice(0, 2).forEach((event) => {
      const label = document.createElement("span");
      label.className = "day-event-label";
      label.textContent = event.title;
      button.appendChild(label);
    });
    if (dayEvents.length > 2) {
      const more = document.createElement("span");
      more.className = "more-events";
      more.textContent = `+${dayEvents.length - 2}`;
      button.appendChild(more);
    }

    button.addEventListener("click", () => {
      selectedDate = key;
      if (date.getMonth() !== month) viewDate = new Date(date.getFullYear(), date.getMonth(), 1);
      renderAll();
    });
    grid.appendChild(button);
  }
}

function sortEvents(a, b) {
  return (a.time || "23:59").localeCompare(b.time || "23:59") || a.title.localeCompare(b.title, "ko");
}

function renderDayPanel() {
  const date = parseDateKey(selectedDate);
  selectedDateTitle.textContent = date.toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "short" });
  const dayEvents = events.filter((event) => event.date === selectedDate).sort(sortEvents);
  selectedCount.textContent = `${dayEvents.length}건`;
  eventList.innerHTML = "";

  if (!dayEvents.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.innerHTML = '<img src="assets/lulu_cat_png_set/cat_sleep_chick.png" alt=""><p>등록된 일정이 없어요.<br>느긋한 하루도 훌륭한 일정!</p>';
    eventList.appendChild(empty);
    return;
  }

  dayEvents.forEach((event) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "event-item";
    const time = document.createElement("span");
    time.className = "event-time";
    time.textContent = event.time || "종일";
    const content = document.createElement("span");
    content.className = "event-content";
    const title = document.createElement("strong");
    title.textContent = event.title;
    if (event.isDday) {
      const badge = document.createElement("em");
      badge.className = "dday-event-badge";
      badge.textContent = "D-Day";
      title.appendChild(badge);
    }
    content.appendChild(title);
    if (event.memo) {
      const memo = document.createElement("small");
      memo.textContent = event.memo;
      content.appendChild(memo);
    }
    const edit = document.createElement("span");
    edit.className = "edit-mark";
    edit.textContent = "⋯";
    item.append(time, content, edit);
    item.addEventListener("click", () => openEventDialog(event));
    eventList.appendChild(item);
  });
}

function renderAll() {
  renderCalendar();
  renderDayPanel();
}

function openEventDialog(event = null) {
  form.reset();
  document.getElementById("event-id").value = event?.id || "";
  document.getElementById("event-date").value = event?.date || selectedDate;
  document.getElementById("event-time").value = event?.time || "";
  document.getElementById("event-title").value = event?.title || "";
  document.getElementById("event-memo").value = event?.memo || "";
  document.getElementById("event-dday").checked = Boolean(event?.isDday);
  document.getElementById("dialog-title").textContent = event ? "일정 수정" : "일정 등록";
  deleteButton.hidden = !event;
  dialog.showModal();
  requestAnimationFrame(() => document.getElementById("event-title").focus());
}

function closeDialog() {
  dialog.close();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const id = document.getElementById("event-id").value;
  const savedEvent = {
    id: id || (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`),
    date: document.getElementById("event-date").value,
    time: document.getElementById("event-time").value,
    title: document.getElementById("event-title").value.trim(),
    memo: document.getElementById("event-memo").value.trim(),
    isDday: document.getElementById("event-dday").checked
  };
  if (!savedEvent.title || !savedEvent.date) return;
  events = id ? events.map((item) => item.id === id ? savedEvent : item) : [...events, savedEvent];
  selectedDate = savedEvent.date;
  const selected = parseDateKey(selectedDate);
  viewDate = new Date(selected.getFullYear(), selected.getMonth(), 1);
  saveEvents();
  closeDialog();
  renderAll();
});

deleteButton.addEventListener("click", () => {
  const id = document.getElementById("event-id").value;
  if (!id || !confirm("이 일정을 삭제할까요?")) return;
  events = events.filter((event) => event.id !== id);
  saveEvents();
  closeDialog();
  renderAll();
});

document.getElementById("prev-month").addEventListener("click", () => {
  viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1);
  renderCalendar();
});
document.getElementById("next-month").addEventListener("click", () => {
  viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1);
  renderCalendar();
});
document.getElementById("today-button").addEventListener("click", () => {
  const today = new Date();
  selectedDate = toDateKey(today);
  viewDate = new Date(today.getFullYear(), today.getMonth(), 1);
  renderAll();
});
document.getElementById("add-event-top").addEventListener("click", () => openEventDialog());
document.getElementById("add-event-empty").addEventListener("click", () => openEventDialog());
document.getElementById("close-dialog").addEventListener("click", closeDialog);
document.getElementById("cancel-dialog").addEventListener("click", closeDialog);
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) closeDialog();
});

renderAll();
