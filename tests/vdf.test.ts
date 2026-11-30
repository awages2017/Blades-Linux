import { describe, expect, it } from 'vitest';
import { parseVdf, vdfGet } from '../shared/vdf';
import { parseLoginUsers } from '../electron/steam';

const LOGINUSERS = `"users"
{
	"76561198000000001"
	{
		"AccountName"		"oldaccount"
		"PersonaName"		"Old Me"
		"RememberPassword"		"1"
		"MostRecent"		"0"
		"Timestamp"		"1600000000"
	}
	"76561198000000002"
	{
		"AccountName"		"mainaccount"
		"PersonaName"		"Blade \\"The\\" Runner"
		"MostRecent"		"1"
		"Timestamp"		"1700000000"
	}
}
`;

describe('parseVdf', () => {
  it('parses nested objects, escapes and comments', () => {
    const v = parseVdf(`// comment\n"root" { "a" "1" "b" { "c" "x\\ty" } }`);
    expect(v).toEqual({ root: { a: '1', b: { c: 'x\ty' } } });
  });
  it('looks up keys case-insensitively', () => {
    const v = parseVdf(`"AppState" { "appid" "570" }`);
    expect(vdfGet(vdfGet(v, 'appstate'), 'AppID')).toBe('570');
  });
});

describe('parseLoginUsers', () => {
  it('returns Steam accounts, most recent first', () => {
    const users = parseLoginUsers(LOGINUSERS);
    expect(users.map((u) => u.accountName)).toEqual(['mainaccount', 'oldaccount']);
    expect(users[0]).toMatchObject({ steamId: '76561198000000002', personaName: 'Blade "The" Runner', mostRecent: true });
  });
  it('tolerates an empty or broken file', () => {
    expect(parseLoginUsers('')).toEqual([]);
    expect(parseLoginUsers('"users" {')).toEqual([]);
  });
});
