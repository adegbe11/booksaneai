import { THEMES, chapterLabel, chapterOpening, fontFaceCss, fontStack, resolveDesign, themeCss } from './themes';

export interface Look { id: string; name: string; label: string; text: string }

const TEXT = ['By dawn the mist had lifted just enough for Clara to see the boat. It was smaller than she remembered, its green paint worn away along the sides.', 'The boatman held out his hand. She gave him the key, but he shook his head and pointed to the empty seat beside him.', '“You’ll need that when we get there,” he said.', 'They did not speak again until the shore was gone. The oars rose and fell. Water ran along the blades and dropped in small bright beads, and each one left a ring that widened until it met the next.', '“How long has it been?” he asked.', '“Nineteen years.”', 'He nodded as if the number were a kind of weather. Behind them the house grew small, then grey, and then it was only a place in the mist where a house might have been.'];

/** A chapter opening in each theme, made by the same rules that make the printed book, for the home page. */
export function chapterLooks(ids: string[]): { looks: Look[]; css: string; fonts: string } {
  const fonts = new Set<Parameters<typeof fontStack>[0]>(); let css = '';
  const looks = ids.map(id => {
    const theme = THEMES.find(t => t.id === id)!, d = resolveDesign({ theme: id, fontSize: 11, lineHeight: 1.5 });
    fonts.add(d.body); fonts.add(d.heading);
    css += `.look-${id}{font-family:${fontStack(d.body)};${themeCss(d).replace(/\bh1\b/g, 'b')}}`;
    return { id, name: theme.name, label: chapterLabel(d.label, 1), text: chapterOpening(TEXT.map(p => `<p>${p}</p>`).join(''), d) };
  });
  return { looks, css, fonts: fontFaceCss(fonts) };
}
