// 제목 변경
const title = document.getElementById("title");
title.textContent = "😎 루루 대시보드";

// 현재 시간 표시
function updateClock() {
    const now = new Date();

    const date = now.toLocaleDateString("ko-KR", {
        year: "numeric",
        month: "long",
        day: "numeric",
        weekday: "long"
    });

    const time = now.toLocaleTimeString("ko-KR");

    document.getElementById("clock").textContent =
        `${date} | ${time}`;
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


function renderNotices() {
  noticeList.innerHTML = "";

  notices.forEach((notice, index) => {
    const item = document.createElement("div");
    item.className =
      "notice" +
      (notice.urgent ? " urgent" : "") +
      (index >= 3 ? " extra" : "");

    item.textContent = `${notice.icon} ${notice.text}`;
    noticeList.appendChild(item);
  });

  noticeCount.textContent = `${notices.length}건`;
}

noticeToggle.addEventListener("click", () => {
  noticeList.classList.toggle("collapsed");

  noticeToggle.textContent =
    noticeList.classList.contains("collapsed")
      ? "▼ 전체 알림 보기"
      : "▲ 알림 접기";
});

renderNotices();