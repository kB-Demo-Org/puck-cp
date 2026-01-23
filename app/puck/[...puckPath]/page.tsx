/**
 * This file implements a *magic* catch-all route that renders the Puck editor.
 *
 * This route exposes /puck/[...puckPath], but is disabled by middleware.ts. The middleware
 * then rewrites all URL requests ending in `/edit` to this route, allowing you to visit any
 * page in your application and add /edit to the end to spin up a Puck editor.
 *
 * This approach enables public pages to be statically rendered whilst the /puck route can
 * remain dynamic.
 *
 * NB this route is public, and you will need to add authentication
 */

import "@puckeditor/core/puck.css";
import { Client } from "./client";
import { Metadata } from "next";
import { getPage } from "../../../lib/get-page";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ puckPath: string[] }>;
}): Promise<Metadata> {
  const { puckPath = [] } = await params;
  const path = `/${puckPath.join("/")}`;

  return {
    title: "Puck: " + path,
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ puckPath: string[] }>;
}) {
  const { puckPath = [] } = await params;
  const path = `/${puckPath.join("/")}`;

  // Check if this is an article detail route (e.g., /articles/[id])
  let data = await getPage(path);
  let savePath = path; // Default save path
  let viewPath = path; // Default view path (for "View Page" button)

  if (!data && puckPath.length === 2 && puckPath[0] === 'articles') {
    // This is an article detail route, load the template instead
    data = await getPage('/articles/template');
    savePath = '/articles/template'; // Save to template, not specific article
    viewPath = path; // Keep original path for viewing the specific article
  }

  return <Client path={savePath} viewPath={viewPath} data={data || {}} />;
}

export const dynamic = "force-dynamic";
