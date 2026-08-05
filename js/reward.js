const monimoInput = document.getElementById("monimo");
const monimoView = document.getElementById("monimo-view");

const youngkkeulInput = document.getElementById("youngkkeul");
const youngkkeulView = document.getElementById("youngkkeul-view");

const cashmoreInput = document.getElementById("cashmore");
const cashmoreView = document.getElementById("cashmore-view");

const dongbaekInput = document.getElementById("dongbaek");
const dongbaekView = document.getElementById("dongbaek-view");

const total = document.getElementById("total");

function updateReward() {
    const monimoMoney = Number(monimoInput.value) || 0;
    const youngkkeulMoney = Number(youngkkeulInput.value) || 0;
    const cashmoreMoney = Number(cashmoreInput.value) || 0;
    const dongbaekMoney = Number(dongbaekInput.value) || 0;

    monimoView.textContent = monimoMoney.toLocaleString() + "원";
    youngkkeulView.textContent = youngkkeulMoney.toLocaleString() + "원";
    cashmoreView.textContent = cashmoreMoney.toLocaleString() + "원";
    dongbaekView.textContent = dongbaekMoney.toLocaleString() + "원";

    const sum =
        monimoMoney +
        youngkkeulMoney +
        cashmoreMoney +
        dongbaekMoney;

    total.textContent = sum.toLocaleString() + "원";

    // 자동 저장
    localStorage.setItem("monimo", monimoMoney);
    localStorage.setItem("youngkkeul", youngkkeulMoney);
    localStorage.setItem("cashmore", cashmoreMoney);
    localStorage.setItem("dongbaek", dongbaekMoney);
}

// 저장된 값 불러오기
monimoInput.value = localStorage.getItem("monimo") || "";
youngkkeulInput.value = localStorage.getItem("youngkkeul") || "";
cashmoreInput.value = localStorage.getItem("cashmore") || "";
dongbaekInput.value = localStorage.getItem("dongbaek") || "";

updateReward();

monimoInput.addEventListener("input", updateReward);
youngkkeulInput.addEventListener("input", updateReward);
cashmoreInput.addEventListener("input", updateReward);
dongbaekInput.addEventListener("input", updateReward);
const resetBtn = document.getElementById("reset-btn");

resetBtn.addEventListener("click", () => {
    if (!confirm("이번 달 리워드를 모두 초기화할까요?")) return;

    monimoInput.value = "";
    youngkkeulInput.value = "";
    cashmoreInput.value = "";
    dongbaekInput.value = "";

    localStorage.removeItem("monimo");
    localStorage.removeItem("youngkkeul");
    localStorage.removeItem("cashmore");
    localStorage.removeItem("dongbaek");

    updateReward();
});