/* The rules of the "Let's talk" form. The form and the server both use them. */
export const LIMITS = { name: 80, email: 120, what: 2000, why: 1000 };

/** Returns { field: "what is wrong" }, empty when everything is fine. */
export function checkTalk({ name, email, what, why }) {
  const wrong = {};
  if (!name) wrong.name = "name is empty";
  if (!email) wrong.email = "email is empty, I need it to reply";
  else if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(email)) wrong.email = "this is not a valid email";
  if (!what) wrong.what = "what is empty";
  else if (what.length < 10) wrong.what = "a few more words, please";
  for (const [key, value] of Object.entries({ name, email, what, why })) {
    if (value.length > LIMITS[key]) wrong[key] = `too long, ${LIMITS[key]} characters at most`;
  }
  return wrong;
}

/** Keeps only the four fields, as trimmed text. */
export const cleanTalk = (data) =>
  Object.fromEntries(Object.keys(LIMITS).map((key) => [key, typeof data?.[key] === "string" ? data[key].trim() : ""]));
