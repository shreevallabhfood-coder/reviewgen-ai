const GOOGLE_REVIEW_URL = "https://search.google.com/local/writereview?placeid=ChIJQ0w0F7K5wjsRzAlDupaKUho&source=g.page.m.ia._&utm_source=gbp&laa=nmx-review-solicitation-ia2";
let foodRating = 5;
let serviceRating = 5;
let lastData = null;

const $ = id => document.getElementById(id);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

function clean(value) {
  return (value || "").trim().replace(/\s+/g, " ");
}

function ensureCustomEventInput() {
  let customBox = $("customEventType");
  if (customBox) return customBox;

  customBox = document.createElement("input");
  customBox.type = "text";
  customBox.id = "customEventType";
  customBox.name = "customEventType";
  customBox.placeholder = "Enter Event Type";
  customBox.style.display = "none";
  customBox.style.marginTop = "8px";
  customBox.autocomplete = "off";

  const eventType = $("eventType");
  if (eventType && eventType.parentNode) {
    eventType.parentNode.insertBefore(customBox, eventType.nextSibling);
  }
  return customBox;
}

function setupOtherEventType() {
  const eventType = $("eventType");
  if (!eventType) return;

  const customBox = ensureCustomEventInput();
  const toggleCustomBox = () => {
    if (eventType.value === "Other") {
      customBox.style.display = "block";
      customBox.required = true;
      customBox.focus();
    } else {
      customBox.style.display = "none";
      customBox.required = false;
      customBox.value = "";
    }
  };

  eventType.addEventListener("change", toggleCustomBox);
  toggleCustomBox();
}

function buildStars(id, callback) {
  const container = $(id);
  if (!container) return;
  container.innerHTML = "";

  for (let i = 1; i <= 5; i++) {
    const star = document.createElement("span");
    star.textContent = "★";
    star.className = "star on";
    star.title = i + " star";
    star.onclick = () => {
      [...container.children].forEach((item, index) => item.classList.toggle("on", index < i));
      callback(i);
    };
    container.appendChild(star);
  }
}

function inputs() {
  const eventTypeElement = $("eventType");
  const selectedEventType = clean(eventTypeElement ? eventTypeElement.value : "");
  const customEventType = clean($("customEventType")?.value);
  const finalEventType = selectedEventType === "Other" ? customEventType : selectedEventType;

  return {
    language: $("language")?.value || "English",
    eventType: finalEventType,
    tone: $("tone")?.value || "Premium & Professional",
    length: $("length")?.value || "Short",
    likedMost: clean($("likedMost")?.value),
    specialMention: clean($("specialMention")?.value),
    foodRating,
    serviceRating
  };
}

function eventLine(eventType) {
  const typedEvent = clean(eventType);
  if (!typedEvent) return "";
  const event = typedEvent.toLowerCase();

  if (event.includes("engagement")) {
    return pick([
      "We booked Shreevallabh Caterers for an engagement function.",
      "For our engagement ceremony, we selected Shreevallabh Caterers."
    ]);
  }
  if (event.includes("birthday")) {
    return pick([
      "We used Shreevallabh Caterers for a birthday celebration.",
      "For a birthday function at home, we booked Shreevallabh Caterers."
    ]);
  }
  if (event.includes("corporate") || event.includes("office")) {
    return pick([
      "We booked Shreevallabh Caterers for a corporate event.",
      "For our office event, Shreevallabh Caterers managed the food arrangements."
    ]);
  }
  if (event.includes("house")) {
    return pick([
      "We booked Shreevallabh Caterers for a housewarming function.",
      "For our housewarming, Shreevallabh Caterers handled the catering nicely."
    ]);
  }
  if (event.includes("party")) {
    return pick([
      "We booked Shreevallabh Caterers for a party.",
      "For our party, Shreevallabh Caterers handled the catering arrangements well.",
      "We used Shreevallabh Caterers for a party and had a good overall experience."
    ]);
  }
  return `We booked Shreevallabh Caterers for our ${typedEvent}.`;
}

