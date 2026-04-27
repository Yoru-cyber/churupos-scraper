// Small detail because BCV can't fix their SSL apparently
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
import { load } from "cheerio";
export const scrapeBCV = async () => {
  const url = "https://www.bcv.org.ve/";
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });

    if (!response.ok) throw new Error("BCV is down or blocking us");

    const html = await response.text();
    const $ = load(html);
    const rawRate = $("#dolar strong").text().trim();
    const rateNumber = parseFloat(rawRate.replace(",", "."));
    if (isNaN(rateNumber)) {
      throw new Error("Could not parse rate as a number");
    }
    return rateNumber;
  } catch (error) {
    console.error("Scrape error:", error);
    return null;
  }
};
