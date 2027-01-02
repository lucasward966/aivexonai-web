const $ = (s) => document.querySelector(s);
const cities = [
  ["洛杉矶", "美国", "America/Los_Angeles", 34, -118.24],
  ["纽约", "美国", "America/New_York", 40.71, -74],
  ["伦敦", "英国", "Europe/London", 51.51, -0.13],
  ["巴黎", "法国", "Europe/Paris", 48.86, 2.35],
  ["上海", "中国", "Asia/Shanghai", 31.23, 121.47],
  ["东京", "日本", "Asia/Tokyo", 35.68, 139.69],
  ["北京", "中国", "Asia/Shanghai", 39.9, 116.41, "Beijing"],
  ["新德里", "印度", "Asia/Kolkata", 28.61, 77.21, "New Delhi"],
  ["悉尼", "澳大利亚", "Australia/Sydney", -33.87, 151.21],
  ["迪拜", "阿联酋", "Asia/Dubai", 25.2, 55.27],
  ["新加坡", "新加坡", "Asia/Singapore", 1.29, 103.85],
  ["芝加哥", "美国", "America/Chicago", 41.88, -87.63],
  ["UTC", "协调世界时", "UTC", 51.48, 0],
  ["柏林", "德国", "Europe/Berlin", 52.52, 13.4],
  ["丹佛", "美国", "America/Denver", 39.74, -104.99],
  ["首尔", "韩国", "Asia/Seoul", 37.57, 126.98],
  ["香港", "中国", "Asia/Hong_Kong", 22.32, 114.17],
  ["曼谷", "泰国", "Asia/Bangkok", 13.76, 100.5],
  ["旧金山", "美国", "America/Los_Angeles", 37.77, -122.42, "San Francisco"],
  ["多伦多", "加拿大", "America/Toronto", 43.65, -79.38],
  ["伊斯坦布尔", "土耳其", "Europe/Istanbul", 41, 29],
  ["罗马", "意大利", "Europe/Rome", 41.9, 12.5],
  ["圣保罗", "巴西", "America/Sao_Paulo", -23.55, -46.63],
  ["阿姆斯特丹", "荷兰", "Europe/Amsterdam", 52.37, 4.9],
  ["台北", "中国", "Asia/Taipei", 25.03, 121.57],
  ["墨西哥城", "墨西哥", "America/Mexico_City", 19.43, -99.13],
  ["开罗", "埃及", "Africa/Cairo", 30.04, 31.24],
  ["奥克兰", "新西兰", "Pacific/Auckland", -36.85, 174.76],
  ["马德里", "西班牙", "Europe/Madrid", 40.42, -3.7],
  ["雅加达", "印度尼西亚", "Asia/Jakarta", -6.21, 106.85],
];
const formats = cities.map(
  (c) =>
    new Intl.DateTimeFormat("sv-SE", {
      timeZone: c[2],
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }),
);
const local = (i, t) => formats[i].format(t);
const minute = 60000,
  hour = 60 * minute,
  day = 24 * hour;
const stamp = (str) => Date.parse(str.replace(" ", "T") + "Z");
const offset = (i, t) => stamp(local(i, t)) - Math.floor(t / 1000) * 1000;
const pad = (n) => String(n).padStart(2, "0");
const hm = (n) => pad(Math.floor(n / 60)) + ":" + pad(n % 60);
const dateLabel = (d) => {
  const date = new Date(d),
    thursday = new Date(d);
  thursday.setUTCDate(date.getUTCDate() + 3 - ((date.getUTCDay() + 6) % 7));
  const week =
    Math.floor(
      (thursday - Date.UTC(thursday.getUTCFullYear(), 0, 1)) / day / 7,
    ) + 1;
  return (
    date.getUTCFullYear() +
    "年" +
    (date.getUTCMonth() + 1) +
    "月" +
    date.getUTCDate() +
    "日　星期" +
    "日一二三四五六"[date.getUTCDay()] +
    "　第" +
    week +
    "周"
  );
};
const url = (i) => "./?city=" + i;
const dialog = $("dialog"),
  search = $("input"),
  menu = $("#menu");
