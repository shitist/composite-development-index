export function updateEditionLink(language, route, countryCode) {
  const link = document.querySelector("#edition-switch");
  const target = new URL(link.href);
  target.search = window.location.search;
  target.searchParams.set("lang", language);
  target.hash = route === "country" ? `country/${countryCode}` : route;
  link.href = target.href;
}
