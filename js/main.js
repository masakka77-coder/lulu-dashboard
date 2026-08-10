// 제목 변경


// 현재 시간 표시
function updateClock() {
    const now = new Date();

    const date = now.toLocaleDateString("ko-KR", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        weekday: "short"
    });

    const time = now.toLocaleTimeString("ko-KR", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
    });

    document.querySelector(".date-part").textContent = date;
    document.querySelector(".time-part").textContent = time;
}

// 처음 실행
updateClock();

// 1초마다 갱신
setInterval(updateClock, 1000);
const themeButton = document.getElementById("theme-button");

themeButton.addEventListener("click", function () {
    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {
        themeButton.textContent = "☀️ 라이트모드";
    } else {
        themeButton.textContent = "🌙 다크모드";
    }
});
const noticeToggle = document.getElementById("notice-toggle");
const noticeList = document.getElementById("notice-list");


const notices = [
  { text: "협곡전투 신청 미완료 2/3", icon: "⚠️", urgent: true },
  { text: "23:00 곰사냥", icon: "🐻" },
  { text: "부산 날씨 확인", icon: "☀️" },
  { text: "오늘 출석 체크", icon: "📋" },
  { text: "무기공장 참여 확인", icon: "⚔️" },
  { text: "담당자 DM 확인", icon: "💬" }
];


const noticeCount = document.getElementById("notice-count");

const CALENDAR_STORAGE_KEY = "luluCalendarEvents";

function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getTodayCalendarNotices() {
  try {
    const savedEvents = JSON.parse(localStorage.getItem(CALENDAR_STORAGE_KEY) || "[]");
    const today = getLocalDateKey();

    return savedEvents
      .filter((event) => event.date === today)
      .sort((a, b) => (a.time || "23:59").localeCompare(b.time || "23:59"))
      .map((event) => ({
        icon: "📅",
        text: `${event.time ? `${event.time} ` : ""}${event.title}`,
        calendar: true
      }));
  } catch (error) {
    console.warn("캘린더 일정을 불러오지 못했습니다.", error);
    return [];
  }
}


function renderNotices() {
  noticeList.innerHTML = "";

  const allNotices = [
    notices[0],
    ...getTodayCalendarNotices(),
    ...notices.slice(1)
  ];

  allNotices.forEach((notice, index) => {
    const item = document.createElement("div");
    item.className =
      "notice" +
      (notice.urgent ? " urgent" : "") +
      (index >= 3 ? " extra" : "") +
      (notice.calendar ? " calendar-notice" : "");

    item.textContent = `${notice.icon} ${notice.text}`;
    noticeList.appendChild(item);
  });

  noticeCount.textContent = `${allNotices.length}건`;
}
async function updateWeatherNotice() {
  try {
    const url =
      "https://api.open-meteo.com/v1/forecast" +
      "?latitude=35.1796&longitude=129.0756" +
      "&current=temperature_2m,weather_code" +
      "&timezone=Asia%2FSeoul";

    const response = await fetch(url);
    const data = await response.json();

    const temp = data.current.temperature_2m;
    const code = data.current.weather_code;

    const weatherCodes = {
      0: ["☀️", "맑음"],
      1: ["🌤️", "대체로 맑음"],
      2: ["⛅", "구름 조금"],
      3: ["☁️", "흐림"],
      45: ["🌫️", "안개"],
      48: ["🌫️", "안개"],
      51: ["🌦️", "약한 이슬비"],
      53: ["🌦️", "이슬비"],
      55: ["🌧️", "강한 이슬비"],
      61: ["🌧️", "약한 비"],
      63: ["🌧️", "비"],
      65: ["🌧️", "강한 비"],
      80: ["🌦️", "소나기"],
      81: ["🌦️", "소나기"],
      82: ["⛈️", "강한 소나기"],
      95: ["⛈️", "뇌우"]
    };

    const weather = weatherCodes[code] || ["🌡️", "날씨 확인"];

    notices[2] = {
      icon: weather[0],
      text: `부산 ${temp}°C · ${weather[1]}`
    };

    renderNotices();

  } catch (error) {
    notices[2] = {
      icon: "⚠️",
      text: "부산 날씨 불러오기 실패"
    };

    renderNotices();
  }
}

updateWeatherNotice();
noticeToggle.addEventListener("click", () => {
  noticeList.classList.toggle("collapsed");

  noticeToggle.textContent =
    noticeList.classList.contains("collapsed")
      ? "▼ 전체 알림 보기"
      : "▲ 알림 접기";
});

renderNotices();
