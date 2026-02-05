"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.readRssItems = readRssItems;
exports.isNil = isNil;
const feedparser_1 = __importDefault(require("feedparser"));
const axios_1 = __importDefault(require("axios"));
const dayjs_1 = __importDefault(require("dayjs"));
async function readRssItems(rssFeedUrl, lastFetchDate) {
    const lastFetchDateUnix = (lastFetchDate ? (0, dayjs_1.default)(lastFetchDate) : (0, dayjs_1.default)()).unix();
    const items = await getRssItems(rssFeedUrl);
    const newItems = items.filter((f) => filterRssItems(f, lastFetchDateUnix));
    const newFetchDateUnix = updateFetchDate(newItems, lastFetchDateUnix);
    const sortedItems = newItems.sort((a, b) => { return compareRssDate(a, b, newItems); });
    return { rssItems: sortedItems, lastFetchDate: dayjs_1.default.unix(newFetchDateUnix).format() };
}
// https://github.com/activepieces/activepieces/blob/main/packages/pieces/community/rss/src/lib/triggers/new-item-trigger.ts
function filterRssItems(f, lastFetchDate) {
    if (isNil(lastFetchDate)) {
        return true;
    }
    const newItem = f;
    const newDate = newItem.pubdate ?? newItem.pubDate;
    if (isNil(newDate)) {
        return true;
    }
    return (0, dayjs_1.default)(newDate).unix() > lastFetchDate;
}
function updateFetchDate(newItems, lastFetchDate) {
    let newFetchDateUnix = lastFetchDate;
    for (const item of newItems) {
        const newItem = item;
        const newDate = newItem.pubdate ?? newItem.pubDate;
        if (!isNil(newDate)) {
            const newDateUnix = (0, dayjs_1.default)(newDate).unix();
            if (isNil(newFetchDateUnix) || newDateUnix > newFetchDateUnix) {
                newFetchDateUnix = newDateUnix;
            }
        }
    }
    return newFetchDateUnix;
}
function compareRssDate(a, b, newItems) {
    const aDate = a.pubdate ??
        a.pubDate;
    const bDate = b.pubdate ??
        b.pubDate;
    if (aDate && bDate) {
        const aUnix = (0, dayjs_1.default)(aDate).unix();
        const bUnix = (0, dayjs_1.default)(bDate).unix();
        if (aUnix === bUnix) {
            return newItems.indexOf(a) - newItems.indexOf(b);
        }
        else {
            return bUnix - aUnix;
        }
    }
    else {
        return newItems.indexOf(a) - newItems.indexOf(b);
    }
}
function getRssItems(url) {
    return new Promise((resolve, reject) => {
        axios_1.default
            .get(url, {
            responseType: 'stream',
        })
            .then((response) => {
            const feedparser = new feedparser_1.default({
                addmeta: true,
            });
            response.data.pipe(feedparser);
            const items = [];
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
            feedparser.on('error', (error) => {
                reject(error);
            });
        })
            .catch((error) => {
            reject(error);
        });
    });
}
// https://github.com/activepieces/activepieces/blob/main/packages/shared/src/lib/common/utils/utils.ts
function isNil(value) {
    return value === null || value === undefined;
}
