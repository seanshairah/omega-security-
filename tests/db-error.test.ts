import { test } from "node:test";
import assert from "node:assert/strict";
import { describeDbError, withConnectTimeout } from "../src/lib/db-error";

test("a Prisma connection error keeps its useful line, with the host removed", () => {
  const e = Object.assign(new Error("\nInvalid `prisma.$queryRaw()` invocation:\n\n\nCan't reach database server at `ep-aged-cloud-b5fndkd2-pooler.c-7.us-east-2.aws.neon.tech:5432`\n\nPlease make sure your database server is running at `ep-aged-cloud-b5fndkd2-pooler.c-7.us-east-2.aws.neon.tech:5432`."), { code: "P1001" });
  const out = describeDbError(e);
  assert.ok(out.startsWith("P1001: "), out);
  assert.ok(!out.includes("neon.tech") && !out.includes("5432"), out);
  assert.ok(/running at/i.test(out), out);
});

test("an empty or odd error still says something", () => {
  assert.equal(describeDbError(new Error("")), "Error");
  assert.equal(describeDbError("boom"), "boom");
  assert.equal(describeDbError(undefined), "unknown database error");
});

test("the connect timeout is added once and never overrides an existing one", () => {
  assert.equal(withConnectTimeout("postgresql://u:p@h/db?sslmode=require"), "postgresql://u:p@h/db?sslmode=require&connect_timeout=20");
  assert.equal(withConnectTimeout("postgresql://u:p@h/db"), "postgresql://u:p@h/db?connect_timeout=20");
  assert.equal(withConnectTimeout("postgresql://u:p@h/db?connect_timeout=5"), "postgresql://u:p@h/db?connect_timeout=5");
  assert.equal(withConnectTimeout(""), "");
});
