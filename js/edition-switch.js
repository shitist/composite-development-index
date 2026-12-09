function countryHash(countryCode) {
  return `#country/${countryCode}`;
}

export function replaceCountryHash(countryCode) {
  window.history.replaceState(window.history.state, "", countryHash(countryCode));
}

export function updateEditionLink(language, route, countryCode) {
  const link = document.querySelector("#edition-switch");
  const target = new URL(link.href);
  target.search = window.location.search;
  target.searchParams.set("lang", language);
  target.hash = route === "country" ? countryHash(countryCode) : route;
  link.href = target.href;
}
