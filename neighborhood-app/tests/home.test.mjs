import { existsSync, statSync } from "node:fs";
import { resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Home from "../app/page";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));

function renderHome() {
  return renderToStaticMarkup(createElement(Home));
}

function cardsFrom(html) {
  return html.match(/<article\b[^>]*>[\s\S]*?<\/article>/g) ?? [];
}

function textFrom(html) {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function paragraphTextsFrom(html) {
  return (html.match(/<p\b[^>]*>[\s\S]*?<\/p>/g) ?? []).map(textFrom);
}

function attributeFrom(tag, name) {
  return tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
}

function expectLocalImageToExist(src) {
  expect(src, "Image must have a local URL").toMatch(/^\//);
  const publicRoot = resolve(projectRoot, "public");
  const assetPath = resolve(publicRoot, `.${src.split(/[?#]/)[0]}`);
  expect(assetPath.startsWith(publicRoot + sep), "Image must stay inside public").toBe(true);
  expect(existsSync(assetPath), `Missing image asset: ${src}`).toBe(true);
  expect(statSync(assetPath).isFile(), `Image path must be a file: ${src}`).toBe(true);
}

describe("Neighborhood home page", () => {
  it("has one main heading that identifies the housing platform", () => {
    const html = renderHome();
    const headings = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/g) ?? [];
    expect(headings).toHaveLength(1);
    expect(textFrom(headings[0])).toContain("Neighborhood Listing Platform");
    expect(html.match(/<main\b/g) ?? []).toHaveLength(1);
  });

  it.each([
    ["Modern Downtown Apartment", "Downtown Los Angeles", "$1,850/month", "2 Bedrooms"],
    ["Campus View Residence", "University District", "$1,450/month", "1 Bedroom"],
    ["Sunset Garden Apartments", "West Los Angeles", "$2,100/month", "3 Bedrooms"],
  ])("keeps the location and rent with the correct listing: %s", (name, location, rent, bedrooms) => {
    const cards = cardsFrom(renderHome());
    const matchingCards = cards.filter((card) => {
      const heading = card.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/)?.[1] ?? "";
      return textFrom(heading) === name;
    });
    expect(matchingCards, `Expected one card for ${name}`).toHaveLength(1);
    const fields = paragraphTextsFrom(matchingCards[0]);
    expect(fields).toContain(location);
    expect(fields).toContain(rent);
    expect(fields).toContain(bedrooms);
  });

  it("shows unique listings with positive monthly rents and bedroom counts", () => {
    const cards = cardsFrom(renderHome());
    expect(cards).toHaveLength(3);
    const titles = [];
    for (const card of cards) {
      const heading = card.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/)?.[1] ?? "";
      const title = textFrom(heading);
      expect(title.trim().length, "Listing title must not be blank").toBeGreaterThan(0);
      titles.push(title);
      const fields = paragraphTextsFrom(card);
      const rentPattern = /^\$([\d,]+(?:\.\d{2})?)\/month$/;
      const rentFields = fields.filter((field) => rentPattern.test(field));
      expect(rentFields, `Expected one nonnegative monthly rent for ${title}`).toHaveLength(1);
      const rent = rentFields[0].match(rentPattern);
      expect(Number(rent[1].replaceAll(",", "")), `Invalid rent for ${title}`).toBeGreaterThan(0);
      const bedroomFields = fields.filter((field) => /^[1-9]\d*\s+Bedrooms?$/.test(field));
      expect(bedroomFields, `Expected one positive bedroom count for ${title}`).toHaveLength(1);
    }
    expect(new Set(titles).size, "Listing titles must be unique").toBe(cards.length);
  });

  it("provides a descriptive image and an existing local file for every listing", () => {
    const cards = cardsFrom(renderHome());
    expect(cards).toHaveLength(3);
    for (const card of cards) {
      const title = textFrom(card.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/)?.[1] ?? "");
      const image = card.match(/<img\b[^>]*>/)?.[0];
      expect(image, `Missing image for ${title}`).toBeDefined();
      expect(attributeFrom(image, "alt"), `Missing descriptive alt for ${title}`).toContain(title);
      const src = attributeFrom(image, "src");
      expectLocalImageToExist(src);
    }
  });

  it("keeps the named Home navigation link pointing to the home route", () => {
    const html = renderHome();
    const navigation = (html.match(/<nav\b[^>]*>[\s\S]*?<\/nav>/g) ?? []).find(
      (nav) => attributeFrom(nav, "aria-label") === "Main navigation",
    );
    expect(navigation, "Main navigation must remain named").toBeDefined();
    const homeLink = (navigation.match(/<a\b[^>]*>[\s\S]*?<\/a>/g) ?? []).find(
      (anchor) => textFrom(anchor) === "Home",
    );
    expect(homeLink, "Home navigation link must exist").toBeDefined();
    expect(attributeFrom(homeLink, "href")).toBe("/");
  });

  it("labels the sample advertisement and keeps it outside the apartment cards", () => {
    const html = renderHome();
    const partnerSection = (html.match(/<section\b[^>]*>[\s\S]*?<\/section>/g) ?? []).find(
      (section) => textFrom(section).includes("Local Business Partners"),
    );
    expect(partnerSection, "Business partner section must exist").toBeDefined();
    expect(textFrom(partnerSection)).toContain("Neighborhood Coffee Shop");
    expect(textFrom(partnerSection)).toContain("Sample Partner Advertisement");
    for (const card of cardsFrom(html)) {
      expect(textFrom(card)).not.toContain("Neighborhood Coffee Shop");
      expect(textFrom(card)).not.toContain("Sample Partner Advertisement");
    }
    const image = partnerSection.match(/<img\b[^>]*>/)?.[0];
    expect(image, "Advertisement image must exist").toBeDefined();
    expect(attributeFrom(image, "alt").trim().length).toBeGreaterThan(0);
    expectLocalImageToExist(attributeFrom(image, "src"));
  });
});
