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