function foodSentence(rating) {
  if (rating >= 5) return pick([
    "The food was fresh, tasty, and many guests appreciated the taste.",
    "Food quality was excellent, and the menu was enjoyed by almost everyone.",
    "The taste, freshness, and presentation of the food were really good."
  ]);
  if (rating === 4) return pick([
    "The food was good overall and most guests enjoyed it.",
    "Food taste was nice, with only small scope for improvement.",
    "Overall food quality was quite good and satisfying."
  ]);
  if (rating === 3) return pick([
    "The food was decent overall, though a few items could have been better.",
    "Food quality was satisfactory, with some dishes better than others."
  ]);
  return pick([
    "The food was manageable, but there is definitely room for improvement.",
    "Some food items were okay, while a few things could be improved next time."
  ]);
}

function serviceSentence(rating) {
  if (rating >= 5) return pick([
    "The service staff was polite, punctual, and managed everything smoothly.",
    "Service was well coordinated, and the team was helpful throughout the event.",
    "The team handled the setup and serving very professionally."
  ]);
  if (rating === 4) return pick([
    "The service was good and the staff was cooperative.",
    "The team managed the arrangements well overall.",
    "Service was smooth, with only minor areas that can be improved."
  ]);
  if (rating === 3) return pick([
    "Service was satisfactory, though coordination could be a little better.",
    "The staff was cooperative, but the overall service can be improved further."
  ]);
  return pick([
    "Service could have been better in a few areas, but the team did support the event.",
    "There is scope to improve service coordination for future events."
  ]);
}

function highlightSentence(data) {
  const parts = [];
  if (data.likedMost) {
    parts.push(pick([
      `We especially liked ${data.likedMost}.`,
      `A good part of the experience was ${data.likedMost}.`,
      `What stood out for us was ${data.likedMost}.`
    ]));
  }
  if (data.specialMention) {
    parts.push(pick([
      `${data.specialMention} was also appreciated by guests.`,
      `The ${data.specialMention} was a nice highlight.`,
      `A special mention for ${data.specialMention}.`
    ]));
  }
  return parts.join(" ");
}

function closingSentence(data) {
  const good = data.foodRating >= 4 && data.serviceRating >= 4;
  if (good) return pick([
    "Overall, it felt like a smooth and pleasant catering experience.",
    "Overall, we were happy with the arrangements and would recommend them for similar functions.",
    "Thank you to the team for making the function easier to manage and more memorable."
  ]);
  return pick([
    "Overall, the experience was decent, and with a few improvements it can become even better.",
    "We appreciate the effort from the team and hope the small improvement areas are taken positively.",
    "Overall, it was a satisfactory experience with some good parts and some scope for improvement."
  ]);
}

function englishReview(data) {
  const pieces = [
    eventLine(data.eventType),
    foodSentence(data.foodRating),
    serviceSentence(data.serviceRating),
    highlightSentence(data),
    closingSentence(data)
  ].filter(Boolean);

  let review = pieces.join(" ");
  if (data.tone === "Short & Simple" || data.length === "Short") {
    review = pieces.slice(0, 3).join(" ") + " " + closingSentence(data);
  }
  if (data.tone === "Highly Emotional" && data.foodRating >= 4 && data.serviceRating >= 4) {
    review += " It genuinely helped us enjoy the occasion without worrying too much about the arrangements.";
  }
  if (data.tone === "Royal Wedding Style" && data.foodRating >= 4 && data.serviceRating >= 4) {
    review = review.replace("good experience", "premium experience").replace("nice highlight", "premium highlight");
  }
  if (data.length === "Detailed") {
    review += " The review is based on our actual experience with the food, service, and overall event support.";
  }
  return review.replace(/\s+/g, " ").trim();
}

