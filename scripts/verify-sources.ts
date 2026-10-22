import {
  politeFetch,
  parseJSONLD,
  parseICal,
  parseRSS,
} from "../src/worker/aggregator";
const candidates = [
  ["https://aideadlin.es/ai-deadlines.ics", "ical"],
  ["https://llv22.github.io/ai-deadlines/ai-deadlines.ics", "ical"],
  ["https://www.python.org/events/python-events/?format=ical", "ical"],
  ["https://www.aclweb.org/portal/events", "jsonld"],
  ["https://www.sigarab.org/", "jsonld"],
  ["https://www.eventbrite.com/d/online/arabic--events/", "jsonld"],
  ["https://lu.ma/ai", "jsonld"],
];
for (const [url, format] of candidates) {
  try {
    const r = await politeFetch(url);
    const body = await r.text();
    console.log(
      JSON.stringify({
        url,
        status: r.status,
        robotsAllowed: true,
        events: (format === "ical"
          ? parseICal
          : format === "rss"
            ? parseRSS
            : parseJSONLD)(body).length,
        checked: new Date().toISOString(),
      }),
    );
  } catch (e) {
    console.log(
      JSON.stringify({
        url,
        error: e instanceof Error ? e.message : "failed",
        checked: new Date().toISOString(),
      }),
    );
  }
}
