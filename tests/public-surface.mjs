import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

const index = read('../dist/index.d.ts');
const typeIndex = read('../dist/types/index.d.ts');
const rolesService = read('../dist/services/roles.d.ts');
const roleTypes = read('../dist/types/roles.d.ts');

for (const domain of ['levels', 'competencies', 'endorsements']) {
  assert.doesNotMatch(index, new RegExp(`readonly ${domain}:`));
  assert.equal(
    existsSync(new URL(`../dist/services/${domain}.d.ts`, import.meta.url)),
    false
  );
  assert.equal(
    existsSync(new URL(`../dist/types/${domain}.d.ts`, import.meta.url)),
    false
  );
}

assert.doesNotMatch(typeIndex, /\.\/(levels|competencies|endorsements)/);
assert.doesNotMatch(rolesService, /updateLevels/);
assert.doesNotMatch(roleTypes, /levelIds|RoleLevelInput|RolesUpdateLevelsInput/);

assert.match(index, /readonly roles: RolesService/);
assert.match(rolesService, /list\(/);
assert.match(rolesService, /create\(/);
assert.match(rolesService, /update\(/);
assert.match(rolesService, /delete\(/);

// Client headers and the API contract option.
import { createRequire } from 'node:module';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

assert.match(index, /QuinnApiContract/);
assert.match(read('../dist/config.d.ts'), /contract\?: QuinnApiContract/);

const { Quinn } = createRequire(import.meta.url)('../dist/index.js');
const dir = mkdtempSync(join(tmpdir(), 'quinn-sdk-surface-'));
const noFile = join(dir, 'missing.json');
const base = { apiUrl: 'https://api.example.test', token: 't', orgId: 'o', configPath: noFile };
const headersOf = (config) => new Quinn(config).http.defaults.headers;
delete process.env.QUINN_API_CONTRACT;

const v1 = headersOf(base);
assert.equal(v1['x-lp-client'], 'quinn-sdk');
assert.equal(v1['x-lp-contract'], undefined);

assert.equal(headersOf({ ...base, contract: 2 })['x-lp-contract'], '2');
assert.equal(headersOf({ ...base, contract: 1 })['x-lp-contract'], undefined);

process.env.QUINN_API_CONTRACT = '2';
assert.equal(headersOf(base)['x-lp-contract'], '2');
assert.equal(headersOf({ ...base, contract: 1 })['x-lp-contract'], undefined);
process.env.QUINN_API_CONTRACT = '3';
assert.equal(headersOf(base)['x-lp-contract'], '3');
assert.equal(headersOf({ ...base, contract: 2 })['x-lp-contract'], '2');
process.env.QUINN_API_CONTRACT = '4';
assert.throws(() => headersOf(base), /invalid contract/);
delete process.env.QUINN_API_CONTRACT;

const file = join(dir, 'config.json');
writeFileSync(file, JSON.stringify({ contract: 2 }));
assert.equal(headersOf({ ...base, configPath: file })['x-lp-contract'], '2');

// Career Paths: reads go to the platform routes; writes need mutation access.
{
  assert.match(index, /readonly careerPaths: CareerPathsService/);
  const careerService = read('../dist/services/career-paths.d.ts');
  for (const method of [
    'expressInterest',
    'withdrawInterest',
    'listInterests',
    'getInterest',
    'decideInterest',
    'addMember',
    'getSkillTargets',
    'setSkillTargets',
  ]) {
    assert.match(careerService, new RegExp(`${method}\\(`));
  }
  assert.match(typeIndex, /\.\/career-paths/);

  const calls = [];
  const record = (method) => async (url, a, b) => {
    calls.push([method, url, method === 'GET' || method === 'DELETE' ? undefined : a]);
    return { data: {} };
  };
  const fakeHttp = {
    defaults: { headers: {} },
    get: record('GET'),
    post: record('POST'),
    put: record('PUT'),
    delete: record('DELETE'),
  };
  const readOnly = new Quinn({ ...base, httpClient: fakeHttp, allowQuinnMutation: false });
  await readOnly.careerPaths.listInterests({ roleId: 'r 1' });
  await readOnly.careerPaths.getInterest({ interestId: 'i1' });
  await readOnly.careerPaths.getSkillTargets({ roleId: 'r1' });
  assert.deepEqual(calls, [
    ['GET', '/career-paths/r%201/interests', undefined],
    ['GET', '/career-path-interests/i1', undefined],
    ['GET', '/roles/r1/skill-targets', undefined],
  ]);
  for (const write of [
    () => readOnly.careerPaths.expressInterest({ roleId: 'r1' }),
    () => readOnly.careerPaths.withdrawInterest({ roleId: 'r1' }),
    () => readOnly.careerPaths.decideInterest({ interestId: 'i1', decision: 'add' }),
    () => readOnly.careerPaths.addMember({ roleId: 'r1', uid: 'u1' }),
    () =>
      readOnly.careerPaths.setSkillTargets({
        roleId: 'r1',
        targets: [{ skillRubricId: 's1', tier: 'can_support' }],
      }),
  ]) {
    await assert.rejects(write, /mutation blocked/);
  }
  assert.equal(calls.length, 3, 'a blocked write sends nothing');

  const approved = new Quinn({ ...base, httpClient: fakeHttp, allowQuinnMutation: true });
  await approved.careerPaths.expressInterest({ roleId: 'r1' });
  await approved.careerPaths.withdrawInterest({ roleId: 'r1' });
  await approved.careerPaths.decideInterest({ interestId: 'i1', decision: 'not_now' });
  await approved.careerPaths.addMember({ roleId: 'r1', uid: 'u1' });
  await approved.careerPaths.setSkillTargets({
    roleId: 'r1',
    targets: [{ skillRubricId: 's1', tier: '' }],
  });
  assert.deepEqual(calls.slice(3), [
    ['POST', '/career-paths/r1/interest', undefined],
    ['DELETE', '/career-paths/r1/interest', undefined],
    ['POST', '/career-path-interests/i1/decide', { decision: 'not_now' }],
    ['POST', '/career-paths/r1/members', { uid: 'u1' }],
    ['PUT', '/roles/r1/skill-targets', { targets: [{ skillRubricId: 's1', tier: '' }] }],
  ]);
}
