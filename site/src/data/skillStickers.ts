// 抽离自 yubai_memory_20.html · 20 枚漫画模切贴纸图标 + 3×3 魔方 6 面映射
export type SkillGroupId = 'core' | 'design' | 'data' | 'office' | 'ai' | 'media';

export interface SkillSticker {
  id: string;
  group: Exclude<SkillGroupId, 'core'>;
  name: string;
  tilt: string;
  svg: string;
}

export interface CubeFaceSpec {
  index: number;
  faceKey: 'front' | 'right' | 'back' | 'left' | 'top' | 'bottom';
  groupId: SkillGroupId;
  code: string;
  enTitle: string;
  zhTitle: string;
  bg: string;
  accent: string;
  darkFace?: boolean;
  summary: string;
  rotX: number;
  rotY: number;
  stickerNames: string[];
}

export const skillStickers: SkillSticker[] = [
  {
    id: '01',
    group: 'design',
    name: 'Ps',
    tilt: '-4deg',
    svg: `<svg class="sticker-svg" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Adobe Photoshop"><defs><clipPath id="st-01-clip"><rect x="8" y="8" width="72" height="72" rx="13"/></clipPath></defs><rect x="3" y="3" width="82" height="82" rx="16" fill="#FFFFFF"/><rect x="8" y="8" width="72" height="72" rx="13" fill="#DCE4EC" stroke="#141518" stroke-opacity="0.14" stroke-width="1"/><rect x="17" y="17" width="54" height="54" rx="11" fill="#001E36"/><text x="44" y="53.5" text-anchor="middle" font-family="ui-sans-serif, system-ui, -apple-system, sans-serif" font-size="29" font-weight="700" letter-spacing="-1" fill="#31A8FF">Ps</text><g clip-path="url(#st-01-clip)" pointer-events="none"><rect x="-12" y="15" width="112" height="12" transform="rotate(15 44 44)" fill="#FFFFFF" fill-opacity="0.14"/></g></svg>`,
  },
  {
    id: '02',
    group: 'design',
    name: 'Ai',
    tilt: '3deg',
    svg: `<svg class="sticker-svg" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Adobe Illustrator"><defs><clipPath id="st-02-clip"><rect x="8" y="8" width="72" height="72" rx="13"/></clipPath></defs><rect x="3" y="3" width="82" height="82" rx="16" fill="#FFFFFF"/><rect x="8" y="8" width="72" height="72" rx="13" fill="#DCE4EC" stroke="#141518" stroke-opacity="0.14" stroke-width="1"/><rect x="17" y="17" width="54" height="54" rx="11" fill="#330000"/><text x="44" y="53.5" text-anchor="middle" font-family="ui-sans-serif, system-ui, -apple-system, sans-serif" font-size="29" font-weight="700" letter-spacing="-0.5" fill="#FF9A00">Ai</text><g clip-path="url(#st-02-clip)" pointer-events="none"><rect x="-12" y="15" width="112" height="12" transform="rotate(15 44 44)" fill="#FFFFFF" fill-opacity="0.14"/></g></svg>`,
  },
  {
    id: '03',
    group: 'design',
    name: 'Figma',
    tilt: '-2deg',
    svg: `<svg class="sticker-svg" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Figma"><defs><clipPath id="st-03-clip"><rect x="8" y="8" width="72" height="72" rx="13"/></clipPath></defs><rect x="3" y="3" width="82" height="82" rx="16" fill="#FFFFFF"/><rect x="8" y="8" width="72" height="72" rx="13" fill="#DCE4EC" stroke="#141518" stroke-opacity="0.14" stroke-width="1"/><rect x="17" y="17" width="54" height="54" rx="12" fill="#1E1E1E"/><g transform="translate(0.5, 0)"><path d="M35.5 23 H43.5 V37 H35.5 A7 7 0 0 1 35.5 23 Z" fill="#F24E1E"/><path d="M43.5 23 H51.5 A7 7 0 0 1 51.5 37 H43.5 V23 Z" fill="#FF7262"/><path d="M35.5 37 H43.5 V51 H35.5 A7 7 0 0 1 35.5 37 Z" fill="#A259FF"/><circle cx="50.5" cy="44" r="7" fill="#1ABCFE"/><path d="M35.5 51 H43.5 V58 A7 7 0 1 1 35.5 51 Z" fill="#0ACF83"/></g><g clip-path="url(#st-03-clip)" pointer-events="none"><rect x="-12" y="15" width="112" height="12" transform="rotate(15 44 44)" fill="#FFFFFF" fill-opacity="0.14"/></g></svg>`,
  },
  {
    id: '04',
    group: 'design',
    name: 'Canva',
    tilt: '4deg',
    svg: `<svg class="sticker-svg" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Canva"><defs><clipPath id="st-04-clip"><rect x="8" y="8" width="72" height="72" rx="13"/></clipPath><linearGradient id="st-04-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#00C4CC"/><stop offset="50%" stop-color="#2D7FF9"/><stop offset="100%" stop-color="#7D2AE8"/></linearGradient></defs><rect x="3" y="3" width="82" height="82" rx="16" fill="#FFFFFF"/><rect x="8" y="8" width="72" height="72" rx="13" fill="#DCE4EC" stroke="#141518" stroke-opacity="0.14" stroke-width="1"/><circle cx="44" cy="44" r="26" fill="url(#st-04-grad)"/><path d="M52.5 34.5 C49.5 30.2, 42.5 29.8, 37.5 34.8 C32 40.3, 32.2 50, 38.2 54.6 C43.5 58.6, 50.2 56.2, 53.5 50.8" fill="none" stroke="#FFFFFF" stroke-width="5.2" stroke-linecap="round"/><g clip-path="url(#st-04-clip)" pointer-events="none"><rect x="-12" y="15" width="112" height="12" transform="rotate(15 44 44)" fill="#FFFFFF" fill-opacity="0.14"/></g></svg>`,
  },
  {
    id: '05',
    group: 'data',
    name: 'SQL',
    tilt: '-3deg',
    svg: `<svg class="sticker-svg" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="SQL"><defs><clipPath id="st-05-clip"><rect x="8" y="8" width="72" height="72" rx="13"/></clipPath><linearGradient id="st-05-body" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#1D4ED8"/><stop offset="40%" stop-color="#3B82F6"/><stop offset="100%" stop-color="#1E40AF"/></linearGradient></defs><rect x="3" y="3" width="82" height="82" rx="16" fill="#FFFFFF"/><rect x="8" y="8" width="72" height="72" rx="13" fill="#DFECE2" stroke="#141518" stroke-opacity="0.14" stroke-width="1"/><path d="M23 26 V59 C23 63.4 32.4 67 44 67 C55.6 67 65 63.4 65 59 V26 Z" fill="url(#st-05-body)"/><ellipse cx="44" cy="26" rx="21" ry="7.2" fill="#93C5FD"/><path d="M23 37 C23 41.4 32.4 45 44 45 C55.6 45 65 41.4 65 37" fill="none" stroke="#FFFFFF" stroke-opacity="0.85" stroke-width="2"/><path d="M23 48 C23 52.4 32.4 56 44 56 C55.6 56 65 52.4 65 48" fill="none" stroke="#FFFFFF" stroke-opacity="0.85" stroke-width="2"/><text x="44" y="63.5" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif" font-size="9.5" font-weight="800" fill="#FFFFFF" letter-spacing="0.8">SQL</text><g clip-path="url(#st-05-clip)" pointer-events="none"><rect x="-12" y="15" width="112" height="12" transform="rotate(15 44 44)" fill="#FFFFFF" fill-opacity="0.14"/></g></svg>`,
  },
  {
    id: '06',
    group: 'data',
    name: 'Power BI',
    tilt: '-4deg',
    svg: `<svg class="sticker-svg" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Power BI"><defs><clipPath id="st-06-clip"><rect x="8" y="8" width="72" height="72" rx="13"/></clipPath><linearGradient id="st-06-g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#E6AD10"/><stop offset="100%" stop-color="#C87C00"/></linearGradient><linearGradient id="st-06-g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F6D751"/><stop offset="100%" stop-color="#E6AD10"/></linearGradient><linearGradient id="st-06-g3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#F2C811"/></linearGradient></defs><rect x="3" y="3" width="82" height="82" rx="16" fill="#FFFFFF"/><rect x="8" y="8" width="72" height="72" rx="13" fill="#DFECE2" stroke="#141518" stroke-opacity="0.14" stroke-width="1"/><rect x="46" y="19" width="19" height="50" rx="3.5" fill="url(#st-06-g1)"/><rect x="34.5" y="31" width="19" height="38" rx="3.5" fill="url(#st-06-g2)"/><rect x="23" y="44" width="19" height="25" rx="3.5" fill="url(#st-06-g3)"/><g clip-path="url(#st-06-clip)" pointer-events="none"><rect x="-12" y="15" width="112" height="12" transform="rotate(15 44 44)" fill="#FFFFFF" fill-opacity="0.14"/></g></svg>`,
  },
  {
    id: '07',
    group: 'data',
    name: 'SPSS',
    tilt: '3deg',
    svg: `<svg class="sticker-svg" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="IBM SPSS"><defs><clipPath id="st-07-clip"><rect x="8" y="8" width="72" height="72" rx="13"/></clipPath></defs><rect x="3" y="3" width="82" height="82" rx="16" fill="#FFFFFF"/><rect x="8" y="8" width="72" height="72" rx="13" fill="#DFECE2" stroke="#141518" stroke-opacity="0.14" stroke-width="1"/><rect x="17" y="17" width="54" height="54" rx="11" fill="#0F62FE"/><path d="M23 49 C29 49, 34 26, 44 26 C54 26, 59 49, 65 49" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round"/><line x1="22" y1="49" x2="66" y2="49" stroke="#93C5FD" stroke-width="1.6" stroke-linecap="round"/><circle cx="44" cy="26" r="2.6" fill="#FFFFFF"/><text x="44" y="63.5" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif" font-size="11.5" font-weight="800" fill="#FFFFFF" letter-spacing="0.8">SPSS</text><g clip-path="url(#st-07-clip)" pointer-events="none"><rect x="-12" y="15" width="112" height="12" transform="rotate(15 44 44)" fill="#FFFFFF" fill-opacity="0.14"/></g></svg>`,
  },
  {
    id: '08',
    group: 'data',
    name: '问卷星',
    tilt: '-2deg',
    svg: `<svg class="sticker-svg" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="问卷星"><defs><clipPath id="st-08-clip"><rect x="8" y="8" width="72" height="72" rx="13"/></clipPath></defs><rect x="3" y="3" width="82" height="82" rx="16" fill="#FFFFFF"/><rect x="8" y="8" width="72" height="72" rx="13" fill="#DFECE2" stroke="#141518" stroke-opacity="0.14" stroke-width="1"/><rect x="17" y="17" width="54" height="54" rx="12" fill="#1890FF"/><rect x="27" y="24" width="32" height="39" rx="4" fill="#FFFFFF"/><line x1="33" y1="33" x2="53" y2="33" stroke="#1890FF" stroke-width="2.6" stroke-linecap="round"/><line x1="33" y1="41" x2="53" y2="41" stroke="#1890FF" stroke-width="2.6" stroke-linecap="round"/><line x1="33" y1="49" x2="45" y2="49" stroke="#1890FF" stroke-width="2.6" stroke-linecap="round"/><polygon points="58,43 60.6,49 67,49.6 62.1,53.9 63.6,60.3 58,56.9 52.4,60.3 53.9,53.9 49,49.6 55.4,49" fill="#FFB800"/><g clip-path="url(#st-08-clip)" pointer-events="none"><rect x="-12" y="15" width="112" height="12" transform="rotate(15 44 44)" fill="#FFFFFF" fill-opacity="0.14"/></g></svg>`,
  },
  {
    id: '09',
    group: 'office',
    name: 'Word',
    tilt: '4deg',
    svg: `<svg class="sticker-svg" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Microsoft Word"><defs><clipPath id="st-09-clip"><rect x="8" y="8" width="72" height="72" rx="13"/></clipPath><clipPath id="st-09-doc"><rect x="30" y="21" width="38" height="46" rx="4"/></clipPath></defs><rect x="3" y="3" width="82" height="82" rx="16" fill="#FFFFFF"/><rect x="8" y="8" width="72" height="72" rx="13" fill="#EFECE6" stroke="#141518" stroke-opacity="0.14" stroke-width="1"/><g clip-path="url(#st-09-doc)"><rect x="30" y="21" width="38" height="11.5" fill="#41A5EE"/><rect x="30" y="32.5" width="38" height="11.5" fill="#2B7CD3"/><rect x="30" y="44" width="38" height="11.5" fill="#185ABD"/><rect x="30" y="55.5" width="38" height="11.5" fill="#103F91"/></g><rect x="18" y="31" width="26" height="26" rx="4.5" fill="#185ABD"/><text x="31" y="49.5" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif" font-size="17" font-weight="700" fill="#FFFFFF">W</text><g clip-path="url(#st-09-clip)" pointer-events="none"><rect x="-12" y="15" width="112" height="12" transform="rotate(15 44 44)" fill="#FFFFFF" fill-opacity="0.14"/></g></svg>`,
  },
  {
    id: '10',
    group: 'office',
    name: 'Excel',
    tilt: '-3deg',
    svg: `<svg class="sticker-svg" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Microsoft Excel"><defs><clipPath id="st-10-clip"><rect x="8" y="8" width="72" height="72" rx="13"/></clipPath><clipPath id="st-10-sheet"><rect x="30" y="21" width="38" height="46" rx="4"/></clipPath></defs><rect x="3" y="3" width="82" height="82" rx="16" fill="#FFFFFF"/><rect x="8" y="8" width="72" height="72" rx="13" fill="#EFECE6" stroke="#141518" stroke-opacity="0.14" stroke-width="1"/><g clip-path="url(#st-10-sheet)"><rect x="30" y="21" width="19" height="11.5" fill="#21A366"/><rect x="49" y="21" width="19" height="11.5" fill="#33C481"/><rect x="30" y="32.5" width="19" height="11.5" fill="#107C41"/><rect x="49" y="32.5" width="19" height="11.5" fill="#21A366"/><rect x="30" y="44" width="19" height="11.5" fill="#185C37"/><rect x="49" y="44" width="19" height="11.5" fill="#107C41"/><rect x="30" y="55.5" width="38" height="11.5" fill="#185C37"/></g><rect x="18" y="31" width="26" height="26" rx="4.5" fill="#107C41"/><text x="31" y="49.5" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif" font-size="17" font-weight="700" fill="#FFFFFF">X</text><g clip-path="url(#st-10-clip)" pointer-events="none"><rect x="-12" y="15" width="112" height="12" transform="rotate(15 44 44)" fill="#FFFFFF" fill-opacity="0.14"/></g></svg>`,
  },
  {
    id: '11',
    group: 'office',
    name: 'PPT',
    tilt: '-4deg',
    svg: `<svg class="sticker-svg" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Microsoft PowerPoint"><defs><clipPath id="st-11-clip"><rect x="8" y="8" width="72" height="72" rx="13"/></clipPath></defs><rect x="3" y="3" width="82" height="82" rx="16" fill="#FFFFFF"/><rect x="8" y="8" width="72" height="72" rx="13" fill="#EFECE6" stroke="#141518" stroke-opacity="0.14" stroke-width="1"/><circle cx="48" cy="44" r="21" fill="#D35230"/><path d="M48 44 L48 23 A21 21 0 0 0 27 44 Z" fill="#ED6C47"/><path d="M48 44 L48 23 A21 21 0 0 1 69 44 Z" fill="#FF8F6B"/><rect x="18" y="31" width="26" height="26" rx="4.5" fill="#C43E1C"/><text x="31" y="49.5" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif" font-size="17" font-weight="700" fill="#FFFFFF">P</text><g clip-path="url(#st-11-clip)" pointer-events="none"><rect x="-12" y="15" width="112" height="12" transform="rotate(15 44 44)" fill="#FFFFFF" fill-opacity="0.14"/></g></svg>`,
  },
  {
    id: '12',
    group: 'office',
    name: 'XMind',
    tilt: '3deg',
    svg: `<svg class="sticker-svg" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Xmind"><defs><clipPath id="st-12-clip"><rect x="8" y="8" width="72" height="72" rx="13"/></clipPath></defs><rect x="3" y="3" width="82" height="82" rx="16" fill="#FFFFFF"/><rect x="8" y="8" width="72" height="72" rx="13" fill="#EFECE6" stroke="#141518" stroke-opacity="0.14" stroke-width="1"/><rect x="17" y="17" width="54" height="54" rx="12" fill="#F54336"/><path d="M27 31 C33 31, 37.5 36.5, 44 41.5 C50.5 36.5, 55 31, 61 31 L56.5 38 C53.5 39, 50.5 41.5, 48 44 C50.5 46.5, 53.5 49, 56.5 50 L61 57 C55 57, 50.5 51.5, 44 46.5 C37.5 51.5, 33 57, 27 57 L31.5 50 C34.5 49, 37.5 46.5, 40 44 C37.5 41.5, 34.5 39, 31.5 38 Z" fill="#FFFFFF"/><g clip-path="url(#st-12-clip)" pointer-events="none"><rect x="-12" y="15" width="112" height="12" transform="rotate(15 44 44)" fill="#FFFFFF" fill-opacity="0.14"/></g></svg>`,
  },
  {
    id: '13',
    group: 'office',
    name: 'Obsidian',
    tilt: '-2deg',
    svg: `<svg class="sticker-svg" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Obsidian"><defs><clipPath id="st-13-clip"><rect x="8" y="8" width="72" height="72" rx="13"/></clipPath></defs><rect x="3" y="3" width="82" height="82" rx="16" fill="#FFFFFF"/><rect x="8" y="8" width="72" height="72" rx="13" fill="#EFECE6" stroke="#141518" stroke-opacity="0.14" stroke-width="1"/><polygon points="46,16 30,26 42,42" fill="#A88BFA"/><polygon points="46,16 64,35 42,42" fill="#7C3AED"/><polygon points="30,26 23,47 42,42" fill="#8B5CF6"/><polygon points="23,47 36,71 42,42" fill="#5B21B6"/><polygon points="42,42 36,71 58,66" fill="#6D28D9"/><polygon points="42,42 58,66 64,35" fill="#4C1D95"/><g clip-path="url(#st-13-clip)" pointer-events="none"><rect x="-12" y="15" width="112" height="12" transform="rotate(15 44 44)" fill="#FFFFFF" fill-opacity="0.14"/></g></svg>`,
  },
  {
    id: '14',
    group: 'ai',
    name: 'Gemini',
    tilt: '4deg',
    svg: `<svg class="sticker-svg" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Google Gemini"><defs><clipPath id="st-14-clip"><rect x="8" y="8" width="72" height="72" rx="13"/></clipPath><linearGradient id="st-14-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4796E3"/><stop offset="52%" stop-color="#9168C0"/><stop offset="100%" stop-color="#D96570"/></linearGradient></defs><rect x="3" y="3" width="82" height="82" rx="16" fill="#FFFFFF"/><rect x="8" y="8" width="72" height="72" rx="13" fill="#141518"/><path d="M44 17 C45.5 33.8 54.2 42.5 71 44 C54.2 45.5 45.5 54.2 44 71 C42.5 54.2 33.8 45.5 17 44 C33.8 42.5 42.5 33.8 44 17 Z" fill="url(#st-14-grad)"/><g clip-path="url(#st-14-clip)" pointer-events="none"><rect x="-12" y="15" width="112" height="12" transform="rotate(15 44 44)" fill="#FFFFFF" fill-opacity="0.14"/></g></svg>`,
  },
  {
    id: '15',
    group: 'ai',
    name: 'ChatGPT',
    tilt: '-3deg',
    svg: `<svg class="sticker-svg" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="ChatGPT"><defs><clipPath id="st-15-clip"><rect x="8" y="8" width="72" height="72" rx="13"/></clipPath></defs><rect x="3" y="3" width="82" height="82" rx="16" fill="#FFFFFF"/><rect x="8" y="8" width="72" height="72" rx="13" fill="#141518"/><rect x="17" y="17" width="54" height="54" rx="12" fill="#10A37F"/><g fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M44 23 C50 23, 54.2 28, 51.6 34 L44 38.5 L36.4 34 C33.8 28, 38 23, 44 23 Z"/><path d="M62.2 33.5 C65.2 38.7, 62.8 45.2, 56.6 46 L49 41.5 L49 32.5 C53.4 27.3, 59.2 28.3, 62.2 33.5 Z"/><path d="M62.2 54.5 C59.2 59.7, 53.4 60.7, 49 55.5 L49 46.5 L56.6 42 C62.8 42.8, 65.2 49.3, 62.2 54.5 Z"/><path d="M44 65 C38 65, 33.8 60, 36.4 54 L44 49.5 L51.6 54 C54.2 60, 50 65, 44 65 Z"/><path d="M25.8 54.5 C22.8 49.3, 25.2 42.8, 31.4 42 L39 46.5 L39 55.5 C34.6 60.7, 28.8 59.7, 25.8 54.5 Z"/><path d="M25.8 33.5 C28.8 28.3, 34.6 27.3, 39 32.5 L39 41.5 L31.4 46 C25.2 45.2, 22.8 38.7, 25.8 33.5 Z"/></g><g clip-path="url(#st-15-clip)" pointer-events="none"><rect x="-12" y="15" width="112" height="12" transform="rotate(15 44 44)" fill="#FFFFFF" fill-opacity="0.14"/></g></svg>`,
  },
  {
    id: '16',
    group: 'ai',
    name: '即梦',
    tilt: '-4deg',
    svg: `<svg class="sticker-svg" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="即梦 AI"><defs><clipPath id="st-16-clip"><rect x="8" y="8" width="72" height="72" rx="13"/></clipPath><linearGradient id="st-16-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#00E5FF"/><stop offset="50%" stop-color="#60A5FA"/><stop offset="100%" stop-color="#A855F7"/></linearGradient></defs><rect x="3" y="3" width="82" height="82" rx="16" fill="#FFFFFF"/><rect x="8" y="8" width="72" height="72" rx="13" fill="#141518"/><circle cx="44" cy="44" r="20" fill="none" stroke="url(#st-16-grad)" stroke-width="7"/><path d="M44 31 C45 39.5 48.5 43 57 44 C48.5 45 45 48.5 44 57 C43 48.5 39.5 45 31 44 C39.5 43 43 39.5 44 31 Z" fill="#FFFFFF"/><g clip-path="url(#st-16-clip)" pointer-events="none"><rect x="-12" y="15" width="112" height="12" transform="rotate(15 44 44)" fill="#FFFFFF" fill-opacity="0.14"/></g></svg>`,
  },
  {
    id: '17',
    group: 'media',
    name: '秀米',
    tilt: '3deg',
    svg: `<svg class="sticker-svg" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="秀米"><defs><clipPath id="st-17-clip"><rect x="8" y="8" width="72" height="72" rx="13"/></clipPath></defs><rect x="3" y="3" width="82" height="82" rx="16" fill="#FFFFFF"/><rect x="8" y="8" width="72" height="72" rx="13" fill="#F4DCE2" stroke="#141518" stroke-opacity="0.14" stroke-width="1"/><rect x="17" y="17" width="54" height="54" rx="12" fill="#FFFFFF"/><circle cx="44" cy="44" r="19" fill="#2CC17B"/><text x="44" y="51.5" text-anchor="middle" font-family="ui-sans-serif, 'PingFang SC', system-ui, sans-serif" font-size="22" font-weight="800" fill="#FFFFFF">秀</text><g clip-path="url(#st-17-clip)" pointer-events="none"><rect x="-12" y="15" width="112" height="12" transform="rotate(15 44 44)" fill="#FFFFFF" fill-opacity="0.14"/></g></svg>`,
  },
  {
    id: '18',
    group: 'media',
    name: '公众号',
    tilt: '-2deg',
    svg: `<svg class="sticker-svg" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="微信公众号"><defs><clipPath id="st-18-clip"><rect x="8" y="8" width="72" height="72" rx="13"/></clipPath></defs><rect x="3" y="3" width="82" height="82" rx="16" fill="#FFFFFF"/><rect x="8" y="8" width="72" height="72" rx="13" fill="#F4DCE2" stroke="#141518" stroke-opacity="0.14" stroke-width="1"/><rect x="17" y="17" width="54" height="54" rx="12" fill="#07C160"/><path d="M38.5 27 C29.4 27, 22 33.1, 22 40.6 C22 45 24.5 48.9, 28.4 51.4 L26.8 56.2 L32.2 53.3 C34.2 53.9, 36.3 54.2, 38.5 54.2 C47.6 54.2, 55 48.1, 55 40.6 C55 33.1, 47.6 27, 38.5 27 Z" fill="#FFFFFF"/><circle cx="33" cy="38.2" r="2.1" fill="#07C160"/><circle cx="44" cy="38.2" r="2.1" fill="#07C160"/><path d="M53.5 39.5 C46 39.5, 40 44.5, 40 50.6 C40 56.7, 46 61.7, 53.5 61.7 C55.1 61.7, 56.6 61.5, 58 61 L62.5 63.4 L61.2 59.3 C64.7 57.3, 67 54.2, 67 50.6 C67 44.5, 61 39.5, 53.5 39.5 Z" fill="#FFFFFF" stroke="#07C160" stroke-width="1.5"/><circle cx="49" cy="49.2" r="1.8" fill="#07C160"/><circle cx="58" cy="49.2" r="1.8" fill="#07C160"/><g clip-path="url(#st-18-clip)" pointer-events="none"><rect x="-12" y="15" width="112" height="12" transform="rotate(15 44 44)" fill="#FFFFFF" fill-opacity="0.14"/></g></svg>`,
  },
  {
    id: '19',
    group: 'media',
    name: '小红书',
    tilt: '4deg',
    svg: `<svg class="sticker-svg" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="小红书"><defs><clipPath id="st-19-clip"><rect x="8" y="8" width="72" height="72" rx="13"/></clipPath></defs><rect x="3" y="3" width="82" height="82" rx="16" fill="#FFFFFF"/><rect x="8" y="8" width="72" height="72" rx="13" fill="#F4DCE2" stroke="#141518" stroke-opacity="0.14" stroke-width="1"/><rect x="17" y="17" width="54" height="54" rx="12" fill="#FF2442"/><text x="44" y="49" text-anchor="middle" font-family="ui-sans-serif, 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif" font-size="14.5" font-weight="900" fill="#FFFFFF" letter-spacing="0.4">小红书</text><g clip-path="url(#st-19-clip)" pointer-events="none"><rect x="-12" y="15" width="112" height="12" transform="rotate(15 44 44)" fill="#FFFFFF" fill-opacity="0.14"/></g></svg>`,
  },
  {
    id: '20',
    group: 'media',
    name: '抖音',
    tilt: '-3deg',
    svg: `<svg class="sticker-svg" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="抖音"><defs><clipPath id="st-20-clip"><rect x="8" y="8" width="72" height="72" rx="13"/></clipPath></defs><rect x="3" y="3" width="82" height="82" rx="16" fill="#FFFFFF"/><rect x="8" y="8" width="72" height="72" rx="13" fill="#F4DCE2" stroke="#141518" stroke-opacity="0.14" stroke-width="1"/><rect x="17" y="17" width="54" height="54" rx="12" fill="#111111"/><path d="M47 26 V51.5 A9.5 9.5 0 1 1 37.5 42 V47.8 A3.8 3.8 0 1 0 41.3 51.5 V26 H47 C47 31.8 51.5 36 57.5 36 V41.8 C53.4 41.8 49.5 40.3 47 37.6 Z" transform="translate(-2, -1.5)" fill="#25F4EE"/><path d="M47 26 V51.5 A9.5 9.5 0 1 1 37.5 42 V47.8 A3.8 3.8 0 1 0 41.3 51.5 V26 H47 C47 31.8 51.5 36 57.5 36 V41.8 C53.4 41.8 49.5 40.3 47 37.6 Z" transform="translate(2, 1.5)" fill="#FE2C55"/><path d="M47 26 V51.5 A9.5 9.5 0 1 1 37.5 42 V47.8 A3.8 3.8 0 1 0 41.3 51.5 V26 H47 C47 31.8 51.5 36 57.5 36 V41.8 C53.4 41.8 49.5 40.3 47 37.6 Z" fill="#FFFFFF"/><g clip-path="url(#st-20-clip)" pointer-events="none"><rect x="-12" y="15" width="112" height="12" transform="rotate(15 44 44)" fill="#FFFFFF" fill-opacity="0.14"/></g></svg>`,
  },
];

