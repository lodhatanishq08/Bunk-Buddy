import assert from "node:assert/strict";
import test from "node:test";
import { normalizeUsername, sameOrigin, validNewPassword } from "./auth-input.ts";
import { userStorageKey } from "./user-storage.ts";

test("login canonicalizes usernames and rejects ambiguous or injected names",()=>{
  assert.equal(normalizeUsername("  Alex_01 "),"alex_01");
  for(const invalid of [null, {}, "ab", "name@example.com", "../alex", "alex spaces", "álex", "a".repeat(31)]) assert.equal(normalizeUsername(invalid),null);
});
test("password setup rejects short/oversized passwords without trimming passwords",()=>{
  assert.equal(validNewPassword("short"),false);
  assert.equal(validNewPassword("twelve spaces count"),true);
  assert.equal(validNewPassword("a".repeat(129)),false);
});
test("cross-origin login, password change and logout requests are rejected",()=>{
  assert.equal(sameOrigin("https://bunkbuddy.example","https://bunkbuddy.example/api/auth/login"),true);
  for(const origin of [null,"null","https://bunkbuddy.example.evil.test","http://bunkbuddy.example","https://bunkbuddy.example:444"])assert.equal(sameOrigin(origin,"https://bunkbuddy.example/api/auth/login"),false);
});
test("account workspace keys separate users and sections and never reuse demo keys",()=>{
  assert.notEqual(userStorageKey("alice","movies"),userStorageKey("bob","movies"));
  assert.notEqual(userStorageKey("alice","movies"),userStorageKey("alice","journal"));
  assert.notEqual(userStorageKey("alice","movies"),"bunkbuddy-movies-v1");
  assert.throws(()=>userStorageKey("","movies"));
});
