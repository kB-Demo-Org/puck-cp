import { getPage } from "../../lib/get-page";
import { Render } from "@puckeditor/core";
import config from "../../puck.config";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Component Demo - Puck Editor",
  description: "Demonstration of all available Puck components and their configuration options",
};

export default async function TestComponentsPage() {
  // Try to load saved page data, otherwise use empty template
  let data = await getPage("/test-components");

  if (!data) {
    // Initialize with empty data - user can add components via editor
    data = {
      content: [],
      root: {},
      zones: {},
    };
  }

  return (
    <div>
      <Render config={config} data={data} />
    </div>
  );
}
