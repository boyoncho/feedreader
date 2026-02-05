#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const feedreader_1 = require("./feedreader");
const args = process.argv.slice(2);
if (args.length === 0) {
    console.error('Error: rssFeedUrl is required');
    process.exit(1);
}
const rssFeedUrl = args[0];
const lastFetchDate = args[1];
(0, feedreader_1.readRssItems)(rssFeedUrl, lastFetchDate)
    .then((result) => {
    console.log(JSON.stringify(result, null, 2));
})
    .catch((error) => {
    console.error(String(error));
    process.exit(1);
});
