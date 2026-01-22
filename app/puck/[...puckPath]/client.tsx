"use client";

import type { Data } from "@puckeditor/core";
import { Puck } from "@puckeditor/core";
import config from "../../../puck.config";
import ViewButton from "@/components/ViewButton";

export function Client({
  path,
  viewPath,
  data
}: {
  path: string;
  viewPath: string;
  data: Partial<Data>;
}) {
  return (
    <>
      <Puck
        config={config}
        data={data}
        onPublish={async (data) => {
          await fetch("/puck/api", {
            method: "post",
            body: JSON.stringify({ data, path }),
          });
        }}
      />
      <ViewButton viewPath={viewPath} />
    </>
  );
}