function localReview(data) {
  if (data.language === "English") return englishReview(data);

  const typedEvent = data.eventType ? data.eventType : "event";
  const likedMarathi = data.likedMost ? ` ${data.likedMost} खास आवडले.` : "";
  const specialMarathi = data.specialMention ? ` ${data.specialMention} विशेष उल्लेखनीय होते.` : "";
  const good = data.foodRating >= 4 && data.serviceRating >= 4;

  if (data.language === "Hindi") {
    return `हमने अपने ${typedEvent} के लिए Shreevallabh Caterers को चुना। खाना अच्छा था और मेहमानों ने भी स्वाद की तारीफ की। सेवा टीम विनम्र और सहयोगी रही।${data.likedMost ? ` हमें खास तौर पर ${data.likedMost} पसंद आया।` : ""}${data.specialMention ? ` ${data.specialMention} भी अच्छा रहा।` : ""} ${good ? "कुल मिलाकर अनुभव बहुत अच्छा रहा और हम इन्हें कार्यक्रमों के लिए recommend करेंगे।" : "कुल मिलाकर अनुभव ठीक रहा, कुछ जगह सुधार की गुंजाइश है।"}`;
  }
  if (data.language === "Gujarati") {
    return `અમારા ${typedEvent} માટે અમે Shreevallabh Caterers પસંદ કર્યા. ભોજન સારું હતું અને મહેમાનોને સ્વાદ ગમ્યો. સર્વિસ ટીમ સહયોગી અને સમયસર હતી.${data.likedMost ? ` અમને ખાસ કરીને ${data.likedMost} ગમ્યું.` : ""}${data.specialMention ? ` ${data.specialMention} પણ સારું રહ્યું.` : ""} ${good ? "કુલ મળીને અનુભવ ખૂબ સારો રહ્યો અને અમે જરૂરથી recommend કરીશું." : "કુલ અનુભવ ઠીક રહ્યો, થોડા સુધારા માટે જગ્યા છે."}`;
  }
  if (data.language === "Marathi") {
    return `आमच्या ${typedEvent} साठी आम्ही Shreevallabh Caterers निवडले. जेवण चांगले होते आणि पाहुण्यांनीही चवीचे कौतुक केले. सर्विस टीम सहकार्य करणारी आणि वेळेवर होती.${likedMarathi}${specialMarathi} ${good ? "एकूण अनुभव खूप चांगला राहिला आणि आम्ही नक्की recommend करू." : "एकूण अनुभव ठीक होता, काही सुधारणा केल्या तर अजून चांगले होईल."}`;
  }
  return englishReview(data);
}

function generate(useLast = false) {
  const data = useLast && lastData ? lastData : inputs();
  lastData = data;
  $("reviewOutput").value = localReview(data);
  $("formScreen").classList.add("hidden");
  $("resultScreen").classList.remove("hidden");
}

async function copyReviewToClipboard() {
  const output = $("reviewOutput");
  if (!output) return;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(output.value);
    } else {
      output.focus();
      output.select();
      document.execCommand("copy");
    }
  } catch (error) {
    output.focus();
    output.select();
    document.execCommand("copy");
  }
}

async function copyReviewAndPostOnGoogle() {
  await copyReviewToClipboard();
  window.open(GOOGLE_REVIEW_URL, "_self");
}

function showForm() {
  $("resultScreen").classList.add("hidden");
  $("formScreen").classList.remove("hidden");
}

setupOtherEventType();
buildStars("foodStars", value => foodRating = value);
buildStars("serviceStars", value => serviceRating = value);

if ($("generateBtn")) $("generateBtn").onclick = () => generate(false);
if ($("freshBtn")) $("freshBtn").onclick = () => generate(true);
if ($("copyGoogleBtn")) $("copyGoogleBtn").onclick = copyReviewAndPostOnGoogle;
if ($("againBtn")) $("againBtn").onclick = showForm;