export const cubeFaces: CubeFaceSpec[] = [
  {
    index: 0,
    faceKey: 'front',
    groupId: 'core',
    code: 'FACE 01 / 06',
    enTitle: 'CORE STACK',
    zhTitle: '00 · 核心能力总览',
    bg: '#ECEEEF',
    accent: '#5B88C2',
    summary: '横跨视觉设计、数据分析、办公思维、AI 智能体与新媒体运营的 20 枚工具矩阵。向下滚动或点击标签，魔方阻尼翻面并展开对应工具。',
    rotX: 0.22,
    rotY: -0.32,
    stickerNames: ['Ps', 'Figma', 'SQL', 'Gemini'],
  },
  {
    index: 1,
    faceKey: 'right',
    groupId: 'design',
    code: 'FACE 02 / 06',
    enTitle: 'VISUAL DESIGN',
    zhTitle: 'A · 视觉与设计',
    bg: '#DCE4EC',
    accent: '#5B88C2',
    summary: '平面视觉处理、矢量插画、组件化界面设计与轻量快速排版。',
    rotX: 0.14,
    rotY: -Math.PI / 2 - 0.1,
    stickerNames: ['Ps', 'Ai', 'Figma', 'Canva'],
  },
  {
    index: 2,
    faceKey: 'back',
    groupId: 'data',
    code: 'FACE 03 / 06',
    enTitle: 'DATA & RESEARCH',
    zhTitle: 'B · 数据与调研',
    bg: '#DFECE2',
    accent: '#24C49A',
    summary: '数据库查询、可视化看板、统计分析与问卷调研闭环。',
    rotX: 0.14,
    rotY: -Math.PI - 0.1,
    stickerNames: ['SQL', 'Power BI', 'SPSS', '问卷星'],
  },
  {
    index: 3,
    faceKey: 'left',
    groupId: 'office',
    code: 'FACE 04 / 06',
    enTitle: 'OFFICE & THINKING',
    zhTitle: 'C · 办公与思维',
    bg: '#EFECE6',
    accent: '#DFC052',
    summary: '结构化文档、表格建模、演示表达、脑图拆解与双链知识库。',
    rotX: 0.14,
    rotY: -Math.PI * 1.5 - 0.1,
    stickerNames: ['Word', 'Excel', 'PPT', 'XMind', 'Obsidian'],
  },
  {
    index: 4,
    faceKey: 'top',
    groupId: 'ai',
    code: 'FACE 05 / 06',
    enTitle: 'AI & AIGC',
    zhTitle: 'D · AI 与智能体',
    bg: '#141518',
    accent: '#DFC052',
    darkFace: true,
    summary: '大模型工作流编排、Prompt 工程、多模态出图与智能体竞赛实战。',
    rotX: Math.PI / 2 - 0.1,
    rotY: -0.16,
    stickerNames: ['Gemini', 'ChatGPT', '即梦'],
  },
  {
    index: 5,
    faceKey: 'bottom',
    groupId: 'media',
    code: 'FACE 06 / 06',
    enTitle: 'CONTENT & MEDIA',
    zhTitle: 'E · 新媒体与运营',
    bg: '#F4DCE2',
    accent: '#5B88C2',
    summary: '图文排版、公众号长文、小红书种草图文与短视频内容传播。',
    rotX: -Math.PI / 2 + 0.1,
    rotY: -0.16,
    stickerNames: ['秀米', '公众号', '小红书', '抖音'],
  },
];
