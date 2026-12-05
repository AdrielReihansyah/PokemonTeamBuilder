import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addMember,
  getTeam,
  MAX_TEAM_SIZE,
  removeMember,
  updateMember,
} from "./teamStore.js";
import { getBuildRecommendations } from "./buildRecommendations.js";
import { validateMemberPatch, validateNewMember, validateNewTeam } from "./teamValidation.js";

const validMember = { pokemonId: 25, name: "Pikachu", role: "speedster" };

test("validateNewMember accepts a valid body and normalizes it", () => {
  const result = validateNewMember({ ...validMember, nickname: "  Sparky ", notes: "Lead" });
  assert.deepEqual(result, {
    ok: true,
    value: { pokemonId: 25, name: "pikachu", role: "speedster", nickname: "Sparky", notes: "Lead" },
  });
});

test("validateNewMember rejects each required field", () => {
  const cases = [
    [{ ...validMember, pokemonId: 0 }, /pokemonId/],
    [{ ...validMember, pokemonId: "25" }, /pokemonId/],
    [{ ...validMember, name: "   " }, /name/],
    [{ ...validMember, role: "healer" }, /role/],
    [{ ...validMember, notes: 42 }, /notes/],
    [null, /objek JSON/],
  ];
  for (const [body, message] of cases) {
    const result = validateNewMember(body);
    assert.equal(result.ok, false);
    assert.match(result.error, message);
  }
});

test("validateMemberPatch keeps only provided fields and rejects bad role or empty body", () => {
  assert.deepEqual(validateMemberPatch({ notes: "Switch in late" }), {
    ok: true,
    value: { notes: "Switch in late" },
  });
  assert.match(validateMemberPatch({ role: "boss" }).error, /role/);
  assert.match(validateMemberPatch({}).error, /minimal satu field/);
});

test("teamStore adds, updates and removes members", () => {
  const member = addMember({ ...validMember, nickname: "", notes: "" });
  assert.ok(member.id);
  assert.ok(getTeam().includes(member));

  assert.equal(updateMember(member.id, { role: "tank" }).role, "tank");
  assert.equal(updateMember("missing-id", { role: "tank" }), undefined);

  assert.equal(removeMember(member.id), true);
  assert.equal(removeMember(member.id), false);
});

test("validateNewTeam validates team name and description", () => {
  assert.equal(validateNewTeam({ name: "  " }).ok, false);
  const validTeam = validateNewTeam({ name: "Tim 1", description: "Fokus speed" });
  assert.deepEqual(validTeam, { ok: true, value: { name: "Tim 1", description: "Fokus speed" } });
  assert.equal(MAX_TEAM_SIZE, 6);
});

test("getBuildRecommendations detects missing roles and full ideal team", () => {
  assert.equal(getBuildRecommendations([]).status, "Kosong");
  const partial = getBuildRecommendations([{ role: "attacker" }]);
  assert.equal(partial.status, "Perlu dilengkapi");
  assert.ok(partial.tips.some((tip) => tip.title.includes("Tank")));

  const ideal = getBuildRecommendations([
    { role: "attacker" },
    { role: "speedster" },
    { role: "tank" },
    { role: "defender" },
    { role: "support" },
    { role: "attacker" },
  ]);
  assert.equal(ideal.status, "Ideal");
});
