// SPDX-License-Identifier: GPL-3.0-or-later
type Child = Node | string | false | undefined
type Props = Record<string, string | boolean | undefined | ((e: Event) => void)>

/** Une ponctuation double ne part jamais seule à la ligne. */
export const french = (text: string): string => text.replace(/ (?=[?!:;»])/g, '\u00a0').replace(/« /g, '«\u00a0')

/** Crée un élément. Les textes restent des textes : jamais de HTML venu d'une enquête. */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag)
  for (const [name, value] of Object.entries(props)) {
    if (typeof value === 'function') el.addEventListener(name, value)
    else if (value === true) el.setAttribute(name, '')
    else if (typeof value === 'string') el.setAttribute(name, value)
  }
  el.append(...children.filter((x): x is Node | string => x !== false && x !== undefined)
    .map((x) => typeof x === 'string' ? french(x) : x))
  return el
}
