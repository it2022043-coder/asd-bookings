/* Ψεύτικα δεδομένα. Δεν γίνεται καμία σύνδεση σε server. */
var ROOMS = [
  { id: "a1", name: "Αίθουσα Α1", floor: "Ισόγειο", capacity: 2,
    equipment: ["Πρίζες"],
    busy: { even: ["09:00", "13:00"], odd: ["10:00", "15:00"] } },
  { id: "a2", name: "Αίθουσα Α2", floor: "Ισόγειο", capacity: 4,
    equipment: ["Πρίζες", "Πίνακας"],
    busy: { even: ["10:00", "11:00", "16:00"], odd: ["08:00", "12:00"] } },
  { id: "b1", name: "Αίθουσα Β1", floor: "1ος όροφος", capacity: 6,
    equipment: ["Πρίζες", "Οθόνη", "Πίνακας"],
    busy: { even: ["11:00", "12:00", "14:00", "17:00"], odd: ["09:00", "10:00", "18:00"] } },
  { id: "b2", name: "Αίθουσα Β2", floor: "1ος όροφος", capacity: 8,
    equipment: ["Πρίζες", "Οθόνη"],
    busy: { even: ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00",
                   "16:00", "17:00", "18:00", "19:00", "20:00", "21:00"],
            odd: ["13:00", "14:00"] } },
  { id: "c1", name: "Αίθουσα Γ1", floor: "2ος όροφος", capacity: 10,
    equipment: ["Πρίζες", "Οθόνη", "Πίνακας"],
    busy: { even: ["15:00", "16:00"], odd: ["11:00", "12:00", "17:00"] } },
  { id: "c2", name: "Αίθουσα Γ2", floor: "2ος όροφος", capacity: 3,
    equipment: ["Πρίζες"],
    busy: { even: ["12:00"], odd: ["08:00", "09:00", "20:00"] } }
];

var HOURS = [];
for (var h = 8; h <= 21; h++) {
  HOURS.push((h < 10 ? "0" : "") + h + ":00");
}

function pad(n) { return (n < 10 ? "0" : "") + n; }

function todayString() {
  var d = new Date();
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}

/* Οι κατειλημμένες ώρες εξαρτώνται από το αν η ημέρα του μήνα είναι ζυγή ή μονή. */
function busyHours(room, dateStr) {
  var day = parseInt(dateStr.slice(8, 10), 10) || 0;
  return day % 2 === 0 ? room.busy.even : room.busy.odd;
}

function makeEl(tag, className, text) {
  var el = document.createElement(tag);
  if (className) { el.className = className; }
  if (text !== undefined) { el.textContent = text; }
  return el;
}

function initRoomsPage() {
  var list = document.getElementById("room-list");
  if (!list) { return; }

  var dateInput = document.getElementById("f-date");
  var timeSelect = document.getElementById("f-time");
  var capSelect = document.getElementById("f-cap");
  var resetBtn = document.getElementById("f-reset");
  var count = document.getElementById("result-count");

  HOURS.forEach(function (hour) {
    var opt = document.createElement("option");
    opt.value = hour;
    opt.textContent = hour;
    timeSelect.appendChild(opt);
  });

  dateInput.min = todayString();
  dateInput.value = todayString();

  function render() {
    var dateStr = dateInput.value || todayString();
    var time = timeSelect.value;
    var minCap = parseInt(capSelect.value, 10);

    list.innerHTML = "";
    var shown = 0;

    ROOMS.forEach(function (room) {
      if (room.capacity < minCap) { return; }

      var busy = busyHours(room, dateStr);
      var freeCount = HOURS.length - busy.length;
      var available, slotText;

      if (time) {
        available = busy.indexOf(time) === -1;
        slotText = available
          ? "Ελεύθερη στις " + time + "."
          : "Κατειλημμένη στις " + time + ".";
      } else {
        available = freeCount > 0;
        slotText = "Ελεύθερες ώρες: " + freeCount + " από " + HOURS.length + ". " +
          (busy.length ? "Κατειλημμένες: " + busy.join(", ") + "." : "Καμία κατειλημμένη ώρα.");
      }

      var li = makeEl("li");
      var card = makeEl("article", "room-card");
      card.setAttribute("aria-labelledby", "title-" + room.id);

      var title = makeEl("h3", null, room.name);
      title.id = "title-" + room.id;
      card.appendChild(title);

      var status = makeEl("p", "status " + (available ? "status-ok" : "status-busy"),
        (available ? "✔ " : "✖ ") + (available ? "Διαθέσιμη" : "Κατειλημμένη"));
      card.appendChild(status);

      card.appendChild(makeEl("p", "room-meta", room.floor + " | Χωρητικότητα: " + room.capacity + " άτομα"));

      var eq = makeEl("ul", "room-details");
      room.equipment.forEach(function (item) { eq.appendChild(makeEl("li", null, item)); });
      card.appendChild(eq);

      card.appendChild(makeEl("p", "room-slots", slotText));

      var link = makeEl("a", "btn btn-primary", "Κράτηση");
      var query = "?aithousa=" + encodeURIComponent(room.id) +
        "&imerominia=" + encodeURIComponent(dateStr) +
        (time ? "&ora=" + encodeURIComponent(time) : "");
      link.href = "kratisi.html" + query;
      link.setAttribute("aria-label", "Κράτηση - " + room.name);
      card.appendChild(link);

      li.appendChild(card);
      list.appendChild(li);
      shown++;
    });

    if (shown === 0) {
      var empty = makeEl("li");
      empty.appendChild(makeEl("p", "empty-message",
        "Δεν βρέθηκαν αίθουσες με αυτά τα κριτήρια. Δοκιμάστε μικρότερη χωρητικότητα."));
      list.appendChild(empty);
      count.textContent = "Δεν βρέθηκαν αίθουσες.";
    } else {
      count.textContent = "Βρέθηκ" + (shown === 1 ? "ε 1 αίθουσα." : "αν " + shown + " αίθουσες.");
    }
  }

  dateInput.addEventListener("change", render);
  timeSelect.addEventListener("change", render);
  capSelect.addEventListener("change", render);

  resetBtn.addEventListener("click", function () {
    dateInput.value = todayString();
    timeSelect.value = "";
    capSelect.value = "1";
    render();
    dateInput.focus();
  });

  render();
}

initRoomsPage();
