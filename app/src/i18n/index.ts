import { type Lang, useLang } from '../data/device';

/** Every language must have exactly the same keys; TypeScript reports a missing one. */
export function defineMessages<K extends string>(messages: Record<Lang, Record<K, string>>) {
  return messages;
}

/** Texts in the chosen language: `const t = useMessages(tracking)`, then `t.title`. */
export function useMessages<K extends string>(messages: Record<Lang, Record<K, string>>): Record<K, string> {
  const [lang] = useLang();
  return messages[lang];
}
