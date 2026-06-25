export const feeds = [
  {
    id: "heise",
    name: "heise",
    url: "https://www.feed_01.com/RSS...",
    type: "example: technology",
    fieldMap: {
      title: ["title"],
      date: ["published", "updated"],
      description: ["description", "summary"],
      url: ["link", "id"]
    }
  },
  {
    id: "feed_02",
    name: "Technology Feed Example 1",
    url: "https://www.feed_02.com/RSS...",
    type: "technology",
    fieldMap: {
      title: ["title"],                 //title field
      date: ["pubDate", "updated"],     //date field
      description: ["description"],     //description field
      url: ["link", "id"]               //url field
    }
  }
];
