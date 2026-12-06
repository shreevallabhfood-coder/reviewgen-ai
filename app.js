const GOOGLE_REVIEW_URL = "https://search.google.com/local/writereview?placeid=ChIJQ0w0F7K5wjsRzAlDupaKUho&source=g.page.m.ia._&utm_source=gbp&laa=nmx-review-solicitation-ia2";

const $ = id => document.getElementById(id);

function clean(value) {
  return (value || "").trim().replace(/\s+/g, " ");
}

function setupOtherEventType() {
  const eventType = $("eventType");
  const customBox = $("customEventType");
  if (!eventType || !customBox) return;

  const toggle = () => {
    const isOther = eventType.value === "Other";
    customBox.hidden = !isOther;
    customBox.required = isOther;
    if (!isOther) customBox.value = "";
  };

  eventType.addEventListener("change", toggle);
  toggle();
}

function getCustomerFeedback() {
  const feedback = clean($("customerFeedback")?.value);
  const selectedEvent = clean($("eventType")?.value);
  const customEvent = clean($("customEventType")?.value);
  const event = selectedEvent === "Other" ? customEvent : selectedEvent;

  if (!feedback) {
    alert("Please enter feedback in the customer's own words before creating a draft.");
    $("customerFeedback")?.focus();
    return null;
  }

  if (selectedEvent === "Other" && !customEvent) {
    alert("Please enter the event type, or choose a different event.");
    $("customEventType")?.focus();
    return null;
  }

  return { feedback, event };
}

/*
 * This tool deliberately does not invent ratings, service claims, dishes,
 * guest reactions, recommendations, or first-person experiences.
 * It only lightly formats the customer's supplied feedback.
 */
function createDraft(data) {
  const feedback = data.feedback;
  const eventPrefix = data.event
    ? `For the ${data.event.toLowerCase()}, `
    : "";

  // Keep the customer's wording intact. Only add context if the customer
  // has not already mentioned the event in their own feedback.
  if (!data.event || feedback.toLowerCase().includes(data.event.toLowerCase())) {
    return feedback;
  }

  return `${eventPrefix}${feedback.charAt(0).toLowerCase()}${feedback.slice(1)}`;
}

function generateDraft() {
  const data = getCustomerFeedback();
  if (!data) return;

  $("reviewOutput").value = createDraft(data);
  $("formScreen").classList.add("hidden");
  $("resultScreen").classList.remove("hidden");
}

async function copyReviewToClipboard() {
  const output = $("reviewOutput");
  if (!output || !clean(output.value)) return false;

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(output.value);
    } else {
      output.focus();
      output.select();
      if (!document.execCommand("copy")) throw new Error("Copy failed");
    }
    return true;
  } catch (error) {
    output.focus();
    output.select();
    alert("Please copy the selected draft manually.");
    return false;
  }
}

async function copyReviewAndOpenGoogle() {
  const copied = await copyReviewToClipboard();
  if (copied) window.open(GOOGLE_REVIEW_URL, "_blank", "noopener");
}

function showForm() {
  $("resultScreen").classList.add("hidden");
  $("formScreen").classList.remove("hidden");
}

setupOtherEventType();

if ($("generateBtn")) $("generateBtn").onclick = generateDraft;
if ($("copyGoogleBtn")) $("copyGoogleBtn").onclick = copyReviewAndOpenGoogle;
if ($("againBtn")) $("againBtn").onclick = showForm;