function toggleMenu(open) {
  $("#links").hidden = !open;
  menu.setAttribute("aria-expanded", open);
}
menu.onclick = () => toggleMenu($("#links").hidden);
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
function filter() {
  const q = search.value.trim().toLowerCase();
  $("#results").innerHTML =
    cities
      .map((c, i) =>
        c.join(" ").replaceAll("_", " ").toLowerCase().includes(q)
          ? '<a href="' +
            url(i) +
            '">' +
            c[0] +
            " · " +
            c[1] +
            "　" +
            local(i, Date.now()).slice(11, 16) +
            "</a>"
          : "",
      )
      .filter(Boolean)
      .slice(0, 12)
      .join("") || "没有匹配的城市，请试试其他名称。";
}
document.querySelectorAll("[data-search]").forEach(
  (btn) =>
    (btn.onclick = () => {
      search.value = "";
      filter();
      dialog.showModal();
      search.focus();
    }),
);
search.oninput = filter;
search.onkeydown = (e) => {
  if (e.key === "Enter") $("#results a")?.click();
};
$("#close").onclick = () => dialog.close();
document.onkeydown = (e) => {
  if (e.key === "Escape") {
    toggleMenu(false);
    if (!dialog.open) $(".focus")?.classList.remove("focus");
  }
};
// Solar noon and hour angle at the standard sunrise altitude.
function sunlight(i, d) {
  const [, , , lat, lon] = cities[i],
    r = Math.PI / 180;
  const g =
    (2 * Math.PI * (Date.parse(d) - Date.UTC(+d.slice(0, 4), 0, 1))) /
    day /
    365;
  const sin = Math.sin,
    cos = Math.cos;
  const eq =
    229.18 *
    (0.000075 +
      0.001868 * cos(g) -
      0.032077 * sin(g) -
      0.014615 * cos(2 * g) -
      0.040849 * sin(2 * g));
  const dec =
    0.006918 -
    0.399912 * cos(g) +
    0.070257 * sin(g) -
    0.006758 * cos(2 * g) +
    0.000907 * sin(2 * g) -
    0.002697 * cos(3 * g) +
    0.00148 * sin(3 * g);
  const span =
    (4 *
      Math.acos(
        (sin(-0.833 * r) - sin(lat * r) * sin(dec)) / (cos(lat * r) * cos(dec)),
      )) /
    r;
  const noon = Date.parse(d) + (720 - 4 * lon - eq) * minute;
  const event = (sign) =>
    local(i, noon + Math.round(sign * span) * minute + 30000).slice(11, 16);
  return [event(-1), event(1), hm(Math.round(span * 2))];
}
const digits = [
  "M36 0C15 0 0 15 0 35V65C0 85 15 100 36 100S72 85 72 65V35C72 15 57 0 36 0ZM36 22Q48 22 48 36V64Q48 78 36 78T24 64V36Q24 22 36 22",
  "M6 19 34 1H55V99H30V31L6 45Z",
  "M0 31Q4 0 37 0C73 0 84 36 56 60L36 77H71V99H1V79L39 45C54 32 46 22 36 22Q25 22 23 35Z",
  "M2 28C8 -10 70 -9 70 27Q70 42 57 48C82 57 75 100 36 100Q5 100 0 72L23 67C28 85 48 80 48 68Q48 58 34 58H25V40H34C51 40 50 21 36 21Q26 21 24 33Z",
  "M36 1H66V61H72V83H66V99H42V83H0V61ZM42 28 23 61H42Z",
  "M5 1H68V22H26L25 37C44 26 72 36 72 65C72 110 7 110 0 74L23 69C27 85 49 81 49 66C49 53 33 48 24 59L2 55Z",
  "M70 24 48 30C44 14 22 18 23 44C43 27 72 40 72 66C72 111 0 114 0 62V42C0 -10 60 -10 70 24ZM36 54C19 54 19 80 36 80S53 54 36 54",
  "M1 1H71V21L35 99H8L45 23H1Z",
  "M36 0C74 0 78 36 59 47C84 61 74 100 36 100S-12 61 13 47C-6 36 -2 0 36 0ZM36 19C21 19 21 39 36 39S51 19 36 19ZM36 57C19 57 19 80 36 80S53 57 36 57",
];
function draw(str) {
  const big = $("#big");
  big.setAttribute("aria-label", str);
  Array.from(str).forEach((n, j) => {
    let cell = big.children[j];
    if (!cell) {
      big.insertAdjacentHTML(
        "beforeend",
        n === ":"
          ? '<svg class="dots" viewBox="0 0 22 100"><rect y="27" width="22" height="21" rx="2"/><rect y="61" width="22" height="21" rx="2"/></svg>'
          : '<svg viewBox="0 0 72 100"><path fill-rule="evenodd"/></svg>',
      );
      cell = big.children[j];
    }
    if (n !== ":" && cell.dataset.n !== n) {
      cell.dataset.n = n;
      cell.firstChild.setAttribute("d", digits[n === "9" ? 6 : n]);
      cell.style.transform = n === "9" ? "rotate(180deg)" : "";
    }
  });
}
if ($("#big")) {
  const param = new URLSearchParams(location.search).get("city");
  const id = param && Number.isInteger(+param) && cities[+param] ? +param : 6;
  $("#place").textContent = cities[id][1] + "，" + cities[id][0];
  $("#cards").innerHTML = cities
    .slice(0, 6)
    .map(
      (c, i) =>
        '<a href="' +
        url(i) +
        '"><span></span><img src="./_assets/city' +
        i +
        '.svg" alt=""><strong>' +
        c[0] +
        "</strong><time></time><small></small></a>",
    )
    .join("");
  const zones = [
    "UTC",
    "Pacific Time",
    "Mountain Time",
    "Central Time",
    "Eastern Time",
    "Central European Time",
    "China Standard Time",
    "India Standard Time",
  ];
  $("#zones").innerHTML = zones
    .map(
      (z, i) =>
        '<a href="' + url([12, 0, 14, 11, 1, 13, 6, 7][i]) + '">' + z + "</a>",
    )
    .join("");
  $("#cloud").innerHTML = cities
    .map(
      (c, i) =>
        '<a style="--size:' +
        [1.1, 1.55, 0.8, 1.35, 0.95, 1.65, 0.85][i % 7] +
        'em" class="' +
        (i % 5 === 1 ? "key" : "") +
        '" href="' +
        url(i) +
        '">' +
        c[0] +
        "</a>",
    )
    .join("");
  let twelve = false,
    last = "";
  function tick() {
    const now = Date.now(),
      value = local(id, now),
      d = value.slice(0, 10),
      h = +value.slice(11, 13);
    draw(twelve ? pad(h % 12 || 12) + value.slice(13) : value.slice(11));
    $("#period").textContent = twelve ? (h < 12 ? "AM" : "PM") : "";
    if (last === value.slice(0, 16)) return;
    last = value.slice(0, 16);
    $("#date").textContent = dateLabel(d);
    const solar = sunlight(id, d);
    document
      .querySelectorAll("#solar b")
      .forEach((b, i) => (b.textContent = solar[i]));
    document.querySelectorAll("#cards a").forEach((a, i) => {
      const str = local(i, now),
        date = str.slice(0, 10),
        time = str.slice(11, 16);
      const [rise, set] = sunlight(i, date);
      const light = time >= rise && time < set;
      a.firstChild.innerHTML =
        '<svg aria-hidden="true" class="' +
        (light ? "day" : "") +
        '" viewBox="0 0 24 24"><path d="' +
        (light
          ? "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"
          : "M19 17A10 10 0 0 1 7 4a9.5 9.5 0 1 0 12 13ZM17 3v6m-3-3h6") +
        '"/></svg>';
      a.querySelector("time").textContent = time;
      const diff = (offset(i, now) - offset(id, now)) / hour;
      a.lastChild.textContent =
        (date === d ? "今天" : date < d ? "昨天" : "明天") +
        " · " +
        (diff === 0 ? "同时区" : (diff > 0 ? "+" : "") + diff + " 小时");
    });
  }
  $("#format").onclick = () => {
    twelve = !twelve;
    $("#format").textContent = twelve ? "12 小时制" : "24 小时制";
    tick();
  };
  $("#expand").onclick = () => $(".hero").classList.toggle("focus");
  tick();
  setInterval(tick, 1000);
  document.addEventListener("visibilitychange", tick);
}
if ($(".tool")) {
  const from = $("#from"),
    to = $("#to"),
    date = $("#day"),
    clock = $("#hour");
  const tabs = document.querySelectorAll(".tabs button");
  from.innerHTML = to.innerHTML = cities
    .map(([name], i) => '<option value="' + i + '">' + name + "</option>")
    .join("");
  from.value = "6";
  to.value = "1";
  const start = local(6, Date.now());
  date.value = start.slice(0, 10);
  clock.value = start.slice(11, 16);
  let work = false;
  function update() {
    const a = from.value,
      b = to.value;
    const chart = $("#chart"),
      note = $("#note"),
      result = $("output");
    chart.replaceChildren();
    note.textContent = "";
    if (
      !date.value ||
      !clock.value ||
      !date.validity.valid ||
      !clock.validity.valid
    ) {
      result.textContent = "请选择 2000 至 2099 年之间的有效日期和时间。";
      return;
    }
    // Test both offsets around a transition to detect skipped or repeated minutes.
    const input = date.value + " " + clock.value.slice(0, 5);
    const wall = stamp(input + ":00");
    const candidates = [
      ...new Set([-day, 0, day].map((delta) => wall - offset(a, wall + delta))),
    ]
      .filter((t) => local(a, t).slice(0, 16) === input)
      .sort((x, y) => x - y);
    if (!candidates.length) {
      result.textContent = "夏令时调整跳过了这个时刻，请选择其他时间。";
      return;
    }
    result.textContent =
      (candidates.length === 2 ? "此时刻出现两次，依次对应：\n" : "") +
      candidates
        .map((t) => {
          const delta = (offset(b, t) - offset(a, t)) / hour;
          return (
            cities[b][0] +
            "　" +
            local(b, t).slice(0, 16) +
            "　" +
            (delta === 0
              ? "无时差"
              : (delta > 0 ? "快" : "慢") + Math.abs(delta) + " 小时")
          );
        })
        .join("\n");
    const t = candidates[0];
    const points = Array.from({ length: 24 }, (_, j) => t + (j - 12) * hour);
    const daytime = (i, x) => {
      const h = +local(i, x).slice(11, 13);
      return h >= 9 && h < 18;
    };
    const both = (x) => daytime(a, x) && daytime(b, x);
    for (const i of [a, b]) {
      const bars = points
        .map((x, j) => {
          const fill = (work ? both(x) : daytime(i, x)) ? "#7755aa" : "#e6e5ea";
          return (
            '<rect width="3.85%" height="28" x="' +
            (j * 100) / 24 +
            '%" fill="' +
            fill +
            '"/>' +
            (j % 6 === 0
              ? '<text x="' +
                (j * 100) / 24 +
                '%" y="43" font-size="12">' +
                local(i, x).slice(11, 16) +
                "</text>"
              : "")
          );
        })
        .join("");
      chart.insertAdjacentHTML(
        "beforeend",
        "<b>" +
          cities[i][0] +
          " · " +
          local(i, t).slice(5, 16) +
          '</b><svg role="img" aria-label="' +
          cities[i][0] +
          ' 工作时间分布">' +
          bars +
          '<path d="M0 0V30" style="transform:translateX(50%)" stroke="#cc3355" stroke-width="3"/></svg>',
      );
    }
    note.textContent =
      "红线标记所选时刻，重复时取第一次。每格按一小时采样。" +
      (work
        ? "紫色表示双方均在 09:00 至 18:00 之间。" +
          (points.some(both) ? "" : "当前范围内没有共同工作钟点。")
        : "紫色表示当地 09:00 至 18:00 的工作时段。") +
      "未扣除周末与节假日。";
  }
  $(".fields").oninput = update;
  $("#swap").onclick = () => {
    const old = from.value;
    from.value = to.value;
    to.value = old;
    update();
  };
  tabs.forEach(
    (tab, i) =>
      (tab.onclick = () => {
        work = !!i;
        tabs.forEach((btn) => btn.setAttribute("aria-pressed", btn === tab));
        update();
      }),
  );
  update();
}
