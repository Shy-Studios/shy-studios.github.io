/* Ghar Diary page: shows the visitor's own currency first, and app pictures in that currency.
   How it guesses: only the time zone the browser already knows (for example "Asia/Dubai").
   No location permission, no IP lookup, no cookies, and nothing is saved or sent anywhere.
   To change the order for a country, edit ROWS below (country code -> first 5 currencies). */
(function () {
  // All 30 currencies in the app (same list as the app's Currencies.kt).
  var CUR = {
    INR: "₹ INR", USD: "$ USD", EUR: "€ EUR", GBP: "£ GBP", JPY: "¥ JPY", AED: "AED", SAR: "SAR",
    QAR: "QAR", KWD: "KWD", OMR: "OMR", BHD: "BHD", SGD: "S$ SGD", MYR: "RM MYR", HKD: "HK$ HKD",
    AUD: "A$ AUD", NZD: "NZ$ NZD", CAD: "C$ CAD", CHF: "CHF", CNY: "¥ CNY", KRW: "₩ KRW",
    THB: "฿ THB", TWD: "NT$ TWD", PHP: "₱ PHP", IDR: "Rp IDR", BDT: "৳ BDT", NPR: "Rs NPR",
    LKR: "Rs LKR", PKR: "Rs PKR", ZAR: "R ZAR", KES: "KSh KES"
  };
  // The order of the full list, after a country's first 5.
  var ALL = ["INR", "USD", "AED", "SAR", "QAR", "KWD", "OMR", "BHD", "SGD", "MYR", "HKD", "JPY", "KRW",
    "TWD", "THB", "PHP", "AUD", "NZD", "CAD", "ZAR", "KES", "NPR", "BDT", "LKR", "PKR", "IDR", "CNY",
    "CHF", "EUR", "GBP"];

  // Rupee 1st in India and Bhutan; 2nd where many Indian families live; 3rd elsewhere (owner, 18 Dec 2026).
  var ROWS = {
    IN: ["INR", "AED", "SAR", "SGD", "USD"],
    BT: ["INR", "NPR", "BDT", "USD", "AED"],
    NP: ["NPR", "INR", "AED", "QAR", "USD"],
    BD: ["BDT", "INR", "SAR", "AED", "USD"],
    LK: ["LKR", "INR", "AED", "KWD", "USD"],
    MV: ["USD", "INR", "LKR", "AED", "SGD"],
    AE: ["AED", "INR", "SAR", "QAR", "USD"],
    SA: ["SAR", "INR", "AED", "KWD", "USD"],
    QA: ["QAR", "INR", "AED", "SAR", "USD"],
    KW: ["KWD", "INR", "SAR", "AED", "USD"],
    OM: ["OMR", "INR", "AED", "SAR", "USD"],
    BH: ["BHD", "INR", "SAR", "AED", "USD"],
    SG: ["SGD", "INR", "MYR", "HKD", "USD"],
    MY: ["MYR", "INR", "SGD", "THB", "USD"],
    HK: ["HKD", "INR", "SGD", "PHP", "USD"],
    JP: ["JPY", "INR", "KRW", "TWD", "USD"],
    KR: ["KRW", "INR", "JPY", "TWD", "USD"],
    TW: ["TWD", "INR", "JPY", "HKD", "USD"],
    TH: ["THB", "SGD", "INR", "MYR", "USD"],
    PH: ["PHP", "HKD", "INR", "SGD", "USD"],
    US: ["USD", "INR", "CAD", "AED", "SGD"],
    CA: ["CAD", "INR", "USD", "AUD", "AED"],
    AU: ["AUD", "INR", "NZD", "SGD", "USD"],
    NZ: ["NZD", "INR", "AUD", "SGD", "USD"],
    ZA: ["ZAR", "INR", "KES", "AED", "USD"],
    KE: ["KES", "INR", "ZAR", "AED", "USD"],
    OTHER: ["USD", "AED", "INR", "SGD", "JPY"]
  };
  // App pictures exist in these currencies (English); other countries use the nearest set.
  var SHOTS = { AE: "aed", QA: "aed", KW: "aed", OM: "aed", BH: "aed", SA: "sar", SG: "sgd", MY: "sgd",
    HK: "sgd", JP: "jpy", AU: "aud", NZ: "aud" };
  // Where Ghar Diary is on Google Play now. Add countries here when they are added in Play Console.
  var AVAILABLE = ["IN", "AE", "SA", "QA", "KW", "OM", "BH", "SG", "HK", "MY", "NP", "BD", "LK", "BT", "MV"];

  var ZONES = {
    "Asia/Kolkata": "IN", "Asia/Calcutta": "IN", "Asia/Thimphu": "BT", "Asia/Thimbu": "BT",
    "Asia/Kathmandu": "NP", "Asia/Katmandu": "NP", "Asia/Dhaka": "BD", "Asia/Dacca": "BD",
    "Asia/Colombo": "LK", "Indian/Maldives": "MV", "Asia/Dubai": "AE", "Asia/Riyadh": "SA",
    "Asia/Qatar": "QA", "Asia/Kuwait": "KW", "Asia/Muscat": "OM", "Asia/Bahrain": "BH",
    "Asia/Singapore": "SG", "Singapore": "SG", "Asia/Kuala_Lumpur": "MY", "Asia/Kuching": "MY",
    "Asia/Hong_Kong": "HK", "Hongkong": "HK", "Asia/Tokyo": "JP", "Japan": "JP", "Asia/Seoul": "KR",
    "ROK": "KR", "Asia/Taipei": "TW", "ROC": "TW", "Asia/Bangkok": "TH", "Asia/Manila": "PH",
    "Pacific/Auckland": "NZ", "Pacific/Chatham": "NZ", "NZ": "NZ", "Africa/Johannesburg": "ZA",
    "Africa/Nairobi": "KE", "Pacific/Honolulu": "US", "America/Puerto_Rico": "US"
  };
  var US = ["New_York", "Chicago", "Denver", "Los_Angeles", "Phoenix", "Anchorage", "Detroit", "Boise",
    "Juneau", "Sitka", "Nome", "Adak", "Menominee", "Metlakatla", "Yakutat"];
  var CA = ["Toronto", "Vancouver", "Edmonton", "Winnipeg", "Halifax", "St_Johns", "Regina", "Montreal",
    "Moncton", "Whitehorse", "Yellowknife", "Iqaluit", "Glace_Bay", "Goose_Bay", "Swift_Current",
    "Dawson_Creek", "Fort_Nelson", "Creston", "Cambridge_Bay", "Inuvik", "Rankin_Inlet", "Resolute"];

  function countryOf(zone) {
    if (!zone) return null;
    if (ZONES[zone]) return ZONES[zone];
    if (zone.indexOf("Australia/") === 0) return "AU";
    if (zone.indexOf("Canada/") === 0) return "CA";
    if (zone.indexOf("US/") === 0 || /^America\/(Indiana|Kentucky|North_Dakota)\//.test(zone)) return "US";
    var city = zone.replace(/^America\//, "");
    if (zone.indexOf("America/") === 0 && US.indexOf(city) >= 0) return "US";
    if (zone.indexOf("America/") === 0 && CA.indexOf(city) >= 0) return "CA";
    return null;
  }

  var zone = "";
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
  var country = countryOf(zone);
  // A real place we don't list (not "UTC" or empty) counts as "everywhere else".
  var elsewhere = !country && zone !== "" && !/^(Etc\/|UTC|GMT|Universal|Zulu)/.test(zone);
  var lang = (window.SiteLang && window.SiteLang.lang) || "en";
  var t = (window.SiteLang && window.SiteLang.t) || {};
  var row = country ? ROWS[country] : elsewhere ? ROWS.OTHER : ROWS.IN;

  // 1. App pictures. Hindi/Marathi pages keep the ₹ pictures. English: the visitor's currency set,
  //    ₹ where the row starts with ₹ or for South Asian neighbours, $ for everyone else.
  var set = null;
  if (lang === "en") {
    if (country && SHOTS[country]) set = SHOTS[country];
    else if (country && (row[0] === "INR" || ["NP", "BD", "LK"].indexOf(country) >= 0)) set = null;
    else if (country || elsewhere) set = "usd";
  }
  if (set) {
    document.querySelectorAll("img[data-shot]").forEach(function (img) {
      img.src = "img/" + img.dataset.shot + "-" + set + ".webp";
    });
  }

  // 2. The currency row: own currency first (bigger chip), then 4 more, "+N more" opens the rest.
  var box = document.getElementById("money-row");
  var all = document.getElementById("money-all");
  if (box && all) {
    var rest = ALL.filter(function (c) { return row.indexOf(c) < 0; });
    var html = "";
    row.forEach(function (c, i) {
      html += '<span class="chip' + (i === 0 ? " chip-own" : "") + '">' + CUR[c] +
        (i === 0 && country && t.money_yours ? " <small>" + t.money_yours + "</small>" : "") + "</span>";
    });
    html += '<button type="button" class="chip chip-more" aria-expanded="false" aria-controls="money-all">' +
      (t.money_more || "+{n} more").replace("{n}", rest.length) + "</button>";
    box.innerHTML = html;
    all.innerHTML = rest.map(function (c) { return '<span class="chip">' + CUR[c] + "</span>"; }).join("");
    var more = box.querySelector(".chip-more");
    more.addEventListener("click", function () {
      var opening = all.hasAttribute("hidden");
      if (opening) all.removeAttribute("hidden"); else all.setAttribute("hidden", "");
      more.setAttribute("aria-expanded", String(opening));
      more.textContent = opening ? (t.money_less || "Show less") : (t.money_more || "+{n} more").replace("{n}", rest.length);
    });
  }

  // 3. An honest line where Ghar Diary isn't on Google Play yet.
  if ((country && AVAILABLE.indexOf(country) < 0) || elsewhere) {
    document.querySelectorAll("[data-not-here]").forEach(function (el) {
      if (t.not_here) el.textContent = t.not_here;
      el.removeAttribute("hidden");
    });
  }
})();
