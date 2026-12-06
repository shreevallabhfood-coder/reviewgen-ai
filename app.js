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
    likedMost: clean($("likedMost")?.value),
    specialMention: clean($("specialMention")?.value),
    foodRating,
    serviceRating
  };
}


// Each version uses a different sentence pattern and wording. All claims are
// limited to the event, ratings, and details entered by the customer.
let versionIndex = Math.floor(Math.random() * 12);

function chooseVersion(items, offset = 0) {
  return items[(versionIndex + offset) % items.length];
}

function eventLine(eventType) {
  const typedEvent = clean(eventType);
  if (!typedEvent) return "";
  const event = typedEvent.toLowerCase();
  let options;

  if (event.includes("engagement")) {
    options = [
      "We chose Shreevallabh Caterers for our engagement ceremony.",
      "Shreevallabh Caterers looked after the catering for our engagement.",
      "For our engagement function, we went with Shreevallabh Caterers.",
      "Our engagement celebration was catered by Shreevallabh Caterers."
    ];
  } else if (event.includes("birthday")) {
    options = [
      "We chose Shreevallabh Caterers for a birthday celebration.",
      "Shreevallabh Caterers handled the catering for our birthday function.",
      "For the birthday event, we booked Shreevallabh Caterers.",
      "We had Shreevallabh Caterers cater our birthday celebration."
    ];
  } else if (event.includes("corporate") || event.includes("office")) {
    options = [
      "We booked Shreevallabh Caterers for our corporate event.",
      "Shreevallabh Caterers managed the catering for our office function.",
      "For our corporate gathering, we chose Shreevallabh Caterers.",
      "Our office event was catered by Shreevallabh Caterers."
    ];
  } else if (event.includes("house")) {
    options = [
      "We chose Shreevallabh Caterers for our housewarming.",
      "Shreevallabh Caterers provided the catering for our housewarming function.",
      "For our housewarming celebration, we booked Shreevallabh Caterers.",
      "We had Shreevallabh Caterers take care of the catering for our housewarming."
    ];
  } else if (event.includes("party")) {
    options = [
      "We booked Shreevallabh Caterers for our party.",
      "Shreevallabh Caterers handled the catering for our celebration.",
      "For the party, we chose Shreevallabh Caterers.",
      "We had Shreevallabh Caterers cater our event."
    ];
  } else {
    options = [
      `We chose Shreevallabh Caterers for our ${typedEvent}.`,
      `Shreevallabh Caterers provided the catering for our ${typedEvent}.`,
      `For our ${typedEvent}, we booked Shreevallabh Caterers.`,
      `Our ${typedEvent} was catered by Shreevallabh Caterers.`
    ];
  }
  return chooseVersion(options, 0);
}

function foodSentence(rating) {
  if (rating >= 5) return chooseVersion([
    "The food quality was excellent.",
    "We were very happy with the taste and quality of the food.",
    "The food was fresh and full of flavour.",
    "The overall food quality really stood out.",
    "We were pleased with the food and its presentation.",
    "The food was one of the strongest parts of our experience."
  ], 1);
  if (rating === 4) return chooseVersion([
    "The food was good and we enjoyed it.",
    "We were satisfied with the food quality and taste.",
    "The food was enjoyable overall.",
    "The food quality was quite good.",
    "We had a good experience with the food.",
    "The food was well received from our point of view."
  ], 1);
  if (rating === 3) return chooseVersion([
    "The food was satisfactory, although a few things could be better.",
    "The food was decent overall, with some room for improvement.",
    "Our experience with the food was average.",
    "The food was acceptable, but we expected a little more.",
    "Some aspects of the food could be improved."
  ], 1);
  return chooseVersion([
    "We felt the food quality needs improvement.",
    "The food did not fully meet our expectations.",
    "There is room to improve the taste and overall food quality.",
    "Our experience with the food was below expectations."
  ], 1);
}

function serviceSentence(rating) {
  if (rating >= 5) return chooseVersion([
    "The service was excellent.",
    "The team provided very good service throughout.",
    "We were happy with the way the service was handled.",
    "The staff was helpful and the service was smooth.",
    "The service team handled things professionally.",
    "We appreciated the quality of service from the team."
  ], 2);
  if (rating === 4) return chooseVersion([
    "The service was good overall.",
    "The team was cooperative and helpful.",
    "We were satisfied with the service.",
    "Service was handled well, with only minor scope for improvement.",
    "The service experience was pleasant."
  ], 2);
  if (rating === 3) return chooseVersion([
    "The service was satisfactory, though coordination could improve.",
    "The team was cooperative, but some aspects of service need attention.",
    "Our service experience was average.",
    "There is some scope to improve the service and coordination."
  ], 2);
  return chooseVersion([
    "The service needs improvement.",
    "We were not fully satisfied with the service.",
    "The service experience fell short of our expectations.",
    "Better coordination and attention to service would improve the experience."
  ], 2);
}

function highlightSentence(data) {
  const parts = [];
  if (data.likedMost) {
    parts.push(chooseVersion([
      `What we liked most was ${data.likedMost}.`,
      `A highlight for us was ${data.likedMost}.`,
      `We especially appreciated ${data.likedMost}.`,
      `One thing we particularly liked was ${data.likedMost}.`,
      `Our favourite part of the experience was ${data.likedMost}.`
    ], 3));
  }
  if (data.specialMention) {
    parts.push(chooseVersion([
      `We would also like to mention ${data.specialMention}.`,
      `${data.specialMention} was another point worth mentioning.`,
      `A special mention goes to ${data.specialMention}.`,
      `We also appreciated ${data.specialMention}.`
    ], 4));
  }
  return parts.join(" ");
}

function closingSentence(data) {
  if (data.foodRating >= 4 && data.serviceRating >= 4) {
    return chooseVersion([
      "Overall, we had a positive experience.",
      "Overall, we were pleased with the catering.",
      "We are happy with our overall experience.",
      "Thank you to the team for their efforts.",
      "Overall, the experience was good."
    ], 5);
  }
  if (data.foodRating <= 2 || data.serviceRating <= 2) {
    return chooseVersion([
      "We hope these areas can be improved for future events.",
      "We hope the feedback will help improve the experience.",
      "With some improvements, the overall service could be better."
    ], 5);
  }
  return chooseVersion([
    "Overall, the experience was satisfactory, with some room for improvement.",
    "There were some good points, along with a few areas that could be better.",
    "We hope to see improvement in the areas mentioned."
  ], 5);
}

function englishReview(data) {
  const event = eventLine(data.eventType);
  const food = foodSentence(data.foodRating);
  const service = serviceSentence(data.serviceRating);
  const highlight = highlightSentence(data);
  const closing = closingSentence(data);
  const patterns = [
    [event, food, service, highlight, closing],
    [food, event, highlight, service, closing],
    [event, highlight, service, food, closing],
    [service, event, food, highlight, closing],
    [highlight, event, food, service, closing],
    [event, food, highlight, closing, service],
    [food, service, event, highlight, closing],
    [event, service, highlight, food, closing],
    [service, food, highlight, event, closing],
    [highlight, food, event, service, closing],
    [event, highlight, food, closing, service],
    [food, event, service, closing, highlight]
  ];

  // Always create a complete, natural-length draft. New Version varies
  // the sentence structure and phrasing without tone/length settings.
  const pieces = patterns[versionIndex % patterns.length].filter(Boolean);
  return pieces.join(" ").replace(/\\s+/g, " ").trim();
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
  if (!useLast) versionIndex = Math.floor(Math.random() * 12);
  else versionIndex = (versionIndex + 1) % 12;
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
