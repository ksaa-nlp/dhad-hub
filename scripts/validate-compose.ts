import { readFileSync } from "node:fs";
import { parse } from "yaml";
import assert from "node:assert/strict";
const compose = parse(readFileSync("docker-compose.yml", "utf8"), {
  merge: true,
});
assert.equal(Object.keys(compose.services).length, 4);
for (const service of ["app", "worker", "migrate"]) {
  assert.deepEqual(compose.services[service].env_file, [
    { path: ".env", required: false },
  ]);
  assert.ok(compose.services[service].environment.DATABASE_URL);
}
for (const service of ["app", "worker"]) {
  assert.equal(
    compose.services[service].depends_on.migrate.condition,
    "service_completed_successfully",
  );
  assert.ok(compose.services[service].healthcheck.test);
}
assert.ok(compose.services.db.healthcheck.test);
console.log(
  "Compose YAML PASS: 4 services, optional .env, environment, migration gates, app/DB/worker healthchecks.",
);
