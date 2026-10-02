const api = 'https://api.mangadex.org';

export type MangaDexTitle = {
  id: string;
  title: string;
  description: string;
};
export type MangaDexChapter = {
  id: string;
  chapter: string;
  title: string;
  group: string;
};

function localized(value: Record<string, string> | undefined) {
  return value?.en ?? Object.values(value ?? {})[0] ?? '';
}

export async function searchMangaDex(query: string): Promise<MangaDexTitle[]> {
  const response = await fetch(
    `${api}/manga?limit=12&includes[]=cover_art&title=${encodeURIComponent(query)}`,
  );
  if (!response.ok)
    throw new Error(`MangaDex search failed (HTTP ${response.status}).`);
  const body = (await response.json()) as {
    data: {
      id: string;
      attributes: {
        title: Record<string, string>;
        description: Record<string, string>;
      };
    }[];
  };
  return body.data.map(({ id, attributes }) => ({
    id,
    title: localized(attributes.title),
    description: localized(attributes.description),
  }));
}

export async function mangaDexChapters(
  mangaId: string,
): Promise<MangaDexChapter[]> {
  const params = new URLSearchParams({
    limit: '24',
    'translatedLanguage[]': 'en',
    'order[chapter]': 'desc',
    'includes[]': 'scanlation_group',
  });
  const response = await fetch(`${api}/manga/${mangaId}/feed?${params}`);
  if (!response.ok)
    throw new Error(`MangaDex chapters failed (HTTP ${response.status}).`);
  const body = (await response.json()) as {
    data: {
      id: string;
      attributes: { chapter: string | null; title: string | null };
      relationships: { type: string; attributes?: { name?: string } }[];
    }[];
  };
  return body.data.map(({ id, attributes, relationships }) => ({
    id,
    chapter: attributes.chapter || 'Extra',
    title: attributes.title || 'Untitled chapter',
    group:
      relationships.find((relation) => relation.type === 'scanlation_group')
        ?.attributes?.name ?? 'Scanlation group not listed',
  }));
}
