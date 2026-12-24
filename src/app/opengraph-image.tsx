import { ImageResponse } from "next/og";
import { getContent } from "@/lib/content";
import { getResolvedSeo } from "@/lib/seo";

export const alt = "Atkay Yapı — Darıca Yapı Market ve Tedarik";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";
export const dynamic = "force-dynamic";

export default async function OpenGraphImage() {
  const content = await getContent();
  const { description } = getResolvedSeo(content);
  const companyName = content.general.companyName || "Atkay Yapı";
  const locationLabel = `${content.general.district || "Darıca"}, ${content.general.city || "Kocaeli"}`;
  const phoneLabel = content.general.phoneLandline || content.general.phoneMobile || "";
  const departmentNames = content.departments
    .filter((d) => d.active)
    .sort((a, b) => a.order - b.order)
    .slice(0, 5)
    .map((d) => d.title);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#F4F3EF",
          color: "#161719",
          fontFamily: "sans-serif",
          borderTop: "12px solid #161719",
          padding: "56px 64px",
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #DCDAD3",
            paddingBottom: "24px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "44px",
                height: "44px",
                backgroundColor: "#1B1C1E",
                borderRadius: "6px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#F4F3EF",
                fontSize: "24px",
                fontWeight: 700,
              }}
            >
              A
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "26px", fontWeight: 700, letterSpacing: "-0.02em" }}>
                {companyName}
              </span>
              <span style={{ fontSize: "15px", color: "#6E7175" }}>
                {content.general.tagline || "Yapı Market ve Tedarik"}
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              border: "1px solid #DCDAD3",
              backgroundColor: "#FAF9F6",
              padding: "10px 18px",
              borderRadius: "6px",
              fontSize: "18px",
              color: "#161719",
            }}
          >
            <span
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "9999px",
                backgroundColor: "#D95D24",
                display: "flex",
              }}
            />
            <span>{locationLabel}</span>
          </div>
        </div>

        {/* Center headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "980px" }}>
          <div style={{ width: "72px", height: "5px", backgroundColor: "#D95D24", display: "flex" }} />
          <div
            style={{
              fontSize: "58px",
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: "#161719",
            }}
          >
            Darıca Yapı Market, Hırdavat ve İnşaat Malzemeleri
          </div>
          <div
            style={{
              fontSize: "24px",
              lineHeight: 1.4,
              color: "#4F5256",
              maxWidth: "900px",
            }}
          >
            {description.length > 150 ? `${description.slice(0, 147)}...` : description}
          </div>
        </div>

        {/* Bottom strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #DCDAD3",
            paddingTop: "24px",
            gap: "24px",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            {departmentNames.map((name) => (
              <span
                key={name}
                style={{
                  fontSize: "14px",
                  color: "#161719",
                  backgroundColor: "#FAF9F6",
                  border: "1px solid #DCDAD3",
                  padding: "6px 12px",
                  borderRadius: "4px",
                }}
              >
                {name}
              </span>
            ))}
          </div>
          {phoneLabel ? (
            <span style={{ fontSize: "20px", fontWeight: 600, color: "#161719" }}>
              {phoneLabel}
            </span>
          ) : null}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
