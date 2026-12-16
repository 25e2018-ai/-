const form = document.getElementById("gomiForm");
const typeInput = document.getElementById("gomiType");
const dayInput = document.getElementById("gomiDay");
const memoInput = document.getElementById("gomiMemo");
const editId = document.getElementById("editId");

const gomiList = document.getElementById("gomiList");
const todayList = document.getElementById("todayList");
const weekList = document.getElementById("weekList");

const searchInput = document.getElementById("searchInput");
const filterDay = document.getElementById("filterDay");

const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelBtn");

// 曜日の順番
const days = [
    "月曜日",
    "火曜日",
    "水曜日",
    "木曜日",
    "金曜日",
    "土曜日",
    "日曜日"
];

// 保存したデータを読み込む
let gomiData = [];

try {
    gomiData = JSON.parse(
        localStorage.getItem("gomiData") || "[]"
    );

    if (!Array.isArray(gomiData)) {
        gomiData = [];
    }
} catch (error) {
    gomiData = [];
}

// データを保存する
function saveData() {
    localStorage.setItem(
        "gomiData",
        JSON.stringify(gomiData)
    );
}

// 今日の曜日を取得する
function getToday() {
    const date = new Date();
    return days[(date.getDay() + 6) % 7];
}

// 今日の日付を表示する
function showDate() {
    const date = new Date();

    document.getElementById("todayDate").textContent =
        date.getFullYear() + "年" +
        (date.getMonth() + 1) + "月" +
        date.getDate() + "日 " +
        getToday();
}

// ゴミの情報を登録・更新する
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const type = typeInput.value.trim();
    const day = dayInput.value;
    const memo = memoInput.value.trim();

    if (!type || !day) {
        alert("ゴミの種類と曜日を入力してください。");
        return;
    }

    if (type.length > 20 || memo.length > 50) {
        alert("入力できる文字数を確認してください。");
        return;
    }

    if (editId.value) {
        const item = gomiData.find(
            data => data.id === editId.value
        );

        if (item) {
            item.type = type;
            item.day = day;
            item.memo = memo;
        }

        alert("情報を更新しました。");

    } else {
        const newItem = {
            id: Date.now().toString() +
                Math.random().toString(36).slice(2),
            type: type,
            day: day,
            memo: memo
        };

        gomiData.push(newItem);

        alert("ゴミの情報を登録しました。");
    }

    saveData();
    form.reset();
    resetForm();
    displayAll();
});

// ゴミの一覧を表示する
function displayGomi() {
    gomiList.innerHTML = "";

    const keyword = searchInput.value.trim().toLowerCase();
    const selectedDay = filterDay.value;

    const filtered = gomiData.filter(item => {
        const matchType =
            item.type.toLowerCase().includes(keyword);

        const matchDay =
            selectedDay === "" || item.day === selectedDay;

        return matchType && matchDay;
    });

    if (filtered.length === 0) {
        gomiList.innerHTML =
            '<p class="empty">ゴミの情報がありません。</p>';
        return;
    }

    filtered.sort((a, b) =>
        days.indexOf(a.day) - days.indexOf(b.day)
    );

    filtered.forEach(item => {
        const card = document.createElement("div");
        card.className = "gomi-card";

        const title = document.createElement("h3");
        title.textContent = "🗑️ " + item.type;

        const day = document.createElement("p");
        day.textContent = "曜日：" + item.day;

        const memo = document.createElement("p");
        memo.textContent = "メモ：" + (item.memo || "なし");

        const editButton = document.createElement("button");
        editButton.textContent = "編集";
        editButton.className = "edit-btn";
        editButton.addEventListener("click", () => {
            editGomi(item.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "削除";
        deleteButton.className = "delete-btn";
        deleteButton.addEventListener("click", () => {
            deleteGomi(item.id);
        });

        card.append(
            title,
            day,
            memo,
            editButton,
            deleteButton
        );

        gomiList.appendChild(card);
    });
}

// 今日のゴミ出し予定を表示する
function displayToday() {
    todayList.innerHTML = "";

    const today = getToday();

    const todayData = gomiData.filter(
        item => item.day === today
    );

    if (todayData.length === 0) {
        todayList.innerHTML =
            '<p class="empty">今日はゴミ出しの予定がありません。</p>';
        return;
    }

    todayData.forEach(item => {
        const card = document.createElement("div");
        card.className = "today-card";

        const title = document.createElement("h3");
        title.textContent = "🗑️ " + item.type;

        const memo = document.createElement("p");
        memo.textContent = "メモ：" + (item.memo || "なし");

        card.append(title, memo);
        todayList.appendChild(card);
    });
}

// 今週のゴミ出し予定を表示する
function displayWeek() {
    weekList.innerHTML = "";

    days.forEach(day => {
        const dayData = gomiData.filter(
            item => item.day === day
        );

        const area = document.createElement("div");
        area.className = "week-day";

        const title = document.createElement("h3");
        title.textContent = "📅 " + day;

        area.appendChild(title);

        if (dayData.length === 0) {
            const empty = document.createElement("p");
            empty.textContent = "予定なし";
            area.appendChild(empty);
        } else {
            dayData.forEach(item => {
                const info = document.createElement("p");
                info.textContent =
                    "🗑️ " + item.type +
                    (item.memo ? "（" + item.memo + "）" : "");

                area.appendChild(info);
            });
        }

        weekList.appendChild(area);
    });
}

// 編集する
function editGomi(id) {
    const item = gomiData.find(
        data => data.id === id
    );

    if (!item) return;

    editId.value = item.id;
    typeInput.value = item.type;
    dayInput.value = item.day;
    memoInput.value = item.memo;

    saveBtn.textContent = "更新する";
    cancelBtn.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// 削除する
function deleteGomi(id) {
    const result = confirm(
        "本当に削除しますか？"
    );

    if (!result) return;

    gomiData = gomiData.filter(
        item => item.id !== id
    );

    saveData();
    displayAll();

    if (editId.value === id) {
        form.reset();
        resetForm();
    }

    alert("削除しました。");
}

// 編集をキャンセルする
function resetForm() {
    editId.value = "";
    saveBtn.textContent = "登録する";
    cancelBtn.hidden = true;
}

cancelBtn.addEventListener("click", function() {
    form.reset();
    resetForm();
});

// 検索する
searchInput.addEventListener("input", displayGomi);

// 曜日で絞り込む
filterDay.addEventListener("change", displayGomi);

// すべての画面を更新する
function displayAll() {
    showDate();
    displayToday();
    displayWeek();
    displayGomi();
}

// 最初に画面を表示する
displayAll();