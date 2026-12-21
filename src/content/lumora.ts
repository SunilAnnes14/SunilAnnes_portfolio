export const LUMORA_PDF = "/lumora.pdf";
export const LUMORA_TOTAL_PAGES = 68;

const EXCLUDED = new Set([62, 63]);

export const lumoraPages = Array.from({ length: LUMORA_TOTAL_PAGES }, (_, index) => index + 1).filter((page) => !EXCLUDED.has(page));

export const isLumoraPage = (page: number) => lumoraPages.includes(page);
