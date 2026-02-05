import FeedParser from 'feedparser';
import axios from 'axios';
import dayjs from 'dayjs';

export async function readRssItems(rssFeedUrl: string, lastFetchDate: string): Promise<{ rssItems: object[], lastFetchDate: string }> {
  const lastFetchDateUnix = (lastFetchDate ? dayjs(lastFetchDate) : dayjs()).unix()
  const items = await getRssItems(rssFeedUrl)
  const newItems = items.filter((f) => filterRssItems(f, lastFetchDateUnix))
  const newFetchDateUnix = updateFetchDate(newItems, lastFetchDateUnix);
  const sortedItems = newItems.sort((a, b) => { return compareRssDate(a, b, newItems) })
  return { rssItems: sortedItems, lastFetchDate: dayjs.unix(newFetchDateUnix).format() }
}

// https://github.com/activepieces/activepieces/blob/main/packages/pieces/community/rss/src/lib/triggers/new-item-trigger.ts

function filterRssItems(f: any, lastFetchDate: number) {
  if (isNil(lastFetchDate)) {
    return true;
  }
  const newItem = f as { pubdate: string; pubDate: string };
  const newDate = newItem.pubdate ?? newItem.pubDate;
  if (isNil(newDate)) {
    return true;
  }
  return dayjs(newDate).unix() > lastFetchDate;
}

function updateFetchDate(newItems: any[], lastFetchDate: number) {
  let newFetchDateUnix = lastFetchDate;
  for (const item of newItems) {
    const newItem = item as { pubdate: string; pubDate: string };
    const newDate = newItem.pubdate ?? newItem.pubDate;
    if (!isNil(newDate)) {
      const newDateUnix = dayjs(newDate).unix();
      if (isNil(newFetchDateUnix) || newDateUnix > newFetchDateUnix) {
        newFetchDateUnix = newDateUnix;
      }
    }
  }
  return newFetchDateUnix
}

function compareRssDate(a: any, b: any, newItems: any[]) {
  const aDate =
    (a as { pubdate: string; pubDate: string }).pubdate ??
    (a as { pubdate: string; pubDate: string }).pubDate;
  const bDate =
    (b as { pubdate: string; pubDate: string }).pubdate ??
    (b as { pubdate: string; pubDate: string }).pubDate;
  if (aDate && bDate) {
    const aUnix = dayjs(aDate).unix();
    const bUnix = dayjs(bDate).unix();
    if (aUnix === bUnix) {
      return newItems.indexOf(a) - newItems.indexOf(b);
    } else {
      return bUnix - aUnix;
    }
  } else {
    return newItems.indexOf(a) - newItems.indexOf(b);
  }
}

function getRssItems(url: string): Promise<any[]> {
  return new Promise((resolve, reject) => {
    axios
      .get(url, {
        responseType: 'stream',
      })
      .then((response) => {
        const feedparser = new FeedParser({
          addmeta: true,
        });
        response.data.pipe(feedparser);
        const items: any[] = [];

        feedparser.on('readable', () => {
          let item = feedparser.read();
          while (item) {
            items.push(item);
            item = feedparser.read();
          }
        });

        feedparser.on('end', () => {
          resolve(items);
        });

        feedparser.on('error', (error: any) => {
          reject(error);
        });
      })
      .catch((error) => {
        reject(error);
      });
  });
}

// https://github.com/activepieces/activepieces/blob/main/packages/shared/src/lib/common/utils/utils.ts

export function isNil<T>(value: T | null | undefined): value is null | undefined {
  return value === null || value === undefined
}
