import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name}, ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const portrait = await readFile(join(process.cwd(), "public/images/portrait.jpg"), "base64");

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: 72, background: "#ffffff", color: "#292929" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 660 }}>
          <div style={{ fontSize: 32, color: "#5f5f5f" }}>{`${site.name}, London`}</div>
          <div style={{ fontSize: 76, lineHeight: 1.1, marginTop: 20 }}>Forward Deployed</div>
          <div style={{ fontSize: 76, lineHeight: 1.1, color: "#625de2" }}>AI Engineer</div>
          <div style={{ fontSize: 30, marginTop: 32 }}>Messy customer problems into working AI.</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/jpeg;base64,${portrait}`} alt="" width={340} height={460} style={{ objectFit: "cover", borderRadius: 24 }} />
      </div>
    ),
    size,
  );
}
