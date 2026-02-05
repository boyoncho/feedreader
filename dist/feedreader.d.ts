export declare function readRssItems(rssFeedUrl: string, lastFetchDate: string): Promise<{
    rssItems: object[];
    lastFetchDate: string;
}>;
export declare function isNil<T>(value: T | null | undefined): value is null | undefined;
