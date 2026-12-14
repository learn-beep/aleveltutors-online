import site from './data/site.json';

export function waLink(board: string, subject: string, base?: string) {
  const who = /^GCSE/.test(subject) ? `a ${subject} tutor` : board ? `an ${board} ${subject} tutor` : `an A-level ${subject} tutor`;
  const text = `Hi Tom, I'm looking for ${who}.`;
  return `${base ?? `https://wa.me/${site.whatsapp}`}?text=${encodeURIComponent(text)}`;
}

export function waGeneral() {
  const text = `Hi Tom, I'm looking for an A-level tutor.`;
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
}

export const host = (u: string) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
export const joinList = (a: string[]) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

export const acuityUrl = (id: number) => `https://app.acuityscheduling.com/schedule.php?owner=24708936&appointmentType=${id}`;

import subjectsData from './data/subjects.json';
export function teamStats() {
  // One entry per tutor: some teach two subjects (Tania, Liane), so join their lines and count them once.
  const byTutor = new Map<string, string>();
  for (const s of subjectsData as any[]) for (const [t, line] of Object.entries(s.tutorInfo ?? {})) byTutor.set(t, `${byTutor.get(t) ?? ''} ${line}`);
  const info = [...byTutor.values()];
  return {
    tutors: info.length,
    examiners: info.filter((t) => /examiner/i.test(t)).length,
    heads: info.filter((t) => /head of/i.test(t)).length,
  };
}

import revisionOnly from './data/revision-sites.json';
// Every free revision site: the subjects we tutor, plus sites and board sections with no named tutor yet (revision-sites.json).
export function revisionSites() {
  const extra = revisionOnly as any[];
  const tutored = (subjectsData as any[]).filter((s) => s.site && !s.external).map((s) => ({
    name: s.name as string, site: s.site as string, tutored: true,
    boards: [...s.boards.filter((b: any) => b.path), ...extra.filter((e) => e.extends === s.slug).flatMap((e) => e.boards)],
  }));
  const only = extra.filter((e) => !e.extends).map((e) => ({ name: e.name as string, site: e.site as string, tutored: false, boards: e.boards }));
  const gcse = tutored.filter((s) => /^GCSE/.test(s.name));
  return [...tutored.filter((s) => !/^GCSE/.test(s.name)), ...only, ...gcse];
}
