const CALENDAR_STORAGE_KEY = "luluCalendarEvents";
const MEMO_STORAGE_KEY = "luluMemos";
const themeButton = document.getElementById("theme-button");
const noticeToggle = document.getElementById("notice-toggle");
const noticeList = document.getElementById("notice-list");
const noticeCount = document.getElementById("notice-count");

const notices = [
  { text: "협곡전투 신청 미완료 2/3", icon: "⚠", urgent: true },
  { text: "23:00 곰사냥", icon: "●" },
  { text: "부산 날씨 확인", icon: "○" },
  { text: "오늘 출석 체크", icon: "✓" },
  { text: "무기공장 참여 확인", icon: "◇" },
  { text: "담당자 DM 확인", icon: "□" }
];

function readJson(key, fallback = []) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
    return Array.isArray(value) ? value : fallback;
  } catch (error) {
    console.warn(`${key} 데이터를 읽지 못했습니다.`, error);
    return fallback;
  }
}

function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function updateClock() {
  const now = new Date();
  document.querySelector(".date-part").textContent = now.toLocaleDateString("ko-KR", { year: "numeric", month: "2-digit", day: "2-digit", weekday: "short" });
  document.querySelector(".time-part").textContent = now.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function applyTheme(dark) {
  document.body.classList.toggle("dark-mode", dark);
  themeButton.textContent = dark ? "☀ 라이트모드" : "☾ 다크모드";
}

themeButton.addEventListener("click", () => {
  const dark = !document.body.classList.contains("dark-mode");
  applyTheme(dark);
  localStorage.setItem("luluTheme", dark ? "dark" : "light");
});

function todayCalendarNotices() {
  const today = localDateKey();
  return readJson(CALENDAR_STORAGE_KEY)
    .filter((event) => event.date === today)
    .sort((a, b) => (a.time || "23:59").localeCompare(b.time || "23:59"))
    .map((event) => ({ icon: "▣", text: `${event.time ? `${event.time} ` : ""}${event.title}`, calendar: true }));
}

function renderNotices() {
  const allNotices = [notices[0], ...todayCalendarNotices(), ...notices.slice(1)];
  noticeList.innerHTML = "";
  allNotices.forEach((notice, index) => {
    const item = document.createElement("div");
    item.className = `notice${notice.urgent ? " urgent" : ""}${notice.calendar ? " calendar-notice" : ""}${index >= 3 ? " extra" : ""}`;
    item.textContent = `${notice.icon} ${notice.text}`;
    noticeList.appendChild(item);
  });
  noticeCount.textContent = `${allNotices.length}건`;
}

noticeToggle.addEventListener("click", () => {
  noticeList.classList.toggle("collapsed");
  noticeToggle.textContent = noticeList.classList.contains("collapsed") ? "전체 보기" : "접기";
});

async function updateWeather() {
  try {
    const response = await fetch("https://api.open-meteo.com/v1/forecast?latitude=35.1796&longitude=129.0756&current=temperature_2m,weather_code&timezone=Asia%2FSeoul");
    if (!response.ok) throw new Error("weather request failed");
    const data = await response.json();
    const labels = { 0: "맑음", 1: "대체로 맑음", 2: "구름 조금", 3: "흐림", 45: "안개", 48: "안개", 51: "이슬비", 53: "이슬비", 55: "강한 이슬비", 61: "약한 비", 63: "비", 65: "강한 비", 80: "소나기", 81: "소나기", 82: "강한 소나기", 95: "뇌우" };
    const text = `부산 ${data.current.temperature_2m}°C · ${labels[data.current.weather_code] || "날씨 확인"}`;
    notices[2] = { icon: "○", text };
    document.getElementById("footer-weather").textContent = text;
  } catch (error) {
    notices[2] = { icon: "!", text: "부산 날씨 불러오기 실패" };
    document.getElementById("footer-weather").textContent = "부산 날씨 확인 필요";
  }
  renderNotices();
}

function renderRewards() {
  const items = [
    ["동백전", Number(localStorage.getItem("dongbaek")) || 0, "사용 가능 금액"],
    ["영끌 리워드", Number(localStorage.getItem("youngkkeul")) || 0, "누적 적립 포인트"],
    ["캐시모어", Number(localStorage.getItem("cashmore")) || 0, "사용 가능 포인트"]
  ];
  document.getElementById("reward-summary").innerHTML = items.map(([name, value, label], index) => `<div class="reward-row reward-${index}"><span><b>${name}</b><small>${label}</small></span><strong>${value.toLocaleString()}${index ? "P" : "원"}</strong></div>`).join("");
}

let miniView = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
function renderMiniCalendar() {
  const grid = document.getElementById("mini-calendar");
  const year = miniView.getFullYear();
  const month = miniView.getMonth();
  document.getElementById("mini-month-title").textContent = `${year}년 ${month + 1}월`;
  grid.innerHTML = "";
  const start = new Date(year, month, 1 - new Date(year, month, 1).getDay());
  const eventDates = new Set(readJson(CALENDAR_STORAGE_KEY).map((event) => event.date));
  for (let index = 0; index < 42; index += 1) {
    const date = new Date(start); date.setDate(start.getDate() + index);
    const link = document.createElement("a");
    const key = localDateKey(date);
    link.href = `calendar.html?date=${key}`;
    link.textContent = date.getDate();
    if (date.getMonth() !== month) link.classList.add("outside");
    if (key === localDateKey()) link.classList.add("today");
    if (eventDates.has(key)) link.classList.add("has-event");
    grid.appendChild(link);
  }
}
document.getElementById("mini-prev").addEventListener("click", () => { miniView = new Date(miniView.getFullYear(), miniView.getMonth() - 1, 1); renderMiniCalendar(); });
document.getElementById("mini-next").addEventListener("click", () => { miniView = new Date(miniView.getFullYear(), miniView.getMonth() + 1, 1); renderMiniCalendar(); });

function renderDday() {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const candidates = readJson(CALENDAR_STORAGE_KEY).filter((event) => event.isDday).map((event) => ({ ...event, parsed: new Date(`${event.date}T00:00:00`) })).filter((event) => !Number.isNaN(event.parsed.getTime())).sort((a, b) => a.parsed - b.parsed);
  const chosen = candidates.find((event) => event.parsed >= today) || candidates[candidates.length - 1];
  if (!chosen) return;
  const days = Math.round((chosen.parsed - today) / 86400000);
  document.getElementById("dday-count").textContent = days === 0 ? "D-Day" : days > 0 ? `D-${days}` : `D+${Math.abs(days)}`;
  document.getElementById("dday-title").textContent = chosen.title;
  document.getElementById("dday-date").textContent = chosen.parsed.toLocaleDateString("ko-KR", { year: "numeric", month: "2-digit", day: "2-digit", weekday: "short" });
  document.getElementById("dday-memo").textContent = chosen.memo || "기억해둘 중요한 일정이에요.";
  document.getElementById("dday-link").href = `calendar.html?date=${chosen.date}`;
}

function saveMemo(text) {
  const memos = readJson(MEMO_STORAGE_KEY);
  memos.unshift({ id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`, text, color: ["yellow", "green", "pink", "purple"][memos.length % 4], pinned: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  localStorage.setItem(MEMO_STORAGE_KEY, JSON.stringify(memos));
  renderMemoPreview();
}

function renderMemoPreview() {
  const wrap = document.getElementById("memo-preview");
  const memos = readJson(MEMO_STORAGE_KEY).sort((a, b) => Number(b.pinned) - Number(a.pinned) || new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)).slice(0, 3);
  if (!memos.length) {
    const demos = [
      { text: "아침에 약 챙기기\n(비타민, 유산균)", color: "yellow" },
      { text: "오늘 할 일\n- 자활 서류 정리\n- 장보기 리스트\n- 대시보드 작업", color: "green" },
      { text: "저녁 메뉴\n냉면 or 부대찌개? 😊", color: "pink" }
    ];
    wrap.innerHTML = demos.map((memo) => `<div class="memo-note demo ${memo.color}"><p>${memo.text.replace(/\n/g, "<br>")}</p><small>${new Date().toLocaleDateString("ko-KR", { month: "2-digit", day: "2-digit" })}</small></div>`).join("");
    return;
  }
  wrap.innerHTML = "";
  memos.forEach((memo) => {
    const note = document.createElement("div");
    note.className = `memo-note ${memo.color || "yellow"}`;
    const text = document.createElement("p"); text.textContent = memo.text;
    const date = document.createElement("small"); date.textContent = new Date(memo.updatedAt || memo.createdAt).toLocaleDateString("ko-KR", { month: "2-digit", day: "2-digit" });
    const remove = document.createElement("button"); remove.type = "button"; remove.textContent = "×"; remove.setAttribute("aria-label", "메모 삭제");
    remove.addEventListener("click", () => { localStorage.setItem(MEMO_STORAGE_KEY, JSON.stringify(readJson(MEMO_STORAGE_KEY).filter((item) => item.id !== memo.id))); renderMemoPreview(); });
    note.append(remove, text, date); wrap.appendChild(note);
  });
}

document.getElementById("quick-memo-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.getElementById("quick-memo-input");
  const text = input.value.trim();
  if (!text) return;
  saveMemo(text); input.value = "";
});


function renderWorkPreview() {
  const records = readJson("luluWorkRecords");
  const now = new Date();
  const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-`;
  const month = records.filter((record) => String(record.date || "").startsWith(ym)).sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  const total = month.reduce((sum, record) => sum + (Number(record.actualPay ?? record.net ?? record.gross ?? 0) || 0), 0);
  const days = new Set(month.map((record) => record.date).filter(Boolean)).size;
  const latest = month.find((record) => String(record.memo || "").trim()) || month[0];
  const payEl = document.getElementById("home-work-pay");
  const daysEl = document.getElementById("home-work-days");
  const countEl = document.getElementById("home-work-count");
  const noteEl = document.getElementById("home-work-note");
  if (!payEl || !daysEl || !countEl || !noteEl) return;
  payEl.textContent = `${Math.round(total).toLocaleString()}원`;
  daysEl.textContent = `${days}일`;
  countEl.textContent = `${month.length}건`;
  if (latest) {
    const shortDate = String(latest.date || "").slice(5).replace("-", ".");
    const memo = String(latest.memo || "").trim();
    noteEl.textContent = `${shortDate}${memo ? ` · ${memo}` : " · 근무 기록"}`;
  } else {
    noteEl.textContent = "아직 기록된 근무 메모가 없어요.";
  }
}

updateClock();
setInterval(updateClock, 1000);
applyTheme(localStorage.getItem("luluTheme") === "dark");
renderNotices();
updateWeather();
renderRewards();
renderMiniCalendar();
renderDday();
renderMemoPreview();
renderWorkPreview();
